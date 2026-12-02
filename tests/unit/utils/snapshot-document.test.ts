import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type * as SnapshotModule from '../../../src/utils/snapshot'

// tests/setup.ts replaces the page renderers for the other suites; use the real ones here
const snapshot = await vi.importActual<typeof SnapshotModule>('../../../src/utils/snapshot')
const {
  renderDocumentPages,
  scopeCSS,
  scopeSelector,
  splitSelectorList,
  snapshotElement,
  snapshotHTML,
} = snapshot

const layout = {
  pageWidth: 800,
  pageHeight: 1000,
  margins: { top: 50, right: 40, bottom: 50, left: 60 },
  scale: 1,
}

const loadedSVGs: string[] = []

class FakeImage {
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  set src(url: string) {
    loadedSVGs.push(decodeURIComponent(url.slice(url.indexOf(',') + 1)))
    setTimeout(() => this.onload?.(), 0)
  }
}

describe('scoped export styles', () => {
  it('splits selector lists at top-level commas only', () => {
    expect(splitSelectorList('a, b:is(c, d), [x="1,2"], e\\,f')).toEqual([
      'a',
      'b:is(c, d)',
      '[x="1,2"]',
      'e\\,f',
    ])
    expect(splitSelectorList("p[title='a,b'] , ")).toEqual(["p[title='a,b']"])
  })

  it('limits selectors to the scope and maps the document root onto it', () => {
    expect(scopeSelector('p, .a > b', '[s]')).toBe('[s] p, [s] .a > b')
    expect(
      scopeSelector('body, html, :root, html body, html > body .x, body.dark p, bodyish', '[s]')
    ).toBe('[s], [s], [s], [s], [s] .x, [s].dark p, [s] bodyish')
  })

  it('scopes rules, unwraps @media print and drops @page', () => {
    const css = scopeCSS(
      'h1 { color: red !important } @media print { .x { display: none } } @media screen { p { margin: 0 } } @page { margin: 0 } @font-face { font-family: F; src: url(f.woff) }',
      '[s]'
    )
    expect(css).toContain('[s] h1{color: red !important;}')
    expect(css).toContain('[s] .x{display: none;}')
    expect(css).toMatch(/@media screen\{\[s\] p\{margin: 0(px)?;\}\}/)
    expect(css).not.toContain('@page')
    expect(css).toContain('@font-face')
    expect(document.head.querySelectorAll('style')).toHaveLength(0)
  })

  it('scopes @supports rules', () => {
    const sheet = { cssRules: [] as unknown[] }
    const supports = {
      type: 12,
      conditionText: '(display: grid)',
      cssRules: [{ type: 1, selectorText: 'p', style: { cssText: 'color: red;' } }],
    }
    sheet.cssRules.push(supports)
    const spy = vi
      .spyOn(HTMLStyleElement.prototype, 'sheet', 'get')
      .mockReturnValue(sheet as unknown as CSSStyleSheet)
    try {
      expect(scopeCSS('ignored', '[s]')).toBe('@supports (display: grid){[s] p{color: red;}}')
    } finally {
      spy.mockRestore()
    }
  })

  it('returns no CSS when the browser does not parse the sheet', () => {
    const spy = vi.spyOn(HTMLStyleElement.prototype, 'sheet', 'get').mockReturnValue(null)
    try {
      expect(scopeCSS('p{}', '[s]')).toBe('')
    } finally {
      spy.mockRestore()
    }
  })
})

describe('multi-element PDF pages', () => {
  const OriginalImage = globalThis.Image

  beforeEach(() => {
    loadedSVGs.length = 0
    globalThis.Image = FakeImage as unknown as typeof Image
    document.body.innerHTML = ''
  })

  afterEach(() => {
    globalThis.Image = OriginalImage
  })

  it('applies the styles option to the snapshot only, then removes it', async () => {
    document.body.innerHTML = '<div id="a"><p class="x">styled</p></div><p class="x">page</p>'
    const result = await snapshotElement(document.getElementById('a') as HTMLElement, {
      ...layout,
      styles: '.x { color: rgb(1, 2, 3) }',
    })
    expect(result.markup).toMatch(/class="x"[^>]*color:\s*rgb\(1, 2, 3\)/)
    expect(result.markup).not.toContain('data-printkit-snapshot')
    expect(document.head.querySelectorAll('style')).toHaveLength(0)
    expect(getComputedStyle(document.body.lastElementChild as Element).color).not.toBe(
      'rgb(1, 2, 3)'
    )
  })

  it('snapshots sanitized HTML strings', async () => {
    const result = await snapshotHTML(
      '<b onclick="alert(1)">Header</b><math><mi>x</mi></math>',
      layout
    )
    expect(result.markup).toContain('Header')
    expect(result.markup).not.toContain('onclick')
    expect(result.markup).not.toContain('math')
  })

  it('renders every element from a new page with numbered headers and footers', async () => {
    document.body.innerHTML = '<div id="a">FIRST</div><div id="b">SECOND</div>'
    const ctx = HTMLCanvasElement.prototype.getContext('2d') as unknown as {
      drawImage: ReturnType<typeof vi.fn>
    }
    ctx.drawImage.mockClear()
    const footer = vi.fn(
      (info: { pageNumber: number; totalPages: number; title: string }) =>
        `F ${info.pageNumber}/${info.totalPages} ${info.title}`
    )
    const onPage = vi.fn()

    const pages = await renderDocumentPages(
      [document.getElementById('a') as HTMLElement, document.getElementById('b') as HTMLElement],
      layout,
      { header: 'H {page}/{pages}', footer, title: 'Doc' },
      onPage
    )

    expect(pages).toHaveLength(2)
    expect(onPage.mock.calls).toEqual([
      [0, 2],
      [1, 2],
    ])
    const svgs = loadedSVGs.join('\n')
    expect(svgs).toContain('FIRST')
    expect(svgs).toContain('SECOND')
    for (const text of ['H 1/2', 'H 2/2', 'F 1/2 Doc', 'F 2/2 Doc']) expect(svgs).toContain(text)
    expect(footer).toHaveBeenCalledWith(
      expect.objectContaining({ pageNumber: 2, totalPages: 2, title: 'Doc' })
    )

    // Page 1: content, header at the top margin, footer above the bottom margin.
    // jsdom lays everything out 1px high, so the header and footer take 1px each.
    expect(ctx.drawImage).toHaveBeenNthCalledWith(1, expect.anything(), 60, 51, 700, 1)
    expect(ctx.drawImage).toHaveBeenNthCalledWith(2, expect.anything(), 60, 50, 700, 1)
    expect(ctx.drawImage).toHaveBeenNthCalledWith(3, expect.anything(), 60, 949, 700, 1)
  })

  it('uses the default title and no decorations without header and footer', async () => {
    document.body.innerHTML = '<div id="a">A</div>'
    const ctx = HTMLCanvasElement.prototype.getContext('2d') as unknown as {
      drawImage: ReturnType<typeof vi.fn>
    }
    ctx.drawImage.mockClear()
    const pages = await renderDocumentPages([document.getElementById('a') as HTMLElement], layout)
    expect(pages).toHaveLength(1)
    expect(ctx.drawImage).toHaveBeenCalledTimes(1)
  })
})
