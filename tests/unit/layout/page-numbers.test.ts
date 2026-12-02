import { describe, it, expect, vi, afterEach } from 'vitest'
import { createPrinter } from '../../../src/core/printer'
import {
  buildMarginBoxCSS,
  createPageInfo,
  hasPageNumberPlaceholders,
  renderPrintHeaderFooter,
  supportsPageMarginBoxes,
} from '../../../src/layout/header-footer'
import { takePrintedHTML } from '../../helpers'

const info = createPageInfo(1, 1, 'Q1 "Report"', new Date(2026, 11, 1, 9, 30))

/** Pretends the browser lays out @page margin boxes (Chromium 131+) */
function withMarginBoxes(): void {
  vi.stubGlobal('CSSMarginRule', class CSSMarginRule {})
}

describe('page numbers in printed headers and footers', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('detects page number placeholders in string templates only', () => {
    expect(hasPageNumberPlaceholders('Page {page} of {PAGES}')).toBe(true)
    expect(hasPageNumberPlaceholders('{title}')).toBe(false)
    expect(hasPageNumberPlaceholders(() => '{page}')).toBe(false)
    expect(hasPageNumberPlaceholders(undefined)).toBe(false)
  })

  it('detects @page margin box support through CSSMarginRule', () => {
    expect(supportsPageMarginBoxes()).toBe(false)
    withMarginBoxes()
    expect(supportsPageMarginBoxes()).toBe(true)
  })

  it('builds a margin box with CSS page counters and the template text', () => {
    expect(
      buildMarginBoxCSS('<b>{title}</b> – Page {page} of {pages}', 'bottom-center', info)
    ).toBe(
      '@page { @bottom-center { content: "Q1 \\"Report\\" – Page " counter(page) " of " counter(pages); } }'
    )
    expect(buildMarginBoxCSS('{page}', 'top-center', info)).toBe(
      '@page { @top-center { content: counter(page); } }'
    )
    expect(buildMarginBoxCSS('{date} {time} \\', 'top-center', info)).toContain(
      `"${info.date.toLocaleDateString()} ${info.date.toLocaleTimeString()} \\\\"`
    )
  })

  it('reduces markup to text without a DOM parser', () => {
    vi.stubGlobal('DOMParser', undefined)
    expect(buildMarginBoxCSS('<i>Page</i> {page}', 'top-center', info)).toBe(
      '@page { @top-center { content: "Page " counter(page); } }'
    )
  })

  it('keeps an empty template valid CSS', () => {
    expect(buildMarginBoxCSS('<b></b>', 'top-center', info)).toBe(
      '@page { @top-center { content: ""; } }'
    )
  })

  it('prints numbered templates in margin boxes on every page where supported', async () => {
    withMarginBoxes()
    document.body.innerHTML = '<div id="c">x</div>'
    await createPrinter().print('#c', {
      removeAfterPrint: false,
      title: 'T',
      header: 'H {title}',
      footer: 'Page {page} of {pages}',
    })
    const html = takePrintedHTML()
    expect(html).toContain(
      '@page { @bottom-center { content: "Page " counter(page) " of " counter(pages); } }'
    )
    // No in-flow copy, and no fake "1"
    expect(html).not.toContain('class="print-footer"')
    expect(html).not.toMatch(/Page 1 of 1/)
    // A template without page numbers is printed in the document as before
    expect(html).toMatch(/class="print-header"[\s\S]*H T/)
  })

  it('prints numbered templates once without numbers where margin boxes are not supported', async () => {
    document.body.innerHTML = '<div id="c">x</div>'
    await createPrinter().print('#c', {
      removeAfterPrint: false,
      footer: 'Page {page} of {pages} - {title}',
      title: 'T',
    })
    const html = takePrintedHTML()
    expect(html).not.toContain('@bottom-center')
    expect(html).not.toMatch(/Page 1 of 1/)
    expect(
      new DOMParser()
        .parseFromString(html, 'text/html')
        .querySelector('.print-footer')
        ?.textContent?.trim()
    ).toBe('Page  of  - T')
  })

  it('renders function templates once with page 1 of 1', () => {
    withMarginBoxes()
    const fn = vi.fn(() => '<b>f</b>')
    expect(renderPrintHeaderFooter(fn, 'top-center', info)).toEqual({ html: '<b>f</b>', css: '' })
    expect(fn).toHaveBeenCalledWith(expect.objectContaining({ pageNumber: 1, totalPages: 1 }))
  })
})

describe('printBackground', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('removes background colours and images from every element when false', async () => {
    document.body.innerHTML = '<div id="c">x</div>'
    await createPrinter().print('#c', { removeAfterPrint: false, printBackground: false })
    const html = takePrintedHTML()
    expect(html).toMatch(
      /:not\(#printkit-no-background\)::before[\s\S]*background-color: transparent !important/
    )
    expect(html).toContain('background-image: none !important')
  })

  it('keeps backgrounds by default', async () => {
    document.body.innerHTML = '<div id="c">x</div>'
    await createPrinter().print('#c', { removeAfterPrint: false })
    expect(takePrintedHTML()).not.toContain('printkit-no-background')
  })
})
