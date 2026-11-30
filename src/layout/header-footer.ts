import type { PageInfo, HeaderFooterFn } from '../types'
import { escapeHTML } from '../utils/escape'

/**
 * Creates a PageInfo object
 */
export function createPageInfo(
  pageNumber: number,
  totalPages: number,
  title: string,
  date = new Date()
): PageInfo {
  return {
    pageNumber,
    totalPages,
    title,
    date,
  }
}

/**
 * Replaces placeholders in a template string
 */
export function replacePlaceholders(template: string, info: PageInfo): string {
  return template
    .replace(/\{page\}/gi, String(info.pageNumber))
    .replace(/\{pages\}/gi, String(info.totalPages))
    .replace(/\{title\}/gi, info.title)
    .replace(/\{date\}/gi, info.date.toLocaleDateString())
    .replace(/\{time\}/gi, info.date.toLocaleTimeString())
}

/**
 * Renders a header or footer template
 */
export function renderHeaderFooter(
  template: string | HeaderFooterFn | undefined,
  info: PageInfo
): string {
  if (!template) {
    return ''
  }

  if (typeof template === 'function') {
    return template(info)
  }

  // Templates are HTML; the substituted title is text and must not become markup
  return replacePlaceholders(template, { ...info, title: escapeHTML(info.title) })
}

/**
 * Builds the header HTML with styling
 */
export function buildHeaderHTML(
  content: string,
  options: { fixed?: boolean } = {}
): string {
  if (!content) {
    return ''
  }

  const fixedStyles = options.fixed
    ? `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
    `
    : ''

  return `
    <header class="print-header" style="
      ${fixedStyles}
      width: 100%;
      box-sizing: border-box;
    ">
      ${content}
    </header>
  `
}

/**
 * Builds the footer HTML with styling
 */
export function buildFooterHTML(
  content: string,
  options: { fixed?: boolean } = {}
): string {
  if (!content) {
    return ''
  }

  const fixedStyles = options.fixed
    ? `
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
    `
    : ''

  return `
    <footer class="print-footer" style="
      ${fixedStyles}
      width: 100%;
      box-sizing: border-box;
    ">
      ${content}
    </footer>
  `
}

/**
 * Builds CSS for header and footer
 */
export function buildHeaderFooterCSS(): string {
  return `
    @media print {
      .print-header {
        page-break-after: avoid;
      }
      .print-footer {
        page-break-before: avoid;
      }
    }
    
    .print-header,
    .print-footer {
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
  `
}

/**
 * Creates CSS counter-based page numbering
 * Note: This is for browsers that support CSS counters in print
 */
export function buildPageNumberCSS(): string {
  return `
    @page {
      @bottom-center {
        content: counter(page) " / " counter(pages);
      }
    }
  `
}
