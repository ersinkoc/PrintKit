/**
 * CSS class for page break before
 */
export const BREAK_BEFORE_CLASS = 'print-break-before'

/**
 * CSS class for page break after
 */
export const BREAK_AFTER_CLASS = 'print-break-after'

/**
 * CSS class to avoid break inside
 */
export const AVOID_BREAK_CLASS = 'print-avoid-break'

/**
 * Creates a page break element
 */
export function pageBreak(): HTMLDivElement {
  const div = document.createElement('div')
  div.className = BREAK_BEFORE_CLASS
  div.style.cssText = 'height: 0; page-break-before: always; break-before: page;'
  div.setAttribute('aria-hidden', 'true')
  return div
}

/**
 * Marks an element to avoid page breaks inside
 */
export function avoidBreak(element: HTMLElement): void {
  element.classList.add(AVOID_BREAK_CLASS)
}

/**
 * Marks an element to break before
 */
export function breakBefore(element: HTMLElement): void {
  element.classList.add(BREAK_BEFORE_CLASS)
}

/**
 * Marks an element to break after
 */
export function breakAfter(element: HTMLElement): void {
  element.classList.add(BREAK_AFTER_CLASS)
}

/**
 * Builds CSS for page break classes
 */
export function buildPageBreakCSS(): string {
  return `
    @media print {
      .${BREAK_BEFORE_CLASS} {
        page-break-before: always !important;
        break-before: page !important;
      }
      
      .${BREAK_AFTER_CLASS} {
        page-break-after: always !important;
        break-after: page !important;
      }
      
      .${AVOID_BREAK_CLASS} {
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
    }
  `
}

/**
 * Builds CSS for page break selectors
 */
export function buildPageBreakSelectorsCSS(options: {
  pageBreakBefore?: string | undefined
  pageBreakAfter?: string | undefined
  avoidBreakInside?: string | undefined
}): string {
  const rules: string[] = []

  if (options.pageBreakBefore) {
    rules.push(`
      @media print {
        ${options.pageBreakBefore} {
          page-break-before: always !important;
          break-before: page !important;
        }
      }
    `)
  }

  if (options.pageBreakAfter) {
    rules.push(`
      @media print {
        ${options.pageBreakAfter} {
          page-break-after: always !important;
          break-after: page !important;
        }
      }
    `)
  }

  if (options.avoidBreakInside) {
    rules.push(`
      @media print {
        ${options.avoidBreakInside} {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
        }
      }
    `)
  }

  return rules.join('\n')
}

/**
 * Calculates estimated page count based on content height
 */
export function calculatePages(
  contentHeight: number,
  pageHeight: number,
  marginTop = 0,
  marginBottom = 0
): number {
  const availableHeight = pageHeight - marginTop - marginBottom
  if (availableHeight <= 0) {
    return 1
  }
  return Math.ceil(contentHeight / availableHeight)
}
