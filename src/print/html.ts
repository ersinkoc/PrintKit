import type { PrintOptions } from '../types'
import { createPrintError } from '../errors'
import { sanitizeHTML, sanitizeDocument } from '../utils/sanitize'
import { escapeHTML } from '../utils/escape'
import { buildPrintDocument, buildPrintHTML, printContent } from './element'

/**
 * Validates HTML content
 */
export function validateHTML(html: string): void {
  if (!html || typeof html !== 'string') {
    throw createPrintError('ELEMENT_NOT_FOUND', 'HTML content is empty or invalid')
  }

  if (html.trim().length === 0) {
    throw createPrintError('ELEMENT_NOT_FOUND', 'HTML content is empty')
  }
}

/**
 * Checks if the HTML is a complete document
 */
export function isCompleteDocument(html: string): boolean {
  const lower = html.toLowerCase().trim()
  return lower.includes('<!doctype') || lower.includes('<html')
}

/**
 * Extracts the body content from a complete HTML document
 */
export function extractBodyContent(html: string): string {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)
  if (bodyMatch?.[1]) {
    return bodyMatch[1]
  }
  return html
}

/**
 * Extracts styles from a complete HTML document
 */
export function extractStyles(html: string): string[] {
  const styles: string[] = []

  // Extract style tags
  const styleMatches = html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)
  for (const match of styleMatches) {
    if (match[1]) {
      styles.push(match[1])
    }
  }

  // Extract link tags (as HTML to be included)
  const linkMatches = html.matchAll(/<link[^>]*rel=["']stylesheet["'][^>]*>/gi)
  for (const match of linkMatches) {
    styles.push(match[0])
  }

  return styles
}

/**
 * Prints HTML string content
 */
export async function printHTML(
  html: string,
  options: PrintOptions = {},
  baseURL?: string
): Promise<void> {
  // Validate HTML
  validateHTML(html)

  let content: string
  let additionalStyles: string[] = []
  let additionalStyleSheets: string[] = []

  // Sanitize HTML to prevent XSS: the print frame shares the page's origin
  if (isCompleteDocument(html)) {
    // Keep the body plus the <style> and <link rel="stylesheet"> of the head
    const sanitized = sanitizeDocument(html, baseURL)
    content = sanitized.body
    additionalStyles = sanitized.styles
    additionalStyleSheets = sanitized.styleSheets
  } else {
    content = sanitizeHTML(html)
  }

  const styleSheets = [...(options.styleSheets ?? []), ...additionalStyleSheets]

  // Merge extracted styles with provided styles
  const mergedStyles: string | string[] = Array.isArray(options.styles)
    ? [...options.styles, ...additionalStyles]
    : options.styles
      ? [options.styles, ...additionalStyles]
      : additionalStyles

  // Build print document with modified options
  const { styles: _styles, styleSheets: _styleSheets, ...rest } = options
  const documentOptions: PrintOptions = {
    ...rest,
    ...(mergedStyles.length > 0 ? { styles: mergedStyles } : {}),
    ...(styleSheets.length > 0 ? { styleSheets } : {}),
  }
  const doc = buildPrintDocument(content, documentOptions)

  // Build HTML document
  const printableHTML = buildPrintHTML(doc, documentOptions)

  // Print
  await printContent(printableHTML, options)
}

/**
 * Creates a printable HTML wrapper for content
 */
export function wrapInHTMLDocument(
  content: string,
  title = 'Print Document'
): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${escapeHTML(title)}</title>
      </head>
      <body>
        ${content}
      </body>
    </html>
  `
}
