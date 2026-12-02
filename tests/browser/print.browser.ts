/**
 * Real-browser print checks (Chromium): the hidden print frame, its document
 * loading (images included) before print() is called, its removal, and the
 * `@page` rules laid out by Chromium's print engine.
 * Run with `npm run test:browser`.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { createPrinter } from '../../src/index'
import type { PrintOptions } from '../../src/index'
import { capturePrints, commands } from './helpers'

let capture: ReturnType<typeof capturePrints>

beforeEach(() => {
  capture = capturePrints()
})

afterEach(async () => {
  capture.restore()
  document.body.replaceChildren()
  await fetch('/__test/release')
})

const printer = (options: PrintOptions = {}) => createPrinter({ copyStyles: false, ...options })

describe('the print frame', () => {
  test('is hidden, printed once from its own window, then removed', async () => {
    const order: string[] = []
    await printer({
      onBeforePrint: () => {
        order.push(`before (frames: ${capture.liveFrames().length})`)
      },
      onAfterPrint: () => {
        order.push(`after (frames: ${capture.liveFrames().length})`)
      },
    }).printHTML('<h1>Invoice 42</h1>')
    expect(order).toEqual(['before (frames: 0)', 'after (frames: 1)'])
    expect(capture.prints).toHaveLength(1)
    expect(capture.topPrints).toBe(0)
    const [print] = capture.prints
    expect(print!.connected).toBe(true)
    expect(print!.html).toContain('<h1>Invoice 42</h1>')
    expect(print!.frameStyle).toEqual(['0px', '0px', 'hidden', 'fixed'])
    expect(print!.iframe.getAttribute('aria-hidden')).toBe('true')
    expect(capture.liveFrames()).toEqual([])
  })

  test('prints resolve on afterprint, without waiting for the fallback timer', async () => {
    const started = performance.now()
    await printer().printHTML('<p>fast</p>')
    expect(performance.now() - started).toBeLessThan(900)
  })

  test('removeAfterPrint: false keeps the frame; parallel prints get a frame each', async () => {
    await Promise.all([
      printer({ removeAfterPrint: false }).printHTML('<p>kept</p>'),
      printer().printHTML('<p>removed</p>'),
    ])
    expect(capture.prints).toHaveLength(2)
    const kept = capture.liveFrames()
    expect(kept).toHaveLength(1)
    expect(kept[0]!.contentDocument!.body.textContent).toContain('kept')
  })

  test('the print document runs no script (sanitized markup, CSP)', async () => {
    const ran: string[] = []
    ;(window as { ran?: string[] }).ran = ran
    try {
      await printer().printHTML(
        `<p>text</p><img src="/__test/image.png?missing=1&x" onerror="parent.ran.push('onerror')">` +
          `<script>parent.ran.push('script')</script>`
      )
      const doc = capture.prints[0]!.html
      expect(doc).toContain('Content-Security-Policy')
      expect(doc).not.toContain('<script>parent')
      expect(ran).toEqual([])
    } finally {
      delete (window as { ran?: string[] }).ran
    }
  })
})

describe('images are loaded before print()', () => {
  test('slow and lazy images of a printed element', async () => {
    document.body.innerHTML = `
      <div id="report">
        <img src="/__test/image.png?delay=400&n=1" alt="slow">
        <div style="height: 3000px"></div>
        <img loading="lazy" src="/__test/image.png?delay=200&n=2" alt="lazy, off-screen">
      </div>`
    await printer().print('#report')
    const [print] = capture.prints
    expect(print!.images).toHaveLength(2)
    for (const image of print!.images) expect(image, image.src).toMatchObject({ loaded: true })
    expect(print!.html).not.toContain('loading="lazy"')
  })

  test('printImage waits for the image; a broken image rejects and leaves no frame', async () => {
    await printer().printImage('/__test/image.png?delay=300&n=3')
    expect(capture.prints[0]!.images).toEqual([
      { src: '/__test/image.png?delay=300&amp;n=3'.replace('&amp;', '&'), loaded: true },
    ])

    const errors: string[] = []
    await expect(
      printer({ onError: (error) => errors.push(error.code) }).printImage('/__test/missing.png')
    ).rejects.toThrow()
    expect(errors).toHaveLength(1)
    expect(capture.prints).toHaveLength(1)
    expect(capture.liveFrames()).toEqual([])
  })

  test('an image that never finishes loading does not keep the page from printing', async () => {
    // The stalled request holds back the frame's load event; after a 10 s wait
    // the document is printed without it (it used to fail after 30 s instead).
    const started = performance.now()
    await printer().printHTML('<p>Report</p><img src="/__test/image.png?hang=1" alt="stalled">')
    expect(performance.now() - started).toBeLessThan(15000)
    expect(capture.prints).toHaveLength(1)
    expect(capture.prints[0]!.images).toEqual([{ src: '/__test/image.png?hang=1', loaded: false }])
  }, 45000)
})

describe('@page rules', () => {
  const html = async (options: PrintOptions, content = '<p>page</p>') => {
    await printer(options).printHTML(content)
    const print = capture.prints.at(-1)!
    return print
  }

  const cases: [PrintOptions, { width: number; height: number }, string][] = [
    [{ pageSize: 'A4' }, { width: 595, height: 842 }, 'size: 210mm 297mm'],
    [
      { pageSize: 'Letter', orientation: 'landscape' },
      { width: 792, height: 612 },
      'size: 11in 8.5in',
    ],
    [
      { pageSize: { width: '100mm', height: '150mm' } },
      { width: 283, height: 425 },
      'size: 100mm 150mm',
    ],
  ]

  test.each(cases)(
    '%j is parsed by the browser and sizes the printed page',
    async (options, points, rule) => {
      const print = await html(options)
      expect(print.pageRules.join('\n')).toContain(rule)
      const pages = await commands.printToPDF(print.html)
      expect(pages).toEqual([points])
    }
  )

  test('page margins and breaks are applied by the print engine', async () => {
    const print = await html(
      { pageSize: 'A5', margin: '20mm', pageBreakBefore: '.chapter' },
      '<p>intro</p><section class="chapter">one</section><section class="chapter">two</section>'
    )
    expect(print.pageRules.join('\n')).toMatch(/margin: 20mm/)
    const pages = await commands.printToPDF(print.html)
    // A5 = 148mm x 210mm; one page for the intro and one per chapter.
    expect(pages).toEqual([
      { width: 420, height: 595 },
      { width: 420, height: 595 },
      { width: 420, height: 595 },
    ])
  })
})
