import { createPrintError } from '../errors'
import { createCanvas, getContext2D } from './canvas'
import { serializeFormState, snapshotCanvases, waitForImages } from './dom'
import { sanitizeTree } from './sanitize'

/**
 * Page geometry used to lay out and slice a snapshot, in CSS pixels.
 */
export interface SnapshotLayout {
  pageWidth: number
  pageHeight: number
  margins: { top: number; right: number; bottom: number; left: number }
  scale: number
  backgroundColor?: string | undefined
}

/**
 * Width and height of the printable area of a page.
 */
export function getContentBox(layout: SnapshotLayout): { width: number; height: number } {
  const { pageWidth, pageHeight, margins } = layout
  return {
    width: Math.max(1, pageWidth - margins.left - margins.right),
    height: Math.max(1, pageHeight - margins.top - margins.bottom),
  }
}

/**
 * Copies every computed style of `source` (and its descendants) onto the
 * matching nodes of `target` as inline styles, so the markup renders the same
 * without the page's stylesheets.
 */
export function inlineComputedStyleTree(source: Element, target: Element): void {
  const computed = window.getComputedStyle(source)
  let cssText = ''
  for (let i = 0; i < computed.length; i++) {
    const property = computed[i]
    if (property) {
      cssText += `${property}:${computed.getPropertyValue(property)};`
    }
  }
  target.setAttribute('style', cssText)

  const sourceChildren = source.children
  const targetChildren = target.children
  for (let i = 0; i < sourceChildren.length; i++) {
    const sourceChild = sourceChildren[i]
    const targetChild = targetChildren[i]
    if (sourceChild && targetChild) {
      inlineComputedStyleTree(sourceChild, targetChild)
    }
  }
}

/**
 * Replaces image URLs with data URLs so they survive rendering through an SVG
 * image (which never fetches external resources). Images that cannot be read
 * (cross-origin without CORS) are left unchanged and will render empty.
 */
export function embedImages(source: Element, target: Element): void {
  const sourceImages = Array.from(source.querySelectorAll('img'))
  const targetImages = Array.from(target.querySelectorAll('img'))

  sourceImages.forEach((img, index) => {
    const clone = targetImages[index]
    if (!clone || !img.complete || img.naturalWidth === 0) return
    if (img.currentSrc.startsWith('data:') || img.src.startsWith('data:')) return
    try {
      const canvas = createCanvas(img.naturalWidth, img.naturalHeight)
      getContext2D(canvas).drawImage(img, 0, 0)
      clone.setAttribute('src', canvas.toDataURL('image/png'))
      clone.removeAttribute('srcset')
    } catch {
      // Tainted by a cross-origin image: leave as is
    }
  })
}

/**
 * Loads an image from a URL and resolves once it can be drawn.
 */
export function loadSVGImage(url: string, timeout = 30000): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const timer = setTimeout(() => {
      img.onload = null
      img.onerror = null
      reject(createPrintError('PDF_EXPORT_FAILED', 'Timed out rendering the element'))
    }, timeout)
    img.onload = () => {
      clearTimeout(timer)
      resolve(img)
    }
    img.onerror = () => {
      clearTimeout(timer)
      reject(createPrintError('PDF_EXPORT_FAILED', 'Failed to render the element'))
    }
    img.src = url
  })
}

/**
 * A rendered element: serialized XHTML plus its laid-out height.
 */
export interface ElementSnapshot {
  markup: string
  width: number
  height: number
}

/**
 * Lays the element out at the printable width of the page (off-screen, with
 * the page's styles applied) and captures it as self-contained XHTML.
 */
export async function snapshotElement(
  element: HTMLElement,
  layout: SnapshotLayout
): Promise<ElementSnapshot> {
  const content = getContentBox(layout)

  // Off-screen but rendered (visibility: hidden would be inherited by the snapshot)
  const container = document.createElement('div')
  container.setAttribute('aria-hidden', 'true')
  container.style.cssText = [
    'position: fixed',
    'left: -100000px',
    'top: 0',
    `width: ${content.width}px`,
    'margin: 0',
    'padding: 0',
    'border: 0',
    'pointer-events: none',
    'overflow: visible',
    `background: ${layout.backgroundColor ?? '#ffffff'}`,
  ].join(';')

  const clone = element.cloneNode(true) as HTMLElement
  serializeFormState(element, clone)
  snapshotCanvases(element, clone)
  clone.querySelectorAll('img[loading]').forEach((img) => img.removeAttribute('loading'))
  container.appendChild(clone)
  // Event handlers of the copy (e.g. <img onload>) must not run on the page
  sanitizeTree(container)

  document.body.appendChild(container)
  try {
    await waitForImages(container, 10000)

    const height = Math.max(1, Math.ceil(container.scrollHeight))

    const snapshot = container.cloneNode(true) as HTMLElement
    inlineComputedStyleTree(container, snapshot)
    embedImages(container, snapshot)
    // The root must sit at the origin of the SVG, not off-screen
    snapshot.style.position = 'static'
    snapshot.style.left = '0'
    snapshot.style.top = '0'
    snapshot.style.transform = 'none'
    snapshot.removeAttribute('aria-hidden')

    const markup = new XMLSerializer().serializeToString(snapshot)
    return { markup, width: content.width, height }
  } finally {
    container.remove()
  }
}

/**
 * Renders one page of a snapshot: the slice of the content starting at
 * `offsetY`, drawn inside the page margins on a page-sized canvas.
 */
export async function renderSnapshotPage(
  snapshot: ElementSnapshot,
  layout: SnapshotLayout,
  offsetY: number
): Promise<HTMLCanvasElement> {
  const content = getContentBox(layout)
  const { scale, margins } = layout
  const sliceHeight = Math.min(content.height, snapshot.height - offsetY)

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(content.width * scale)}" ` +
    `height="${Math.ceil(sliceHeight * scale)}" viewBox="0 ${offsetY} ${content.width} ${sliceHeight}">` +
    `<foreignObject x="0" y="0" width="${content.width}" height="${snapshot.height}">` +
    snapshot.markup +
    '</foreignObject></svg>'

  const image = await loadSVGImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)

  const canvas = createCanvas(Math.round(layout.pageWidth * scale), Math.round(layout.pageHeight * scale))
  const ctx = getContext2D(canvas)
  ctx.fillStyle = layout.backgroundColor ?? '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(
    image,
    Math.round(margins.left * scale),
    Math.round(margins.top * scale),
    Math.ceil(content.width * scale),
    Math.ceil(sliceHeight * scale)
  )
  return canvas
}

/**
 * Renders an element into one canvas per page.
 */
export async function renderElementPages(
  element: HTMLElement,
  layout: SnapshotLayout,
  onPage?: (pageIndex: number, pageCount: number) => void
): Promise<HTMLCanvasElement[]> {
  const snapshot = await snapshotElement(element, layout)
  const pageHeight = getContentBox(layout).height
  const pageCount = Math.max(1, Math.ceil(snapshot.height / pageHeight))

  const pages: HTMLCanvasElement[] = []
  for (let i = 0; i < pageCount; i++) {
    pages.push(await renderSnapshotPage(snapshot, layout, i * pageHeight))
    onPage?.(i, pageCount)
  }
  return pages
}
