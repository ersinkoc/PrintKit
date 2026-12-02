import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPrinter } from '../../../src/core/printer'
import { sanitizeHTML } from '../../../src/utils/dom'
import { findActiveContent, takePrintedHTML } from '../../helpers'
import type * as CanvasModule from '../../../src/utils/canvas'

const PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

vi.mock('../../../src/utils/canvas', async (importOriginal) => {
  const actual = await importOriginal<typeof CanvasModule>()
  // jsdom never loads images; printImage pre-loads its source first
  return { ...actual, loadImage: vi.fn(async () => document.createElement('img')) }
})

describe('print document injection', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="content"><h1>Report</h1></div>'
  })

  it('escapes the title inside <title>', async () => {
    await createPrinter().print('#content', {
      removeAfterPrint: false,
      title: '</title><script>parent.__xss = 1</script>',
    })
    const html = takePrintedHTML()
    expect(findActiveContent(html)).toEqual([])
    expect(new DOMParser().parseFromString(html, 'text/html').title).toBe(
      '</title><script>parent.__xss = 1</script>'
    )
  })

  it('escapes the {title} placeholder in header and footer templates', async () => {
    await createPrinter().print('#content', {
      removeAfterPrint: false,
      title: '<img src=x onerror="parent.__xss = 1">',
      header: '<b>Doc:</b> {title}',
      footer: '{title}',
    })
    const html = takePrintedHTML()
    expect(findActiveContent(html)).toEqual([])
    const doc = new DOMParser().parseFromString(html, 'text/html')
    expect(doc.querySelector('.print-header')?.textContent).toContain(
      'Doc: <img src=x onerror="parent.__xss = 1">'
    )
    // The template's own markup still renders
    expect(doc.querySelector('.print-header b')?.textContent).toBe('Doc:')
  })

  it('escapes the image title used as alt text and the image URL', async () => {
    await createPrinter().printImage(`${PNG}#"><script>x()</script>`, {
      removeAfterPrint: false,
      title: '"><script>parent.__xss = 1</script><b x="',
    })
    const html = takePrintedHTML()
    expect(findActiveContent(html)).toEqual([])
    const img = new DOMParser()
      .parseFromString(html, 'text/html')
      .querySelector('.print-image-container img')
    expect(img?.getAttribute('alt')).toBe('"><script>parent.__xss = 1</script><b x="')
  })

  it('rejects javascript: image sources', async () => {
    await expect(createPrinter().printImage('javascript:alert(1)')).rejects.toThrow('image URL')
  })

  it('cannot break out of <style> through custom styles', async () => {
    await createPrinter().print('#content', {
      removeAfterPrint: false,
      styles: 'p{}</style><script>parent.__xss = 1</script><style>',
      styleSheets: ['/a.css"><script>parent.__xss = 2</script>'],
    })
    expect(findActiveContent(takePrintedHTML())).toEqual([])
  })

  it('escapes table style options', async () => {
    await createPrinter().printTable(
      { headers: ['<b>h</b>'], rows: [['<img src=x onerror=alert(1)>']] },
      {
        removeAfterPrint: false,
        cellStyles: 'color:red" onmouseover="alert(1)',
        headerStyles: '" onclick="alert(1)',
        tableStyles: '" onclick="alert(1)',
      }
    )
    expect(findActiveContent(takePrintedHTML())).toEqual([])
  })

  it.each([
    ['unquoted event handler', '<img src=x onerror=alert(1)>'],
    ['handler after slash', '<svg/onload=alert(1)>'],
    ['script with spaced end tag', '<script>alert(1)</script >'],
    ['nested script tag', '<scr<script>x</script>ipt>alert(1)</script>'],
    ['javascript URL with entity', '<a href="jav&#x09;ascript:alert(1)">x</a>'],
    ['iframe srcdoc', '<iframe srcdoc="<script>alert(1)</script>"></iframe>'],
    ['object data', '<object data="javascript:alert(1)"></object>'],
    ['meta refresh', '<meta http-equiv="refresh" content="0;url=javascript:alert(1)">'],
    ['base href', '<base href="javascript:alert(1)//">'],
    ['form action', '<form action="javascript:alert(1)"><button>go</button></form>'],
    [
      'svg animate',
      '<svg><a><animate attributeName="href" values="javascript:alert(1)"/><text>x</text></a></svg>',
    ],
    [
      'noscript mutation',
      '<noscript><p title="</noscript><img src=x onerror=alert(1)>"></noscript>',
    ],
    ['data: html link', '<a href="data:text/html,<script>alert(1)</script>">x</a>'],
  ])('printHTML removes %s', async (_name, payload) => {
    await createPrinter().printHTML(`<p>before</p>${payload}<p>after</p>`, {
      removeAfterPrint: false,
    })
    const html = takePrintedHTML()
    expect(findActiveContent(html)).toEqual([])
    expect(html).not.toMatch(/javascript:alert/i)
    expect(html).toContain('<p>before</p>')
    // The malformed noscript payload swallows the rest of the markup when parsed
    if (!payload.startsWith('<noscript>')) {
      expect(html).toContain('<p>after</p>')
    }
  })

  it('sanitizeHTML keeps text and harmless attributes unchanged', () => {
    const input =
      '<p data-monday="x" title="reason=1">The condition="ok" field; see javascript: the good parts</p>'
    expect(sanitizeHTML(input)).toBe(input)
  })

  it('sanitizeHTML keeps images, links, styles and svg', () => {
    const input =
      '<style>p{color:red}</style><a href="https://example.com/">l</a><img src="/a.png" alt="a">' +
      `<img src="${PNG}"><svg width="10"><rect width="10" height="10"></rect></svg>`
    expect(sanitizeHTML(input)).toBe(input)
  })

  it('does not re-run the page scripts or inline handlers when printing an element', async () => {
    document.body.innerHTML =
      '<div id="widget"><script>window.__ran = (window.__ran || 0) + 1</script>' +
      '<img onload="track()"><button onclick="go()">Go</button></div>'
    await createPrinter().print('#widget', { removeAfterPrint: false })
    const html = takePrintedHTML()
    expect(findActiveContent(html)).toEqual([])
    expect(html).toContain('<button>Go</button>')
  })
})

describe('printing page elements', () => {
  it('keeps embedded frames and media of the page element', async () => {
    document.body.innerHTML =
      '<div id="embed"><iframe src="https://maps.example/embed"></iframe><video src="/v.mp4"></video><a href="/x">x</a></div>'
    await createPrinter().print('#embed', { removeAfterPrint: false })
    const doc = new DOMParser().parseFromString(takePrintedHTML(), 'text/html')
    expect(doc.querySelector('main iframe')?.getAttribute('src')).toBe('https://maps.example/embed')
    expect(doc.querySelector('main video')).not.toBeNull()
  })
})
