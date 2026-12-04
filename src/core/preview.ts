import type {
  PrintPreview,
  PreviewOptions,
  PrintTarget,
  ModalOptions,
  ToolbarOptions,
} from '../types'
import { resolveTargetOrThrow, getElementsHTML, cloneElement } from '../utils/dom'
import {
  buildPrintDocument,
  buildPrintHTML,
  printContent,
  reportError,
  isReportedError,
} from '../print/element'
import { createPDFExporter } from './pdf-exporter'
import { getPagePixelDimensions } from '../layout/page-size'
import { getMarginsInPixels } from '../layout/margins'
import { DEFAULT_OPTIONS, validateOptions } from './config'
import { reportCallbackError } from '../errors'

/**
 * Logs a toolbar failure that options.onError has not received
 */
function reportUnseen(label: string, error: unknown): void {
  if (!isReportedError(error)) reportCallbackError(label, error)
}

/**
 * Default modal options
 */
type Defined<T> = { [K in keyof T]-?: Exclude<T[K], undefined> }

/**
 * Applies overrides on top of defaults, ignoring overrides that are undefined.
 */
function withDefaults<T extends object>(defaults: Defined<T>, overrides?: T): Defined<T> {
  const result = { ...defaults }
  if (overrides) {
    for (const key of Object.keys(overrides) as Array<keyof T>) {
      const value = overrides[key]
      if (value !== undefined) {
        result[key] = value as Defined<T>[keyof T]
      }
    }
  }
  return result
}

const DEFAULT_MODAL_OPTIONS: Defined<ModalOptions> = {
  width: '90%',
  height: '85%',
  showToolbar: true,
  showPageNumbers: true,
  zoom: 100,
  className: '',
}

/**
 * Default toolbar options
 */
const DEFAULT_TOOLBAR_OPTIONS: Defined<ToolbarOptions> = {
  print: true,
  download: true,
  zoom: true,
  navigation: true,
  close: true,
}

/**
 * Zoom levels
 */
const ZOOM_LEVELS = [25, 50, 75, 100, 125, 150, 175, 200]
const MIN_ZOOM = 25
const MAX_ZOOM = 200
const ZOOM_STEP = 25

/**
 * Candidate tab stops inside the preview dialog (the previewed content can
 * bring any focusable element along)
 */
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  'details > summary:first-of-type',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',')

let previewCount = 0

/**
 * Whether the browser can tab to a candidate: not taken out of the tab order
 * (negative tabindex, inert) and rendered (not display: none, not hidden, not
 * inside a closed <details>). Where checkVisibility() is missing, every
 * candidate counts.
 */
function isTabStop(element: HTMLElement): boolean {
  const tabindex = element.getAttribute('tabindex')
  if (tabindex !== null && Number.parseInt(tabindex, 10) < 0) return false
  if (element.closest('[inert]')) return false
  const visible = (element as { checkVisibility?: (options?: object) => boolean }).checkVisibility
  return typeof visible === 'function'
    ? visible.call(element, { visibilityProperty: true, checkVisibilityCSS: true })
    : true
}

function getFocusables(dialog: HTMLElement): HTMLElement[] {
  return Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isTabStop)
}

/**
 * PrintPreview implementation
 */
class PrintPreviewImpl implements PrintPreview {
  private target: PrintTarget
  private options: PreviewOptions
  private modalOptions: Defined<ModalOptions>
  private toolbarOptions: Defined<ToolbarOptions>

  private modal: HTMLDivElement | null = null
  private dialog: HTMLDivElement | null = null
  private contentContainer: HTMLDivElement | null = null
  /** Element focused before the preview opened, focused again on close */
  private returnFocus: HTMLElement | null = null
  private currentPage = 1
  private totalPages = 1
  private zoomLevel = 100
  private isModalOpen = false

  private boundHandleKeydown: (e: KeyboardEvent) => void

  constructor(target: PrintTarget, options?: PreviewOptions) {
    this.target = target
    if (options) {
      validateOptions(options)
    }
    this.options = { ...DEFAULT_OPTIONS, ...options }
    this.modalOptions = withDefaults(DEFAULT_MODAL_OPTIONS, options?.modal)
    this.toolbarOptions = withDefaults(DEFAULT_TOOLBAR_OPTIONS, options?.toolbar)
    this.zoomLevel = this.modalOptions.zoom

    this.boundHandleKeydown = this.handleKeydown.bind(this)
  }

  /**
   * Opens the preview modal
   */
  open(): void {
    if (this.isModalOpen) return

    const active = document.activeElement
    this.returnFocus = active instanceof HTMLElement && active !== document.body ? active : null

    const dialog = this.createModal()
    this.renderContent()
    this.calculatePages()
    this.attachEventListeners()
    this.isModalOpen = true

    // Move focus into the dialog
    ;(getFocusables(dialog)[0] ?? dialog).focus({ preventScroll: true })
  }

  /**
   * Closes the preview modal
   */
  close(): void {
    if (!this.isModalOpen) return

    this.removeEventListeners()
    this.destroyModal()
    this.isModalOpen = false

    const returnFocus = this.returnFocus
    this.returnFocus = null
    if (returnFocus?.isConnected) {
      returnFocus.focus({ preventScroll: true })
    }

    if (this.options.onClose) {
      this.options.onClose()
    }
  }

  /**
   * Prints the content
   */
  async print(): Promise<void> {
    try {
      const elements = resolveTargetOrThrow(this.target)
      const content = getElementsHTML(elements)
      const doc = buildPrintDocument(content, this.options)
      const html = buildPrintHTML(doc, this.options)

      await printContent(html, this.options)
    } catch (error) {
      reportError(error, this.options)
      throw error
    }

    if (this.options.onPrint) {
      this.options.onPrint()
    }
  }

  /**
   * Downloads the previewed content as a PDF file
   */
  async download(filename = 'document.pdf'): Promise<void> {
    try {
      await createPDFExporter().download(this.target, filename, this.options)
    } catch (error) {
      reportError(error, this.options)
      throw error
    }

    if (this.options.onDownload) {
      this.options.onDownload()
    }
  }

  /**
   * Sets the zoom level
   */
  setZoom(level: number): void {
    this.zoomLevel = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, level))
    this.updateZoom()
  }

  /**
   * Gets the current zoom level
   */
  getZoom(): number {
    return this.zoomLevel
  }

  /**
   * Zooms in
   */
  zoomIn(): void {
    // Next level above the current one, which may be off the grid (setZoom(110))
    const next = ZOOM_LEVELS.find((level) => level > this.zoomLevel)
    this.zoomLevel = next ?? Math.min(MAX_ZOOM, this.zoomLevel + ZOOM_STEP)
    this.updateZoom()
  }

  /**
   * Zooms out
   */
  zoomOut(): void {
    const previous = [...ZOOM_LEVELS].reverse().find((level) => level < this.zoomLevel)
    this.zoomLevel = previous ?? Math.max(MIN_ZOOM, this.zoomLevel - ZOOM_STEP)
    this.updateZoom()
  }

  /**
   * Resets zoom to 100%
   */
  resetZoom(): void {
    this.zoomLevel = 100
    this.updateZoom()
  }

  /**
   * Goes to next page
   */
  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++
      this.scrollToPage(this.currentPage)
    }
  }

  /**
   * Goes to previous page
   */
  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--
      this.scrollToPage(this.currentPage)
    }
  }

  /**
   * Goes to a specific page
   */
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page
      this.scrollToPage(this.currentPage)
    }
  }

  /**
   * Gets the current page number
   */
  getCurrentPage(): number {
    return this.currentPage
  }

  /**
   * Gets the total number of pages
   */
  getTotalPages(): number {
    return this.totalPages
  }

  /**
   * Checks if the modal is open
   */
  isOpen(): boolean {
    return this.isModalOpen
  }

  /**
   * Cleans up resources
   */
  destroy(): void {
    try {
      this.close()
    } finally {
      this.target = null as unknown as PrintTarget
    }
  }

  /**
   * Closes from a key or a click: nobody can catch an error of onClose
   */
  private closeFromEvent(): void {
    try {
      this.close()
    } catch (error) {
      reportCallbackError('onClose', error)
    }
  }

  // Private methods

  private createModal(): HTMLDivElement {
    // Create backdrop
    this.modal = document.createElement('div')
    this.modal.className = `printkit-preview-modal ${this.modalOptions.className}`.trim()
    this.modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.75);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `

    // Create container: the dialog itself
    const container = document.createElement('div')
    container.className = 'printkit-preview-container'
    const titleId = `printkit-preview-title-${++previewCount}`
    container.setAttribute('role', 'dialog')
    container.setAttribute('aria-modal', 'true')
    container.setAttribute('aria-labelledby', titleId)
    container.tabIndex = -1
    this.dialog = container
    container.style.cssText = `
      width: ${typeof this.modalOptions.width === 'number' ? `${this.modalOptions.width}px` : this.modalOptions.width};
      height: ${typeof this.modalOptions.height === 'number' ? `${this.modalOptions.height}px` : this.modalOptions.height};
      display: flex;
      flex-direction: column;
      background: #f5f5f5;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    `

    // Dialog title (visually hidden: the toolbar is the visible header)
    const title = document.createElement('h2')
    title.id = titleId
    title.textContent = this.options.title
      ? `Print preview: ${this.options.title}`
      : 'Print preview'
    title.style.cssText =
      'position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;'
    container.appendChild(title)

    // Add toolbar
    if (this.modalOptions.showToolbar) {
      container.appendChild(this.createToolbar())
    }

    // Create content area
    this.contentContainer = document.createElement('div')
    this.contentContainer.className = 'printkit-preview-content'
    this.contentContainer.style.cssText = `
      flex: 1;
      overflow: auto;
      padding: 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
    `
    container.appendChild(this.contentContainer)

    this.modal.appendChild(container)
    document.body.appendChild(this.modal)
    return container
  }

  private createToolbar(): HTMLDivElement {
    const toolbar = document.createElement('div')
    toolbar.className = 'printkit-preview-toolbar'
    toolbar.style.cssText = `
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      background: #fff;
      border-bottom: 1px solid #e0e0e0;
    `

    const leftGroup = document.createElement('div')
    leftGroup.style.cssText = 'display: flex; align-items: center; gap: 8px;'

    const centerGroup = document.createElement('div')
    centerGroup.style.cssText = 'display: flex; align-items: center; gap: 8px;'

    const rightGroup = document.createElement('div')
    rightGroup.style.cssText = 'display: flex; align-items: center; gap: 8px;'

    // Navigation controls
    if (this.toolbarOptions.navigation) {
      const prevBtn = this.createButton('< Prev', () => this.prevPage())
      const nextBtn = this.createButton('Next >', () => this.nextPage())
      const pageInfo = document.createElement('span')
      pageInfo.className = 'printkit-page-info'
      pageInfo.style.cssText = 'font-size: 14px; color: #666;'
      pageInfo.textContent = `Page ${this.currentPage} of ${this.totalPages}`

      leftGroup.appendChild(prevBtn)
      leftGroup.appendChild(pageInfo)
      leftGroup.appendChild(nextBtn)
    }

    // Zoom controls
    if (this.toolbarOptions.zoom) {
      const zoomOutBtn = this.createButton('-', () => this.zoomOut())
      const zoomLevel = document.createElement('span')
      zoomLevel.className = 'printkit-zoom-level'
      zoomLevel.style.cssText = 'font-size: 14px; min-width: 50px; text-align: center;'
      zoomLevel.textContent = `${this.zoomLevel}%`
      const zoomInBtn = this.createButton('+', () => this.zoomIn())
      const resetBtn = this.createButton('Reset', () => this.resetZoom())

      centerGroup.appendChild(zoomOutBtn)
      centerGroup.appendChild(zoomLevel)
      centerGroup.appendChild(zoomInBtn)
      centerGroup.appendChild(resetBtn)
    }

    // Action buttons
    if (this.toolbarOptions.print) {
      // Failures are reported through options.onError; the toolbar must not
      // leave an unhandled promise rejection behind, nor drop what onError has
      // not seen (no onError set, a throwing onPrint / onDownload)
      const printBtn = this.createButton(
        'Print',
        () => this.print().catch((error: unknown) => reportUnseen('preview print', error)),
        true
      )
      rightGroup.appendChild(printBtn)
    }

    if (this.toolbarOptions.download) {
      const downloadBtn = this.createButton('Download', () =>
        this.download().catch((error: unknown) => reportUnseen('preview download', error))
      )
      rightGroup.appendChild(downloadBtn)
    }

    if (this.toolbarOptions.close) {
      const closeBtn = this.createButton('Close', () => this.closeFromEvent())
      closeBtn.style.marginLeft = '8px'
      rightGroup.appendChild(closeBtn)
    }

    toolbar.appendChild(leftGroup)
    toolbar.appendChild(centerGroup)
    toolbar.appendChild(rightGroup)

    return toolbar
  }

  private createButton(text: string, onClick: () => unknown, primary = false): HTMLButtonElement {
    const button = document.createElement('button')
    button.textContent = text
    button.onclick = onClick
    button.style.cssText = `
      padding: 6px 12px;
      border: 1px solid ${primary ? '#0066cc' : '#ccc'};
      border-radius: 4px;
      background: ${primary ? '#0066cc' : '#fff'};
      color: ${primary ? '#fff' : '#333'};
      font-size: 14px;
      cursor: pointer;
      transition: all 0.2s;
    `
    button.onmouseover = () => {
      button.style.opacity = '0.8'
    }
    button.onmouseout = () => {
      button.style.opacity = '1'
    }
    return button
  }

  private renderContent(): void {
    if (!this.contentContainer) return

    try {
      const elements = resolveTargetOrThrow(this.target)
      const pageSize = getPagePixelDimensions(
        this.options.pageSize ?? 'A4',
        this.options.orientation ?? 'portrait'
      )
      const margins = getMarginsInPixels(this.options.margin)

      // Create page container
      const pageContainer = document.createElement('div')
      pageContainer.className = 'printkit-page'
      pageContainer.style.cssText = `
        width: ${pageSize.width}px;
        min-height: ${pageSize.height}px;
        background: white;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        padding: ${margins.top}px ${margins.right}px ${margins.bottom}px ${margins.left}px;
        box-sizing: border-box;
        transform-origin: top center;
        transform: scale(${this.zoomLevel / 100});
      `

      // Clone and add content
      for (const element of elements) {
        const clone = cloneElement(element)
        pageContainer.appendChild(clone)
      }

      this.contentContainer.appendChild(pageContainer)
    } catch (error) {
      const errorDiv = document.createElement('div')
      errorDiv.style.cssText = 'color: red; padding: 20px;'
      errorDiv.textContent = error instanceof Error ? error.message : 'Failed to load content'
      this.contentContainer.appendChild(errorDiv)
    }
  }

  private calculatePages(): void {
    if (!this.contentContainer) return

    const pageSize = getPagePixelDimensions(
      this.options.pageSize ?? 'A4',
      this.options.orientation ?? 'portrait'
    )
    const margins = getMarginsInPixels(this.options.margin)
    const availableHeight = pageSize.height - margins.top - margins.bottom

    const pages = this.contentContainer.querySelectorAll('.printkit-page')
    let totalHeight = 0
    pages.forEach((page) => {
      totalHeight += (page as HTMLElement).scrollHeight
    })

    this.totalPages = Math.max(1, Math.ceil(totalHeight / availableHeight))
    this.updatePageInfo()
  }

  private updateZoom(): void {
    if (!this.contentContainer) return

    const pages = this.contentContainer.querySelectorAll('.printkit-page')
    pages.forEach((page) => {
      ;(page as HTMLElement).style.transform = `scale(${this.zoomLevel / 100})`
    })

    const zoomLevel = this.modal?.querySelector('.printkit-zoom-level')
    if (zoomLevel) {
      zoomLevel.textContent = `${this.zoomLevel}%`
    }
  }

  private updatePageInfo(): void {
    const pageInfo = this.modal?.querySelector('.printkit-page-info')
    if (pageInfo) {
      pageInfo.textContent = `Page ${this.currentPage} of ${this.totalPages}`
    }
  }

  private scrollToPage(page: number): void {
    if (!this.contentContainer) return

    const pageSize = getPagePixelDimensions(
      this.options.pageSize ?? 'A4',
      this.options.orientation ?? 'portrait'
    )
    const scrollTop = (page - 1) * (pageSize.height + 20) * (this.zoomLevel / 100)
    this.contentContainer.scrollTop = scrollTop
    this.updatePageInfo()
  }

  private attachEventListeners(): void {
    document.addEventListener('keydown', this.boundHandleKeydown)
  }

  private removeEventListeners(): void {
    document.removeEventListener('keydown', this.boundHandleKeydown)
  }

  private handleKeydown(e: KeyboardEvent): void {
    // The dialog exists exactly while the preview is open
    const dialog = this.dialog
    if (!dialog) return

    switch (e.key) {
      case 'Escape':
        this.closeFromEvent()
        break
      case 'Tab':
        this.trapTab(e, dialog)
        break
      case 'ArrowLeft':
        this.prevPage()
        break
      case 'ArrowRight':
        this.nextPage()
        break
      case '+':
      case '=':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault()
          this.zoomIn()
        }
        break
      case '-':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault()
          this.zoomOut()
        }
        break
    }
  }

  /**
   * Keeps Tab / Shift+Tab inside the dialog
   */
  private trapTab(e: KeyboardEvent, dialog: HTMLElement): void {
    const focusables = getFocusables(dialog)
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (!first || !last) {
      e.preventDefault()
      dialog.focus()
      return
    }
    const active = document.activeElement
    const outside = !dialog.contains(active)
    if (e.shiftKey) {
      if (active === first || active === dialog || outside) {
        e.preventDefault()
        last.focus()
      }
    } else if (active === last || outside) {
      e.preventDefault()
      first.focus()
    }
  }

  private destroyModal(): void {
    if (this.modal) {
      this.modal.remove()
      this.modal = null
    }
    this.dialog = null
    this.contentContainer = null
    this.currentPage = 1
  }
}

/**
 * Creates a new PrintPreview instance
 */
export function createPrintPreview(target: PrintTarget, options?: PreviewOptions): PrintPreview {
  return new PrintPreviewImpl(target, options)
}
