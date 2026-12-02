import { describe, it, expect, vi, beforeEach, afterEach, type MockInstance } from 'vitest'

// jsdom cannot rasterize HTML, so page rendering is replaced by fake page
// canvases. The PDF assembly around it is real.
const renderDocumentPages = vi.hoisted(() => vi.fn())
vi.mock('../../../src/utils/snapshot', () => ({ renderDocumentPages }))

import { createPDFExporter, createPDFDocument, encodePDFText } from '../../../src/core/pdf-exporter'
import { PrintError } from '../../../src/errors'
import type { Orientation, PageSize } from '../../../src/types'

const FAKE_JPEG = '\xff\xd8\xff\xe0fake-jpeg-data\xff\xd9'

function fakePage(width = 20, height = 30, dataURL = `data:image/jpeg;base64,${btoa(FAKE_JPEG)}`) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.toDataURL = vi.fn().mockReturnValue(dataURL)
  return canvas
}

/** Reads a blob as a binary string (jsdom's Blob has no arrayBuffer()) */
function blobText(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error ?? new Error('FileReader failed'))
    reader.readAsBinaryString(blob)
  })
}

/** Checks that every xref entry points at the start of its object */
function expectValidXref(pdf: string): void {
  const startxref = Number(/startxref\n(\d+)/.exec(pdf)?.[1])
  expect(pdf.slice(startxref, startxref + 4)).toBe('xref')
  const entries = [...pdf.slice(startxref).matchAll(/(\d{10}) 00000 n/g)].map((m) => Number(m[1]))
  expect(entries.length).toBeGreaterThan(0)
  entries.forEach((offset, index) => {
    expect(pdf.slice(offset, offset + 12)).toMatch(new RegExp(`^${index + 1} 0 obj`))
  })
}

describe('PDFExporter', () => {
  let container: HTMLDivElement

  beforeEach(() => {
    renderDocumentPages.mockReset()
    renderDocumentPages.mockImplementation(async () => [fakePage()])
    container = document.createElement('div')
    container.id = 'test-content'
    container.innerHTML = '<p>Test content for PDF</p>'
    document.body.appendChild(container)
  })

  afterEach(() => {
    container.remove()
  })

  describe('toBlob', () => {
    it('rejects for a missing element', async () => {
      await expect(createPDFExporter().toBlob('#non-existent')).rejects.toThrow(PrintError)
    })

    it('renders the element and returns a PDF blob', async () => {
      const blob = await createPDFExporter().toBlob(container)
      expect(blob.type).toBe('application/pdf')

      const pdf = await blobText(blob)
      expect(pdf.startsWith('%PDF-1.4')).toBe(true)
      expect(pdf).toContain(FAKE_JPEG)
      expect(pdf.trimEnd().endsWith('%%EOF')).toBe(true)
      expectValidXref(pdf)
      expect(renderDocumentPages).toHaveBeenCalledWith(
        [container],
        expect.objectContaining({ pageWidth: 794, pageHeight: 1123, scale: 2 }),
        expect.any(Object),
        expect.any(Function)
      )
    })

    it('resolves selectors and exports every element of an array', async () => {
      const second = document.createElement('div')
      document.body.appendChild(second)
      await createPDFExporter().toBlob('#test-content')
      await createPDFExporter().toBlob([container, second])
      expect(renderDocumentPages.mock.calls.map((c) => c[0])).toEqual([
        [container],
        [container, second],
      ])
      second.remove()
    })

    it('passes the styles, header, footer and title to the renderer', async () => {
      const footer = () => 'f'
      await createPDFExporter().toBlob(container, {
        styles: ['p { color: red }', 'h1 { color: blue }'],
        header: 'Page {page} of {pages}',
        footer,
        title: 'Report',
      })
      expect(renderDocumentPages).toHaveBeenCalledWith(
        [container],
        expect.objectContaining({ styles: 'p { color: red }\nh1 { color: blue }' }),
        { header: 'Page {page} of {pages}', footer, title: 'Report' },
        expect.any(Function)
      )
      await createPDFExporter().toBlob(container, {
        styles: 'p{}',
        metadata: { title: 'Meta title' },
      })
      expect(renderDocumentPages).toHaveBeenLastCalledWith(
        [container],
        expect.objectContaining({ styles: 'p{}' }),
        expect.objectContaining({ title: 'Meta title' }),
        expect.any(Function)
      )
    })

    it('passes page size, orientation, margins and scale to the renderer', async () => {
      await createPDFExporter().toBlob(container, {
        pageSize: 'Letter',
        orientation: 'landscape',
        margin: { top: '1in', right: 0, bottom: '1in', left: 0 },
        scale: 1,
      })
      expect(renderDocumentPages).toHaveBeenCalledWith(
        [container],
        {
          pageWidth: 1056,
          pageHeight: 816,
          margins: { top: 96, right: 0, bottom: 96, left: 0 },
          scale: 1,
          styles: undefined,
        },
        expect.any(Object),
        expect.any(Function)
      )
    })

    it('writes one PDF page per rendered page', async () => {
      renderDocumentPages.mockImplementation(async () => [fakePage(), fakePage(), fakePage()])
      const pdf = await blobText(await createPDFExporter().toBlob(container))
      expect(pdf).toContain('/Count 3')
      expect(pdf.match(/\/Type \/Page\b/g)).toHaveLength(3)
      expect(pdf.match(/\/Subtype \/Image/g)).toHaveLength(3)
      expectValidXref(pdf)
    })

    it('uses the canvas size as the image size', async () => {
      renderDocumentPages.mockImplementation(async () => [fakePage(321, 654)])
      const pdf = await blobText(await createPDFExporter().toBlob(container))
      expect(pdf).toContain('/Width 321 /Height 654')
    })

    it('passes the JPEG quality to the canvas', async () => {
      const page = fakePage()
      renderDocumentPages.mockImplementation(async () => [page])
      await createPDFExporter().toBlob(container, { quality: 0.5 })
      expect(page.toDataURL).toHaveBeenCalledWith('image/jpeg', 0.5)
    })

    it('reports progress from 0 to 100', async () => {
      renderDocumentPages.mockImplementation(
        async (_el, _layout, _options, onPage: (i: number, n: number) => void) => {
          onPage(0, 2)
          onPage(1, 2)
          return [fakePage(), fakePage()]
        }
      )
      const progress: number[] = []
      await createPDFExporter().toBlob(container, { onProgress: (p) => progress.push(p) })
      expect(progress[0]).toBe(0)
      expect(progress[progress.length - 1]).toBe(100)
      expect([...progress].sort((a, b) => a - b)).toEqual(progress)
      expect(progress.length).toBe(4)
    })

    it('fails with PDF_EXPORT_FAILED when the canvas cannot be read', async () => {
      const page = fakePage()
      page.toDataURL = vi.fn(() => {
        throw new Error('The canvas has been tainted')
      })
      renderDocumentPages.mockImplementation(async () => [page])
      await expect(createPDFExporter().toBlob(container)).rejects.toMatchObject({
        code: 'PDF_EXPORT_FAILED',
      })
    })

    it('fails when the browser cannot encode JPEG', async () => {
      renderDocumentPages.mockImplementation(async () => [
        fakePage(10, 10, 'data:image/png;base64,'),
      ])
      await expect(createPDFExporter().toBlob(container)).rejects.toMatchObject({
        code: 'PDF_EXPORT_FAILED',
      })
    })

    it('fails when PDF export is not supported', async () => {
      const getContext = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue(null)
      try {
        await expect(createPDFExporter().toBlob(container)).rejects.toThrow('not supported')
      } finally {
        HTMLCanvasElement.prototype.getContext = getContext
      }
    })
  })

  describe('metadata', () => {
    it('writes ASCII metadata as escaped literal strings', async () => {
      const pdf = await blobText(
        await createPDFExporter().toBlob(container, {
          metadata: {
            title: 'Report (draft) \\ v2',
            author: 'Jane',
            subject: 'Sales',
            keywords: ['a', 'b'],
            creationDate: new Date(2024, 0, 2, 3, 4, 5),
          },
        })
      )
      expect(pdf).toContain('/Title (Report \\(draft\\) \\\\ v2)')
      expect(pdf).toContain('/Author (Jane)')
      expect(pdf).toContain('/Subject (Sales)')
      expect(pdf).toContain('/Keywords (a, b)')
      expect(pdf).toContain('/CreationDate (D:20240102030405)')
      expect(pdf).toContain('/Creator (PrintKit)')
      expectValidXref(pdf)
    })

    it('honours metadata.creator', async () => {
      const pdf = await blobText(
        await createPDFExporter().toBlob(container, { metadata: { creator: 'My App' } })
      )
      expect(pdf).toContain('/Creator (My App)')
    })

    it('keeps non-ASCII metadata intact as UTF-16BE', async () => {
      const pdf = await blobText(
        await createPDFExporter().toBlob(container, { metadata: { title: 'Fatura 日本' } })
      )
      expect(pdf).toContain(`/Title ${encodePDFText('Fatura 日本')}`)
      expect(encodePDFText('Fatura 日本')).toBe('<FEFF004600610074007500720061002065E5672C>')
      expectValidXref(pdf)
    })

    it('encodes line breaks as hex rather than raw bytes', () => {
      expect(encodePDFText('a\nb')).toBe('<FEFF0061000A0062>')
    })
  })

  describe('createPDFDocument', () => {
    it('builds a valid document with the given page size in points', () => {
      const bytes = createPDFDocument(
        [{ jpeg: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), width: 2, height: 3 }],
        595.5,
        842.25
      )
      let pdf = ''
      for (const byte of bytes) pdf += String.fromCharCode(byte)
      expect(pdf).toContain('/MediaBox [0 0 595.5 842.25]')
      expect(pdf).toContain('/Length 4 >>')
      expectValidXref(pdf)
    })
  })

  describe('toBase64 / toDataURL', () => {
    it('returns the PDF as base64', async () => {
      const base64 = await createPDFExporter().toBase64(container)
      expect(atob(base64).startsWith('%PDF-1.4')).toBe(true)
    })

    it('returns the PDF as a data URL', async () => {
      const dataURL = await createPDFExporter().toDataURL(container, { pageSize: 'Legal' })
      expect(dataURL.startsWith('data:application/pdf;base64,')).toBe(true)
    })
  })

  describe('download', () => {
    let clicks: Array<{ href: string; download: string }>
    let click: typeof HTMLAnchorElement.prototype.click

    beforeEach(() => {
      clicks = []
      click = HTMLAnchorElement.prototype.click
      HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) {
        clicks.push({ href: this.href, download: this.download })
      }
    })

    afterEach(() => {
      HTMLAnchorElement.prototype.click = click
    })

    it('downloads a PDF file and removes the link', async () => {
      // The environment may provide a real URL.revokeObjectURL (not the setup mock).
      const revoke = vi.spyOn(URL, 'revokeObjectURL')
      try {
        await createPDFExporter().download(container, 'test.pdf')
        expect(clicks).toEqual([{ href: expect.any(String), download: 'test.pdf' }])
        expect(document.querySelectorAll('a').length).toBe(0)
        // Revoked after the click has been handled, not synchronously
        expect(revoke).not.toHaveBeenCalled()
        await new Promise((resolve) => setTimeout(resolve, 0))
        expect(revoke).toHaveBeenCalledWith(clicks[0]?.href)
      } finally {
        revoke.mockRestore()
      }
    })

    it('adds the .pdf extension when missing', async () => {
      await createPDFExporter().download(container, 'report')
      expect(clicks[0]?.download).toBe('report.pdf')
    })

    it('downloads HTML strings and removes the temporary container', async () => {
      const before = document.body.children.length
      await createPDFExporter().downloadHTML('<h1>Title</h1><p>Content</p>', 'doc.pdf')
      expect(clicks[0]?.download).toBe('doc.pdf')
      expect(document.body.children.length).toBe(before)
      const rendered = (renderDocumentPages.mock.calls[0]?.[0] as HTMLElement[])[0] as HTMLElement
      expect(rendered.innerHTML).toBe('<h1>Title</h1><p>Content</p>')
    })

    it('sanitizes HTML before inserting it into the page', async () => {
      await createPDFExporter().downloadHTML(
        '<p>ok</p><img src="data:," onerror="window.__pwned = 1"><script>window.__pwned = 2</script>',
        'doc.pdf'
      )
      const rendered = (renderDocumentPages.mock.calls[0]?.[0] as HTMLElement[])[0] as HTMLElement
      expect(rendered.innerHTML).toBe('<p>ok</p><img>')
    })

    it('removes the temporary container when export fails', async () => {
      renderDocumentPages.mockRejectedValue(new Error('boom'))
      const before = document.body.children.length
      await expect(createPDFExporter().downloadHTML('<p>x</p>', 'doc.pdf')).rejects.toThrow('boom')
      expect(document.body.children.length).toBe(before)
    })
  })

  describe('option validation', () => {
    let warn: MockInstance<typeof console.warn>

    beforeEach(() => {
      warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    })

    afterEach(() => {
      warn.mockRestore()
    })

    const renderedLayout = () =>
      (renderDocumentPages.mock.calls[0] as [unknown, { scale: number; pageWidth: number }])[1]

    it('falls back to the default scale for an invalid one', async () => {
      for (const scale of [0, -1, Number.NaN, Infinity]) {
        renderDocumentPages.mockClear()
        await createPDFExporter().toBlob(container, { scale })
        expect(renderedLayout().scale).toBe(2)
      }
      expect(warn).toHaveBeenCalledWith('Invalid scale: 0. Using default.')
      expect(warn).toHaveBeenCalledTimes(4)

      renderDocumentPages.mockClear()
      await createPDFExporter().toBlob(container, { scale: 1.5 })
      expect(renderedLayout().scale).toBe(1.5)
      expect(warn).toHaveBeenCalledTimes(4)
    })

    it('warns about page size, orientation and margin like the Printer', async () => {
      await createPDFExporter().toBlob(container, {
        pageSize: { width: 100 } as unknown as PageSize,
        orientation: 'sideways' as Orientation,
        margin: -5,
      })
      expect(warn.mock.calls.map((call) => call[0])).toEqual([
        'Custom page size must have width and height. Using default.',
        'Invalid orientation: sideways. Using default.',
        'Margin cannot be negative.',
      ])
      expect(renderedLayout().pageWidth).toBe(794)
    })
  })
})
