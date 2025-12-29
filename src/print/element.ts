import type { PrintOptions, PrintDocument, Dimensions } from '../types'
import { resolveTargetOrThrow, getElementsHTML, waitForImages } from '../utils/dom'
import { createPrintableIframe, printIframe, destroyIframe } from '../utils/iframe'
import { buildPageCSS, getPageDimensions } from '../layout/page-size'
import { buildMarginCSS, normalizeMargins } from '../layout/margins'
import { buildPageBreakCSS, buildPageBreakSelectorsCSS } from '../layout/page-break'
import {
  renderHeaderFooter,
  buildHeaderHTML,
  buildFooterHTML,
  buildHeaderFooterCSS,
  createPageInfo,
} from '../layout/header-footer'
import { buildStyleTag, buildLinkTags, combineStyles } from '../styles/inject'
import { buildCopiedStylesHTML } from '../styles/copy'
import { getAllDefaultStyles } from '../styles/default'
import type { PrintTarget } from '../types'

/**
 * Default print options
 */
export const DEFAULT_PRINT_OPTIONS: Required<
  Pick<
    PrintOptions,
    'pageSize' | 'orientation' | 'copyStyles' | 'removeAfterPrint' | 'printBackground'
  >
> = {
  pageSize: 'A4',
  orientation: 'portrait',
  copyStyles: true,
  removeAfterPrint: true,
  printBackground: true,
}

/**
 * Builds the complete print document
 */
export function buildPrintDocument(
  content: string,
  options: PrintOptions = {}
): PrintDocument {
  const pageSize = options.pageSize ?? DEFAULT_PRINT_OPTIONS.pageSize
  const orientation = options.orientation ?? DEFAULT_PRINT_OPTIONS.orientation
  const dimensions = getPageDimensions(pageSize, orientation)
  const margins = normalizeMargins(options.margin)

  // Build header and footer
  const pageInfo = createPageInfo(1, 1, options.title ?? 'Print Document')
  const headerContent = renderHeaderFooter(options.header, pageInfo)
  const footerContent = renderHeaderFooter(options.footer, pageInfo)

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
    options.printBackground ? '' : 'body { background: white !important; }',
    Array.isArray(options.styles) ? options.styles.join('\n') : options.styles,
  ])

  return {
    content,
    styles: allStyles,
    header: headerContent,
    footer: footerContent,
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
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>${doc.title}</title>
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
export async function printContent(
  html: string,
  options: PrintOptions = {}
): Promise<void> {
  // Call onBeforePrint callback
  if (options.onBeforePrint) {
    await options.onBeforePrint()
  }

  let iframe: HTMLIFrameElement | null = null

  try {
    // Create and print from iframe
    iframe = await createPrintableIframe(html)
    await printIframe(iframe)

    // Call onAfterPrint callback
    if (options.onAfterPrint) {
      options.onAfterPrint()
    }
  } catch (error) {
    if (options.onError) {
      options.onError(error as import('../types').PrintError)
    }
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
export async function printElement(
  target: PrintTarget,
  options: PrintOptions = {}
): Promise<void> {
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
