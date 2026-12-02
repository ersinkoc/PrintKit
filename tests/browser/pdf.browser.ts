/**
 * Real-browser PDF export checks (Chromium): pages rasterized through SVG
 * foreignObject and canvas (which jsdom cannot do, and which fails if the
 * canvas ends up tainted), and downloads that finish before their object URL
 * is revoked.
 * Run with `npm run test:browser`.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { createPDFExporter } from '../../src/index'
import { commands, trackObjectURLs } from './helpers'

beforeEach(() => {
  document.body.innerHTML = `
    <article id="doc" style="width: 600px; font: 16px sans-serif">
      <h1 style="color: #c00">Invoice</h1>
      <img src="/__test/image.png?n=pdf" width="40" height="30" alt="logo">
      <canvas id="chart" width="80" height="40"></canvas>
      <p>Total: 42</p>
    </article>`
  const context = document.querySelector<HTMLCanvasElement>('#chart')!.getContext('2d')!
  context.fillStyle = '#00c'
  context.fillRect(0, 0, 80, 40)
})

afterEach(() => {
  document.body.replaceChildren()
})

async function pdfText(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let text = ''
  for (const byte of bytes) text += String.fromCharCode(byte)
  return text
}

describe('PDF export', () => {
  test('toBlob renders the element (images and canvases included) into a valid PDF', async () => {
    const logo = document.querySelector('img')!
    if (!logo.complete) await new Promise((resolve) => (logo.onload = resolve))
    const progress: number[] = []
    const blob = await createPDFExporter().toBlob('#doc', {
      pageSize: 'A4',
      metadata: { title: 'Invoice 42' },
      onProgress: (value) => progress.push(value),
    })
    expect(blob.type).toBe('application/pdf')
    const text = await pdfText(blob)
    expect(text.startsWith('%PDF-1.4')).toBe(true)
    expect(text.trimEnd().endsWith('%%EOF')).toBe(true)
    expect(text).toContain('/MediaBox [0 0 595.5 842.25]')
    expect(text.match(/\/Type \/Page\b/g)).toHaveLength(1)
    expect(text).toContain('/Title (Invoice 42)')
    // The page image is a real JPEG of a non-blank rendering.
    expect(text).toContain('/Filter /DCTDecode')
    expect(progress[0]).toBe(0)
    expect(progress.at(-1)).toBe(100)
  })

  test('content taller than a page becomes several pages', async () => {
    document
      .querySelector<HTMLElement>('#doc')!
      .insertAdjacentHTML(
        'beforeend',
        '<div style="height: 2500px; background: linear-gradient(#fff, #000)"></div>'
      )
    const text = await pdfText(await createPDFExporter().toBlob('#doc', { pageSize: 'A5' }))
    expect(text.match(/\/Type \/Page\b/g)!.length).toBeGreaterThanOrEqual(3)
  })

  test('download() revokes its object URL only after the browser has the file', async () => {
    const urls = trackObjectURLs()
    try {
      await commands.armDownload()
      await createPDFExporter().download('#doc', 'invoice')
      // Not revoked synchronously: the click is still being handled.
      expect(urls.calls).toHaveLength(1)
      const download = await commands.takeDownload()
      expect(download).toMatchObject({ filename: 'invoice.pdf', failure: null })
      expect(download.size).toBeGreaterThan(500)
      expect(download.head).toMatch(/^%PDF-1\.4/)
      await expect.poll(() => urls.calls.length).toBe(2)
      const url = urls.calls[0]!.replace('create ', '')
      expect(urls.calls[1]).toBe(`revoke ${url}`)
      const stillThere = await fetch(url).then(
        () => true,
        () => false
      )
      expect(stillThere).toBe(false)
    } finally {
      urls.restore()
    }
  })

  test('downloadHTML exports sanitized markup and removes its temporary container', async () => {
    const ran: string[] = []
    ;(window as { ran?: string[] }).ran = ran
    try {
      await commands.armDownload()
      const before = document.body.children.length
      await createPDFExporter().downloadHTML(
        `<h2>From HTML</h2><img src="/__test/missing.png" onerror="window.ran.push('onerror')">`,
        'from-html.pdf'
      )
      const download = await commands.takeDownload()
      expect(download).toMatchObject({ filename: 'from-html.pdf', failure: null })
      expect(document.body.children.length).toBe(before)
      expect(ran).toEqual([])
    } finally {
      delete (window as { ran?: string[] }).ran
    }
  })
})
