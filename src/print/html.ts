import type { PrintOptions } from '../types'
import { createPrintError } from '../errors'
import { sanitizeHTML } from '../utils/dom'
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
  options: PrintOptions = {}
): Promise<void> {
  // Validate HTML
  validateHTML(html)

  // Sanitize HTML to prevent XSS
  const sanitized = sanitizeHTML(html)

  let content: string
  let additionalStyles: string[] = []

  // Check if it's a complete document
  if (isCompleteDocument(sanitized)) {
    // Extract body content and styles from the document
    content = extractBodyContent(sanitized)
    additionalStyles = extractStyles(sanitized)
  } else {
    content = sanitized
  }

  // Merge extracted styles with provided styles
  const mergedStyles: string | string[] = Array.isArray(options.styles)
    ? [...options.styles, ...additionalStyles]
    : options.styles
      ? [options.styles, ...additionalStyles]
      : additionalStyles

  // Build print document with modified options
  const doc = buildPrintDocument(content, {
    ...options,
    styles: mergedStyles.length > 0 ? mergedStyles : undefined,
  })

  // Build HTML document
  const printableHTML = buildPrintHTML(doc, options)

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
        <title>${title}</title>
      </head>
      <body>
        ${content}
      </body>
    </html>
  `
}
