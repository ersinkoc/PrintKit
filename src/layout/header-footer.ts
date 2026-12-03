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
  // Function replacers: a `$&` or `$'` in the title is text, not a replacement pattern
  return template
    .replace(/\{page\}/gi, String(info.pageNumber))
    .replace(/\{pages\}/gi, String(info.totalPages))
    .replace(/\{title\}/gi, () => info.title)
    .replace(/\{date\}/gi, () => info.date.toLocaleDateString())
    .replace(/\{time\}/gi, () => info.date.toLocaleTimeString())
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
export function buildHeaderHTML(content: string, options: { fixed?: boolean } = {}): string {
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
export function buildFooterHTML(content: string, options: { fixed?: boolean } = {}): string {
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

/** Matches the `{page}` and `{pages}` placeholders */
const PAGE_NUMBER_PLACEHOLDER = /\{pages?\}/gi

/**
 * Returns true for a string template that uses `{page}` or `{pages}`.
 */
export function hasPageNumberPlaceholders(
  template: string | HeaderFooterFn | undefined
): template is string {
  return typeof template === 'string' && /\{pages?\}/i.test(template)
}

/**
 * Returns true when the browser lays out CSS `@page` margin boxes
 * (`@top-center`, `@bottom-center`, ...), which can show the real page number
 * on every printed page. Chromium 131+ supports them; Firefox and Safari do not.
 * Detected through the `CSSMarginRule` interface that ships with the feature.
 */
export function supportsPageMarginBoxes(): boolean {
  return typeof (globalThis as { CSSMarginRule?: unknown }).CSSMarginRule !== 'undefined'
}

/**
 * Reduces an HTML template to its text (margin boxes cannot hold markup).
 */
function templateText(template: string): string {
  const text =
    typeof DOMParser === 'undefined'
      ? template.replace(/<[^>]*>/g, '')
      : (new DOMParser().parseFromString(`<body>${template}`, 'text/html').body.textContent ?? '')
  return text.replace(/\s+/g, ' ').trim()
}

/**
 * Quotes text as a CSS string.
 */
function cssString(text: string): string {
  // eslint-disable-next-line no-control-regex
  return `"${text.replace(/[\\"]/g, '\\$&').replace(/[\u0000-\u001f\u007f]/g, ' ')}"`
}

/**
 * Builds an `@page` margin box rule that shows a string template on every
 * printed page, with `{page}` and `{pages}` as the real page number and page
 * count (`counter(page)` / `counter(pages)`). Markup in the template is reduced
 * to its text.
 */
export function buildMarginBoxCSS(
  template: string,
  box: 'top-center' | 'bottom-center',
  info: PageInfo
): string {
  const text = templateText(template)
    .replace(/\{title\}/gi, () => info.title)
    .replace(/\{date\}/gi, () => info.date.toLocaleDateString())
    .replace(/\{time\}/gi, () => info.date.toLocaleTimeString())
  const content = text
    .split(/(\{pages?\})/i)
    .filter((part) => part !== '')
    .map((part) =>
      /^\{pages\}$/i.test(part)
        ? 'counter(pages)'
        : /^\{page\}$/i.test(part)
          ? 'counter(page)'
          : cssString(part)
    )
    .join(' ')
  return `@page { @${box} { content: ${content || '""'}; } }`
}

/**
 * Renders a header or footer for the print document.
 *
 * Templates without `{page}`/`{pages}` (and function templates) are printed
 * once, at the top (header) or bottom (footer) of the document. A string
 * template with `{page}`/`{pages}` goes into an `@page` margin box instead, so
 * it repeats on every page with the real numbers, in browsers that support
 * margin boxes. Elsewhere it is printed once and the two placeholders are left
 * empty: there is no way to know the page number there.
 */
export function renderPrintHeaderFooter(
  template: string | HeaderFooterFn | undefined,
  box: 'top-center' | 'bottom-center',
  info: PageInfo
): { html: string; css: string } {
  if (!hasPageNumberPlaceholders(template)) {
    return { html: renderHeaderFooter(template, info), css: '' }
  }
  if (supportsPageMarginBoxes()) {
    return { html: '', css: buildMarginBoxCSS(template, box, info) }
  }
  return { html: renderHeaderFooter(template.replace(PAGE_NUMBER_PLACEHOLDER, ''), info), css: '' }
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
