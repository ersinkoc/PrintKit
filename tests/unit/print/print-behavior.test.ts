import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createPrinter } from '../../../src/core/printer'
import { printContent } from '../../../src/print/element'
import { printURL } from '../../../src/print/url'
import { printJSON } from '../../../src/print/json'
import { createPrintableIframe, printIframe } from '../../../src/utils/iframe'
import { resolveElement, waitForImages } from '../../../src/utils/dom'
import { PrintError } from '../../../src/errors'
import { takePrintedHTML } from '../../helpers'

function parse(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html')
}

describe('printing behavior', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  describe('form state', () => {
    it('prints what the user typed, checked and selected', async () => {
      document.body.innerHTML = `
        <form id="f">
          <input id="name" value="initial">
          <input id="agree" type="checkbox">
          <input id="off" type="checkbox" checked>
          <input id="r2" type="radio" name="r">
          <textarea id="notes">old</textarea>
          <select id="pick"><option value="a" selected>A</option><option value="b">B</option></select>
          <input id="secret" type="password" value="preset">
        </form>`
      ;(document.getElementById('name') as HTMLInputElement).value = 'typed by user'
      ;(document.getElementById('agree') as HTMLInputElement).checked = true
      ;(document.getElementById('off') as HTMLInputElement).checked = false
      ;(document.getElementById('r2') as HTMLInputElement).checked = true
      ;(document.getElementById('notes') as HTMLTextAreaElement).value = 'new <text>'
      ;(document.getElementById('pick') as HTMLSelectElement).value = 'b'
      ;(document.getElementById('secret') as HTMLInputElement).value = 'hunter2'

      await createPrinter().print('#f', { removeAfterPrint: false })
      const doc = parse(takePrintedHTML())

      expect((doc.getElementById('name') as HTMLInputElement).value).toBe('typed by user')
      expect((doc.getElementById('agree') as HTMLInputElement).checked).toBe(true)
      expect((doc.getElementById('off') as HTMLInputElement).checked).toBe(false)
      expect((doc.getElementById('r2') as HTMLInputElement).checked).toBe(true)
      expect((doc.getElementById('notes') as HTMLTextAreaElement).value).toBe('new <text>')
      expect((doc.getElementById('pick') as HTMLSelectElement).value).toBe('b')
      // Passwords never reach the print document
      expect((doc.getElementById('secret') as HTMLInputElement).value).toBe('')
      expect(doc.body.innerHTML).not.toContain('hunter2')
      expect(doc.body.innerHTML).not.toContain('preset')
    })

    it('handles a form control passed as the print target itself', async () => {
      document.body.innerHTML = '<input id="solo" value="a">'
      ;(document.getElementById('solo') as HTMLInputElement).value = 'b'
      await createPrinter().print('#solo', { removeAfterPrint: false })
      expect((parse(takePrintedHTML()).getElementById('solo') as HTMLInputElement).value).toBe('b')
    })
  })

  describe('canvas and images', () => {
    it('prints canvas content as an image', async () => {
      document.body.innerHTML =
        '<div id="chart"><canvas id="c" class="chart" width="50" height="40"></canvas></div>'
      const canvas = document.getElementById('c') as HTMLCanvasElement
      canvas.toDataURL = vi.fn().mockReturnValue('data:image/png;base64,AAAA')

      await createPrinter().print('#chart', { removeAfterPrint: false })
      const doc = parse(takePrintedHTML())

      expect(doc.querySelector('canvas')).toBeNull()
      const img = doc.querySelector('img')
      expect(img?.getAttribute('src')).toBe('data:image/png;base64,AAAA')
      expect(img?.getAttribute('class')).toBe('chart')
      expect(img?.getAttribute('width')).toBe('50')
    })

    it('leaves a canvas that cannot be read in place', async () => {
      document.body.innerHTML = '<div id="chart"><canvas width="5" height="5"></canvas></div>'
      ;(document.querySelector('canvas') as HTMLCanvasElement).toDataURL = () => {
        throw new Error('tainted')
      }
      await createPrinter().print('#chart', { removeAfterPrint: false })
      expect(parse(takePrintedHTML()).querySelector('canvas')).not.toBeNull()
    })

    it('does not wait forever for off-screen lazy images and loads them eagerly', async () => {
      document.body.innerHTML =
        '<div id="lazy"><img loading="lazy" src="/below-the-fold.png"></div>'
      Object.defineProperty(document.querySelector('img'), 'complete', { value: false })

      await createPrinter().print('#lazy', { removeAfterPrint: false })
      const img = parse(takePrintedHTML()).querySelector('img')
      expect(img?.hasAttribute('loading')).toBe(false)
    })

    it('stops waiting for images after the timeout', async () => {
      vi.useFakeTimers()
      try {
        const div = document.createElement('div')
        const img = document.createElement('img')
        Object.defineProperty(img, 'complete', { value: false })
        div.appendChild(img)
        let done = false
        const promise = waitForImages(div, 1000).then(() => {
          done = true
        })
        await vi.advanceTimersByTimeAsync(999)
        expect(done).toBe(false)
        await vi.advanceTimersByTimeAsync(1)
        await promise
        expect(done).toBe(true)
      } finally {
        vi.useRealTimers()
      }
    })

    it('keeps the page own onload handlers on images', async () => {
      const div = document.createElement('div')
      const img = document.createElement('img')
      Object.defineProperty(img, 'complete', { value: false })
      const pageHandler = vi.fn()
      img.onload = pageHandler
      div.appendChild(img)

      const promise = waitForImages(div)
      img.dispatchEvent(new Event('load'))
      await promise

      expect(img.onload).toBe(pageHandler)
      expect(pageHandler).toHaveBeenCalledTimes(1)
    })
  })

  describe('iframe lifecycle', () => {
    it('removes the iframe when the document cannot be written', async () => {
      const createElement = document.createElement
      const spy = vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
        const el = createElement.call<Document, [string], HTMLElement>(document, tag)
        if (tag === 'iframe') {
          Object.defineProperty(el, 'contentDocument', { value: null })
          Object.defineProperty(el, 'contentWindow', { value: null })
        }
        return el
      })
      try {
        await expect(createPrintableIframe('<p>x</p>')).rejects.toThrow(
          'Cannot access iframe document'
        )
      } finally {
        spy.mockRestore()
      }
      expect(document.querySelectorAll('iframe').length).toBe(0)
    })

    it('removes the iframe when loading times out', async () => {
      const createElement = document.createElement
      const spy = vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
        const el = createElement.call<Document, [string], HTMLElement>(document, tag)
        if (tag === 'iframe') {
          // Never fires load
          Object.defineProperty(el, 'onload', { set: () => undefined, get: () => null })
          Object.defineProperty(el, 'contentDocument', {
            value: { open: vi.fn(), write: vi.fn(), close: vi.fn() },
          })
        }
        return el
      })
      try {
        await expect(createPrintableIframe('<p>x</p>', 20)).rejects.toThrow('Load timeout')
      } finally {
        spy.mockRestore()
      }
      expect(document.querySelectorAll('iframe').length).toBe(0)
    })

    it('clears the fallback timer when afterprint fires', async () => {
      const clearSpy = vi.spyOn(globalThis, 'clearTimeout')
      let afterPrint: (() => void) | undefined
      const iframe = {
        contentWindow: {
          focus: vi.fn(),
          print: vi.fn(() => afterPrint?.()),
          addEventListener: vi.fn((_event: string, handler: () => void) => {
            afterPrint = handler
          }),
          removeEventListener: vi.fn(),
        },
      } as unknown as HTMLIFrameElement
      await printIframe(iframe)
      expect(clearSpy).toHaveBeenCalled()
      clearSpy.mockRestore()
    })
  })

  describe('error reporting', () => {
    it('reports an onBeforePrint failure through onError and rethrows the original error', async () => {
      const veto = new Error('veto')
      const onError = vi.fn()
      await expect(
        printContent('<p>x</p>', {
          onBeforePrint: () => {
            throw veto
          },
          onError,
        })
      ).rejects.toBe(veto)
      expect(onError).toHaveBeenCalledTimes(1)
      expect(onError.mock.calls[0]?.[0]).toBeInstanceOf(PrintError)
      expect(document.querySelectorAll('iframe').length).toBe(0)
    })

    describe('printURL', () => {
      const originalFetch = globalThis.fetch
      afterEach(() => {
        globalThis.fetch = originalFetch
      })

      it('calls onError once when printing the fetched page fails', async () => {
        globalThis.fetch = vi.fn().mockResolvedValue({
          ok: true,
          text: () => Promise.resolve('<!DOCTYPE html><html><body><p>x</p></body></html>'),
        })
        // The browser's print() throws inside the print frame
        const createElement = document.createElement
        const spy = vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
          const el = createElement.call(document, tag) as HTMLIFrameElement
          if (tag === 'iframe') {
            ;(el.contentWindow as unknown as { print: () => void }).print = () => {
              throw new Error('printer exploded')
            }
          }
          return el
        })
        const onError = vi.fn()
        try {
          await expect(printURL('/report.html', { onError })).rejects.toThrow('printer exploded')
        } finally {
          spy.mockRestore()
        }
        expect(onError).toHaveBeenCalledTimes(1)
      })

      it('keeps the stylesheets of a fetched document, resolved against its URL', async () => {
        globalThis.fetch = vi.fn().mockResolvedValue({
          ok: true,
          text: () =>
            Promise.resolve(
              '<!DOCTYPE html><html><head><title>R</title><link rel="stylesheet" href="report.css">' +
                '<link rel="icon" href="/favicon.ico"><style>h1{color:red}</style></head>' +
                '<body><h1>Report</h1><script>evil()</script></body></html>'
            ),
        })

        await printURL('/reports/q1.html', { removeAfterPrint: false, copyStyles: false })
        const html = takePrintedHTML()
        const doc = parse(html)

        const links = Array.from(doc.querySelectorAll('link[rel="stylesheet"]')).map((l) =>
          l.getAttribute('href')
        )
        expect(links).toEqual([`${window.location.origin}/reports/report.css`])
        expect(html).not.toContain('favicon')
        expect(
          Array.from(doc.querySelectorAll('style')).some((s) =>
            s.textContent?.includes('h1{color:red}')
          )
        ).toBe(true)
        expect(
          Array.from(doc.querySelectorAll('style')).some((s) => s.textContent?.includes('<link'))
        ).toBe(false)
        expect(doc.querySelector('script')).toBeNull()
        expect(doc.querySelector('main h1')?.textContent).toBe('Report')
      })
    })
  })

  describe('input validation', () => {
    it('rejects values that JSON cannot represent with a PrintError', async () => {
      await expect(printJSON(() => 1)).rejects.toMatchObject({
        name: 'PrintError',
        code: 'UNKNOWN',
      })
      await expect(printJSON(Symbol('s'))).rejects.toBeInstanceOf(PrintError)
    })

    it('treats non-elements (e.g. a component ref object) as not found', async () => {
      const printableRef = { print: () => Promise.resolve(), getElement: () => null }
      expect(resolveElement(printableRef as unknown as HTMLElement)).toBeNull()
      expect(resolveElement(null as unknown as HTMLElement)).toBeNull()
      await expect(
        createPrinter().print(printableRef as unknown as HTMLElement)
      ).rejects.toMatchObject({
        code: 'ELEMENT_NOT_FOUND',
      })
    })
  })
})
