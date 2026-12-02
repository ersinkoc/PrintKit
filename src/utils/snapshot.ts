import type { HeaderFooterFn } from '../types'
import { createPrintError } from '../errors'
import { createPageInfo, renderHeaderFooter } from '../layout/header-footer'
import { createCanvas, getContext2D } from './canvas'
import { serializeFormState, snapshotCanvases, waitForImages } from './dom'
import { sanitizeHTML, sanitizeTree } from './sanitize'

/**
 * Page geometry used to lay out and slice a snapshot, in CSS pixels.
 */
export interface SnapshotLayout {
  pageWidth: number
  pageHeight: number
  margins: { top: number; right: number; bottom: number; left: number }
  scale: number
  backgroundColor?: string | undefined
  /**
   * Extra CSS for the content (e.g. the `styles` print option). It is scoped
   * to the snapshot, so it never restyles the page itself.
   */
  styles?: string | undefined
}

// CSSRule.type values (the constructors are not available everywhere)
const STYLE_RULE = 1
const PAGE_RULE = 6
const MEDIA_RULE = 4
const SUPPORTS_RULE = 12

/**
 * Splits a selector list at its top-level commas.
 */
export function splitSelectorList(selectorText: string): string[] {
  const selectors: string[] = []
  let depth = 0
  let quote = ''
  let start = 0
  for (let i = 0; i < selectorText.length; i++) {
    const char = selectorText[i]
    if (char === '\\') {
      // Escaped character
      i++
    } else if (quote) {
      if (char === quote) quote = ''
    } else if (char === '"' || char === "'") {
      quote = char
    } else if (char === '(' || char === '[') {
      depth++
    } else if (char === ')' || char === ']') {
      depth--
    } else if (char === ',' && depth === 0) {
      selectors.push(selectorText.slice(start, i))
      start = i + 1
    }
  }
  selectors.push(selectorText.slice(start))
  return selectors.map((selector) => selector.trim()).filter(Boolean)
}

/**
 * Limits a selector list to the descendants of `scope`. Selectors for the
 * document root (`:root`, `html`, `body`) are applied to the scope element.
 */
export function scopeSelector(selectorText: string, scope: string): string {
  return splitSelectorList(selectorText)
    .map((selector) => {
      const root = /^(?:(?::root|html)(?:\s*>?\s*body)?|body)(?![\w-])/i.exec(selector)
      return root ? `${scope}${selector.slice(root[0].length)}` : `${scope} ${selector}`
    })
    .join(', ')
}

/**
 * Rewrites CSS rules so they only apply inside `scope`. `@media print` rules
 * are kept unwrapped (an export is a printout); `@page` rules are dropped.
 */
function scopeRules(rules: CSSRuleList, scope: string): string {
  let css = ''
  for (const rule of Array.from(rules)) {
    if (rule.type === STYLE_RULE) {
      const styleRule = rule as CSSStyleRule
      // Some CSS parsers report unknown at-rules (e.g. @page) as style rules
      if (styleRule.selectorText.startsWith('@')) continue
      css += `${scopeSelector(styleRule.selectorText, scope)}{${styleRule.style.cssText}}`
    } else if (rule.type === MEDIA_RULE) {
      const mediaRule = rule as CSSMediaRule
      const inner = scopeRules(mediaRule.cssRules, scope)
      const media = mediaRule.media.mediaText
      css += media.split(',').some((query) => query.trim().toLowerCase() === 'print')
        ? inner
        : `@media ${media}{${inner}}`
    } else if (rule.type === SUPPORTS_RULE) {
      const supportsRule = rule as CSSSupportsRule
      css += `@supports ${supportsRule.conditionText}{${scopeRules(supportsRule.cssRules, scope)}}`
    } else if (rule.type !== PAGE_RULE) {
      // @font-face, @keyframes, ...
      css += rule.cssText
    }
  }
  return css
}

/**
 * Parses CSS and scopes every rule to `scope` (see `scopeSelector`).
 */
export function scopeCSS(css: string, scope: string): string {
  // A style sheet that never applies, only parsed
  const style = document.createElement('style')
  style.media = 'not all'
  style.textContent = css
  document.head.appendChild(style)
  try {
    return style.sheet ? scopeRules(style.sheet.cssRules, scope) : ''
  } finally {
    style.remove()
  }
}

let snapshotCount = 0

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

  // The `styles` option applies to this snapshot only
  const scopeId = `${++snapshotCount}`
  container.setAttribute('data-printkit-snapshot', scopeId)
  let scopedStyle: HTMLStyleElement | null = null
  if (layout.styles) {
    scopedStyle = document.createElement('style')
    scopedStyle.setAttribute('data-printkit', 'true')
    scopedStyle.textContent = scopeCSS(layout.styles, `[data-printkit-snapshot="${scopeId}"]`)
  }

  const clone = element.cloneNode(true) as HTMLElement
  serializeFormState(element, clone)
  snapshotCanvases(element, clone)
  clone.querySelectorAll('img[loading]').forEach((img) => img.removeAttribute('loading'))
  container.appendChild(clone)
  // Event handlers of the copy (e.g. <img onload>) must not run on the page
  sanitizeTree(container)

  document.body.appendChild(container)
  if (scopedStyle) document.head.appendChild(scopedStyle)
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
    snapshot.removeAttribute('data-printkit-snapshot')

    const markup = new XMLSerializer().serializeToString(snapshot)
    return { markup, width: content.width, height }
  } finally {
    container.remove()
    scopedStyle?.remove()
  }
}

/**
 * Snapshots an HTML string (sanitized first) laid out like page content.
 */
export function snapshotHTML(html: string, layout: SnapshotLayout): Promise<ElementSnapshot> {
  const element = document.createElement('div')
  element.innerHTML = sanitizeHTML(html)
  return snapshotElement(element, layout)
}

/**
 * Rasterizes a horizontal slice of a snapshot through an SVG image.
 */
function snapshotSliceImage(
  snapshot: ElementSnapshot,
  offsetY: number,
  sliceHeight: number,
  scale: number
): Promise<HTMLImageElement> {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(snapshot.width * scale)}" ` +
    `height="${Math.ceil(sliceHeight * scale)}" viewBox="0 ${offsetY} ${snapshot.width} ${sliceHeight}">` +
    `<foreignObject x="0" y="0" width="${snapshot.width}" height="${snapshot.height}">` +
    snapshot.markup +
    '</foreignObject></svg>'
  return loadSVGImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)
}

/**
 * A snapshot drawn at a fixed place of every page (header or footer).
 */
export interface PageDecoration {
  snapshot: ElementSnapshot
  /** Distance from the top of the page, in CSS pixels */
  top: number
  /** Height reserved for it; taller content is cut off */
  height: number
  /** Distance from the left of the page, in CSS pixels */
  left: number
}

/**
 * Renders one page of a snapshot: the slice of the content starting at
 * `offsetY`, drawn inside the page margins on a page-sized canvas.
 */
export async function renderSnapshotPage(
  snapshot: ElementSnapshot,
  layout: SnapshotLayout,
  offsetY: number,
  decorations: PageDecoration[] = []
): Promise<HTMLCanvasElement> {
  const content = getContentBox(layout)
  const { scale, margins } = layout
  const sliceHeight = Math.min(content.height, snapshot.height - offsetY)

  const image = await snapshotSliceImage(snapshot, offsetY, sliceHeight, scale)

  const canvas = createCanvas(
    Math.round(layout.pageWidth * scale),
    Math.round(layout.pageHeight * scale)
  )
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

  for (const decoration of decorations) {
    const height = Math.min(decoration.height, decoration.snapshot.height)
    const decorationImage = await snapshotSliceImage(decoration.snapshot, 0, height, scale)
    ctx.drawImage(
      decorationImage,
      Math.round(decoration.left * scale),
      Math.round(decoration.top * scale),
      Math.ceil(decoration.snapshot.width * scale),
      Math.ceil(height * scale)
    )
  }
  return canvas
}

/**
 * Header, footer and title of a multi-element export.
 */
export interface DocumentPageOptions {
  header?: string | HeaderFooterFn | undefined
  footer?: string | HeaderFooterFn | undefined
  /** Value of the `{title}` placeholder */
  title?: string | undefined
}

/**
 * Renders elements into one canvas per page. Each element starts on a new
 * page and long content continues over as many pages as it needs. A header
 * and footer are drawn on every page, inside the page margins, with the real
 * page number and page count; the space they take is kept free of content.
 */
export async function renderDocumentPages(
  elements: HTMLElement[],
  layout: SnapshotLayout,
  options: DocumentPageOptions = {},
  onPage?: (pageIndex: number, pageCount: number) => void
): Promise<HTMLCanvasElement[]> {
  const title = options.title ?? 'Print Document'
  const date = new Date()
  const renderTemplate = (
    template: string | HeaderFooterFn | undefined,
    page: number,
    pages: number
  ): Promise<ElementSnapshot> | null =>
    template
      ? snapshotHTML(renderHeaderFooter(template, createPageInfo(page, pages, title, date)), layout)
      : null

  // The header and footer take the height they need on page 1 of 1
  const headerHeight = (await renderTemplate(options.header, 1, 1))?.height ?? 0
  const footerHeight = (await renderTemplate(options.footer, 1, 1))?.height ?? 0
  const bodyLayout: SnapshotLayout = {
    ...layout,
    margins: {
      ...layout.margins,
      top: layout.margins.top + headerHeight,
      bottom: layout.margins.bottom + footerHeight,
    },
  }
  const pageHeight = getContentBox(bodyLayout).height

  const snapshots: ElementSnapshot[] = []
  for (const element of elements) {
    snapshots.push(await snapshotElement(element, bodyLayout))
  }
  const pageCounts = snapshots.map((snapshot) =>
    Math.max(1, Math.ceil(snapshot.height / pageHeight))
  )
  const pageCount = pageCounts.reduce((sum, count) => sum + count, 0)

  const pages: HTMLCanvasElement[] = []
  for (const [index, snapshot] of snapshots.entries()) {
    for (let page = 0; page < (pageCounts[index] ?? 1); page++) {
      const pageNumber = pages.length + 1
      const decorations: PageDecoration[] = []
      const header = await renderTemplate(options.header, pageNumber, pageCount)
      if (header) {
        decorations.push({
          snapshot: header,
          top: layout.margins.top,
          height: headerHeight,
          left: layout.margins.left,
        })
      }
      const footer = await renderTemplate(options.footer, pageNumber, pageCount)
      if (footer) {
        decorations.push({
          snapshot: footer,
          top: layout.pageHeight - layout.margins.bottom - footerHeight,
          height: footerHeight,
          left: layout.margins.left,
        })
      }
      pages.push(await renderSnapshotPage(snapshot, bodyLayout, page * pageHeight, decorations))
      onPage?.(pages.length - 1, pageCount)
    }
  }
  return pages
}

/**
 * Renders an element into one canvas per page.
 */
export function renderElementPages(
  element: HTMLElement,
  layout: SnapshotLayout,
  onPage?: (pageIndex: number, pageCount: number) => void
): Promise<HTMLCanvasElement[]> {
  return renderDocumentPages([element], layout, {}, onPage)
}
