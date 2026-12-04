import type { PrintOptions, PrintDocument, Dimensions, PageSize, Orientation } from '../types'
import { resolveTargetOrThrow, getElementsHTML, waitForImages } from '../utils/dom'
import { createPrintableIframe, printIframe, destroyIframe } from '../utils/iframe'
import { buildPageCSS, getPageDimensions } from '../layout/page-size'
import { buildMarginCSS, normalizeMargins } from '../layout/margins'
import { buildPageBreakCSS, buildPageBreakSelectorsCSS } from '../layout/page-break'
import {
  renderPrintHeaderFooter,
  buildHeaderHTML,
  buildFooterHTML,
  buildHeaderFooterCSS,
  createPageInfo,
} from '../layout/header-footer'
import { buildStyleTag, buildLinkTags, combineStyles } from '../styles/inject'
import { buildCopiedStylesHTML } from '../styles/copy'
import { getAllDefaultStyles } from '../styles/default'
import { escapeHTML } from '../utils/escape'
import type { PrintTarget } from '../types'
import { reportCallbackError, wrapError } from '../errors'

const reportedErrors = new WeakSet<object>()

/**
 * Calls `options.onError` once per failure, even when the error passes through
 * several layers (e.g. printURL -> printHTML -> printContent). Errors that are
 * not PrintErrors are wrapped for the callback; the original is still thrown.
 */
export function reportError(error: unknown, options: PrintOptions): void {
  const key = typeof error === 'object' && error !== null ? error : null
  if (!options.onError || (key && reportedErrors.has(key))) {
    return
  }
  if (key) reportedErrors.add(key)
  try {
    options.onError(wrapError(error))
  } catch (handlerError) {
    // Not back into onError, and not instead of the failure being reported
    reportCallbackError('onError', handlerError)
  }
}

/**
 * Whether `error` has been handed to an `onError` callback already
 */
export function isReportedError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && reportedErrors.has(error)
}

/**
 * Default print options
 */
export const DEFAULT_PRINT_OPTIONS: {
  pageSize: PageSize
  orientation: Orientation
  copyStyles: boolean
  removeAfterPrint: boolean
  printBackground: boolean
} = {
  pageSize: 'A4',
  orientation: 'portrait',
  copyStyles: true,
  removeAfterPrint: true,
  printBackground: true,
}

/**
 * Removes background colours and images from every element
 * (`printBackground: false`). The id selector outweighs class selectors of
 * the page's own `!important` rules.
 */
const NO_BACKGROUND_CSS = `
  :not(#printkit-no-background),
  :not(#printkit-no-background)::before,
  :not(#printkit-no-background)::after {
    background-color: transparent !important;
    background-image: none !important;
  }
`

/**
 * Content Security Policy of the print document: no script can run in it,
 * even if markup slipped through sanitizing. Script the page runs on the
 * print frame from outside (print(), event listeners) is not affected.
 */
export const PRINT_DOCUMENT_CSP = "script-src 'none'; base-uri 'none'"

/**
 * Builds the complete print document
 */
export function buildPrintDocument(content: string, options: PrintOptions = {}): PrintDocument {
  const pageSize = options.pageSize ?? DEFAULT_PRINT_OPTIONS.pageSize
  const orientation = options.orientation ?? DEFAULT_PRINT_OPTIONS.orientation
  const dimensions = getPageDimensions(pageSize, orientation)
  const margins = normalizeMargins(options.margin)

  // Build header and footer. The print document is laid out by the browser,
  // so page numbers are only known to CSS (see renderPrintHeaderFooter);
  // function templates are called once with page 1 of 1.
  const pageInfo = createPageInfo(1, 1, options.title ?? 'Print Document')
  const header = renderPrintHeaderFooter(options.header, 'top-center', pageInfo)
  const footer = renderPrintHeaderFooter(options.footer, 'bottom-center', pageInfo)

  // Collect all styles
  const allStyles = combineStyles([
    getAllDefaultStyles(),
    buildPageCSS(pageSize, orientation),
    buildMarginCSS(options.margin),
    buildPageBreakCSS(),
    buildPageBreakSelectorsCSS({
      pageBreakBefore: options.pageBreakBefore,
      pageBreakAfter: options.pageBreakAfter,
      avoidBreakInside: options.avoidBreakInside,
    }),
    buildHeaderFooterCSS(),
    header.css,
    footer.css,
    options.printBackground === false ? NO_BACKGROUND_CSS : '',
    Array.isArray(options.styles) ? options.styles.join('\n') : options.styles,
  ])

  return {
    content,
    styles: allStyles,
    header: header.html,
    footer: footer.html,
    pageSize: dimensions,
    margins,
    title: options.title ?? 'Print Document',
  }
}

/**
 * Builds the complete HTML document for printing
 */
export function buildPrintHTML(doc: PrintDocument, options: PrintOptions = {}): string {
  const copiedStyles = options.copyStyles !== false ? buildCopiedStylesHTML() : ''
  const externalStyles = options.styleSheets ? buildLinkTags(options.styleSheets) : ''

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta http-equiv="Content-Security-Policy" content="${PRINT_DOCUMENT_CSP}">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>${escapeHTML(doc.title)}</title>
        ${copiedStyles}
        ${externalStyles}
        ${buildStyleTag(doc.styles)}
      </head>
      <body>
        ${doc.header ? buildHeaderHTML(doc.header) : ''}
        <main class="print-content">
          ${doc.content}
        </main>
        ${doc.footer ? buildFooterHTML(doc.footer) : ''}
      </body>
    </html>
  `
}

/**
 * Prints content using an iframe
 */
export async function printContent(html: string, options: PrintOptions = {}): Promise<void> {
  let iframe: HTMLIFrameElement | null = null

  try {
    // Call onBeforePrint callback
    if (options.onBeforePrint) {
      await options.onBeforePrint()
    }

    // Create and print from iframe
    iframe = await createPrintableIframe(html)
    await printIframe(iframe)

    // Call onAfterPrint callback
    if (options.onAfterPrint) {
      options.onAfterPrint()
    }
  } catch (error) {
    reportError(error, options)
    throw error
  } finally {
    // Clean up iframe
    if (options.removeAfterPrint !== false) {
      destroyIframe(iframe)
    }
  }
}

/**
 * Prints an element or elements
 */
export async function printElement(target: PrintTarget, options: PrintOptions = {}): Promise<void> {
  // Resolve target to elements
  const elements = resolveTargetOrThrow(target)

  // Wait for images to load
  for (const element of elements) {
    await waitForImages(element)
  }

  // Get HTML content from elements
  const content = getElementsHTML(elements)

  // Build print document
  const doc = buildPrintDocument(content, options)

  // Build HTML
  const html = buildPrintHTML(doc, options)

  // Print
  await printContent(html, options)
}

/**
 * Gets page dimensions based on options
 */
export function getPageDimensionsFromOptions(options: PrintOptions = {}): Dimensions {
  const pageSize = options.pageSize ?? DEFAULT_PRINT_OPTIONS.pageSize
  const orientation = options.orientation ?? DEFAULT_PRINT_OPTIONS.orientation
  return getPageDimensions(pageSize, orientation)
}
