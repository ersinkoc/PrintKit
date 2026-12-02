import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type * as SnapshotModule from '../../../src/utils/snapshot'

// tests/setup.ts replaces renderElementPages for the other suites; use the real one here
const snapshot = await vi.importActual<typeof SnapshotModule>('../../../src/utils/snapshot')
const {
  getContentBox,
  inlineComputedStyleTree,
  snapshotElement,
  renderElementPages,
  loadSVGImage,
  embedImages,
} = snapshot

const layout = {
  pageWidth: 800,
  pageHeight: 1000,
  margins: { top: 50, right: 40, bottom: 50, left: 60 },
  scale: 2,
}

type ImageBehavior = 'load' | 'error' | 'never'
let imageBehavior: ImageBehavior = 'load'
const loadedURLs: string[] = []

class FakeImage {
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  set src(url: string) {
    loadedURLs.push(url)
    if (imageBehavior === 'never') return
    setTimeout(() => (imageBehavior === 'load' ? this.onload?.() : this.onerror?.()), 0)
  }
}

describe('element snapshot rendering', () => {
  const OriginalImage = globalThis.Image

  beforeEach(() => {
    imageBehavior = 'load'
    loadedURLs.length = 0
    globalThis.Image = FakeImage as unknown as typeof Image
    document.body.innerHTML = ''
  })

  afterEach(() => {
    globalThis.Image = OriginalImage
  })

  it('computes the printable box inside the margins', () => {
    expect(getContentBox(layout)).toEqual({ width: 700, height: 900 })
    expect(
      getContentBox({ ...layout, margins: { top: 600, right: 500, bottom: 600, left: 500 } })
    ).toEqual({
      width: 1,
      height: 1,
    })
  })

  it('inlines computed styles on every element of the copy', () => {
    const source = document.createElement('div')
    source.innerHTML = '<p style="color: red">a<span>b</span></p>'
    document.body.appendChild(source)
    const target = source.cloneNode(true) as HTMLElement
    inlineComputedStyleTree(source, target)
    expect(target.getAttribute('style')).toContain('display:block;')
    expect(target.querySelector('p')?.getAttribute('style')).toContain('color:rgb(255, 0, 0);')
    expect(target.querySelector('span')?.getAttribute('style')).toContain('visibility:visible;')
  })

  it('captures the element as XHTML at the printable width and cleans up', async () => {
    document.body.innerHTML = `
      <div id="doc"><h1>Title</h1><br><input id="i" value="a"><input type="password" value="pw">
        <img onload="track()" loading="lazy"><script>evil()</script></div>`
    ;(document.getElementById('i') as HTMLInputElement).value = 'typed'
    const before = document.body.children.length

    const result = await snapshotElement(document.getElementById('doc') as HTMLElement, layout)

    expect(result.width).toBe(700)
    expect(result.height).toBeGreaterThanOrEqual(1)
    expect(result.markup).toContain('xmlns="http://www.w3.org/1999/xhtml"')
    expect(result.markup).toMatch(/<br\b[^>]*\/>/)
    expect(result.markup).toContain('value="typed"')
    expect(result.markup).not.toContain('pw')
    expect(result.markup).not.toContain('onload')
    expect(result.markup).not.toContain('evil()')
    expect(result.markup).not.toContain('loading=')
    expect(result.markup).toContain('position: static')
    expect(document.body.children.length).toBe(before)
  })

  it('splits tall content into pages and draws each inside the margins', async () => {
    document.body.innerHTML = '<div id="doc">tall</div>'
    const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollHeight')
    Object.defineProperty(Element.prototype, 'scrollHeight', {
      configurable: true,
      get: () => 2000,
    })
    const ctx = HTMLCanvasElement.prototype.getContext('2d') as unknown as {
      drawImage: ReturnType<typeof vi.fn>
    }
    ctx.drawImage.mockClear()
    const onPage = vi.fn()
    try {
      const pages = await renderElementPages(
        document.getElementById('doc') as HTMLElement,
        layout,
        onPage
      )
      expect(pages).toHaveLength(3)
      expect(pages[0]?.width).toBe(1600)
      expect(pages[0]?.height).toBe(2000)
      expect(onPage.mock.calls).toEqual([
        [0, 3],
        [1, 3],
        [2, 3],
      ])
      // Each page shows its own slice of the content
      const viewBoxes = loadedURLs.map((url) =>
        /viewBox%3D%220%20(\d+)%20700%20(\d+)%22/.exec(url)?.slice(1)
      )
      expect(viewBoxes).toEqual([
        ['0', '900'],
        ['900', '900'],
        ['1800', '200'],
      ])
      expect(ctx.drawImage).toHaveBeenNthCalledWith(1, expect.anything(), 120, 100, 1400, 1800)
      expect(ctx.drawImage).toHaveBeenNthCalledWith(3, expect.anything(), 120, 100, 1400, 400)
    } finally {
      if (descriptor) Object.defineProperty(Element.prototype, 'scrollHeight', descriptor)
    }
  })

  it('fails with a PrintError when the browser cannot render the snapshot', async () => {
    imageBehavior = 'error'
    document.body.innerHTML = '<div id="doc">x</div>'
    await expect(
      renderElementPages(document.getElementById('doc') as HTMLElement, layout)
    ).rejects.toMatchObject({
      code: 'PDF_EXPORT_FAILED',
    })
  })

  it('times out instead of hanging when the snapshot never loads', async () => {
    imageBehavior = 'never'
    await expect(loadSVGImage('data:image/svg+xml,', 10)).rejects.toThrow('Timed out')
  })

  it('embeds loaded images as data URLs and skips unreadable ones', () => {
    const source = document.createElement('div')
    source.innerHTML = '<img src="/a.png"><img src="/b.png"><img src="data:image/png;base64,AA">'
    const imgs = Array.from(source.querySelectorAll('img'))
    for (const img of imgs) {
      Object.defineProperty(img, 'complete', { value: true })
      Object.defineProperty(img, 'naturalWidth', { value: 4 })
      Object.defineProperty(img, 'naturalHeight', { value: 4 })
    }
    const target = source.cloneNode(true) as HTMLElement
    const toDataURL = vi
      .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
      .mockImplementationOnce(() => 'data:image/png;base64,EMBEDDED')
      .mockImplementationOnce(() => {
        throw new Error('tainted')
      })
    try {
      embedImages(source, target)
    } finally {
      toDataURL.mockRestore()
    }
    const srcs = Array.from(target.querySelectorAll('img')).map((img) => img.getAttribute('src'))
    expect(srcs).toEqual(['data:image/png;base64,EMBEDDED', '/b.png', 'data:image/png;base64,AA'])
  })
})
