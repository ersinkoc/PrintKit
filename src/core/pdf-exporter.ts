import type { PDFExporter, PDFOptions, PrintTarget, PDFMetadata } from '../types'
import { resolveTargetOrThrow, createContainer, appendToBody, removeFromBody } from '../utils/dom'
import { canvasToJPEG } from '../utils/canvas'
import { renderDocumentPages } from '../utils/snapshot'
import { sanitizeHTML } from '../utils/sanitize'
import { isPDFSupported } from '../utils/detect'
import { getPagePixelDimensions } from '../layout/page-size'
import { getMarginsInPixels } from '../layout/margins'
import { createPrintError } from '../errors'
import { resolvePDFScale, validateOptions } from './config'

/**
 * Encodes a text string for a PDF dictionary. ASCII text becomes a literal
 * string; anything else becomes a UTF-16BE hex string so that non-Latin text
 * (e.g. titles in Japanese or Turkish) is preserved instead of truncated.
 */
export function encodePDFText(str: string): string {
  if (/^[\x20-\x7e]*$/.test(str)) {
    return `(${str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')})`
  }
  let hex = 'FEFF'
  for (let i = 0; i < str.length; i++) {
    hex += str.charCodeAt(i).toString(16).padStart(4, '0').toUpperCase()
  }
  return `<${hex}>`
}

/**
 * Formats a date for PDF metadata
 */
function formatPDFDate(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, '0')
  const year = date.getFullYear()
  const month = pad(date.getMonth() + 1)
  const day = pad(date.getDate())
  const hours = pad(date.getHours())
  const minutes = pad(date.getMinutes())
  const seconds = pad(date.getSeconds())
  return `D:${year}${month}${day}${hours}${minutes}${seconds}`
}

/**
 * Creates PDF metadata dictionary
 */
function createMetadataDict(metadata?: PDFMetadata): string {
  const entries: string[] = []

  if (metadata?.title) {
    entries.push(`/Title ${encodePDFText(metadata.title)}`)
  }
  if (metadata?.author) {
    entries.push(`/Author ${encodePDFText(metadata.author)}`)
  }
  if (metadata?.subject) {
    entries.push(`/Subject ${encodePDFText(metadata.subject)}`)
  }
  if (metadata?.keywords && metadata.keywords.length > 0) {
    entries.push(`/Keywords ${encodePDFText(metadata.keywords.join(', '))}`)
  }
  entries.push(`/Creator ${encodePDFText(metadata?.creator ?? 'PrintKit')}`)
  entries.push(`/Producer (PrintKit)`)
  entries.push(`/CreationDate (${formatPDFDate(metadata?.creationDate ?? new Date())})`)

  return entries.join('\n')
}

/**
 * Decodes a `data:image/jpeg;base64,...` URL to bytes
 */
function dataURLToBytes(dataURL: string): Uint8Array {
  const base64 = dataURL.slice(dataURL.indexOf(',') + 1)
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

/**
 * One PDF page: a JPEG image covering the whole page.
 */
export interface PDFPageImage {
  /** JPEG file bytes */
  jpeg: Uint8Array
  /** Image width in pixels */
  width: number
  /** Image height in pixels */
  height: number
}

/**
 * Builds a PDF document with one full-page JPEG image per page.
 * Page dimensions are in PDF points.
 */
export function createPDFDocument(
  pages: PDFPageImage[],
  pageWidth: number,
  pageHeight: number,
  metadata?: PDFMetadata
): Uint8Array {
  const chunks: Uint8Array[] = []
  const offsets: number[] = []
  let length = 0

  const ascii = (text: string): Uint8Array => {
    const bytes = new Uint8Array(text.length)
    for (let i = 0; i < text.length; i++) {
      bytes[i] = text.charCodeAt(i) & 0xff
    }
    return bytes
  }
  const write = (part: string | Uint8Array) => {
    const bytes = typeof part === 'string' ? ascii(part) : part
    chunks.push(bytes)
    length += bytes.length
  }
  const startObject = (id: number) => {
    offsets[id] = length
    write(`${id} 0 obj\n`)
  }

  const width = Number(pageWidth.toFixed(2))
  const height = Number(pageHeight.toFixed(2))
  // Objects: 1 catalog, 2 page tree, 3 info, then (page, content, image) per page
  const pageObjectId = (index: number) => 4 + index * 3
  const objectCount = 3 + pages.length * 3

  write('%PDF-1.4\n%\xff\xff\xff\xff\n')

  startObject(1)
  write('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')

  startObject(2)
  const kids = pages.map((_, index) => `${pageObjectId(index)} 0 R`).join(' ')
  write(`<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>\nendobj\n`)

  startObject(3)
  write(`<< ${createMetadataDict(metadata)} >>\nendobj\n`)

  pages.forEach((page, index) => {
    const pageId = pageObjectId(index)
    const contentId = pageId + 1
    const imageId = pageId + 2

    startObject(pageId)
    write(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] ` +
        `/Contents ${contentId} 0 R /Resources << /XObject << /Im${index} ${imageId} 0 R >> >> >>\nendobj\n`
    )

    const contentStream = `q ${width} 0 0 ${height} 0 0 cm /Im${index} Do Q`
    startObject(contentId)
    write(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`)

    startObject(imageId)
    write(
      `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>\nstream\n`
    )
    write(page.jpeg)
    write('\nendstream\nendobj\n')
  })

  const xrefOffset = length
  let xref = `xref\n0 ${objectCount + 1}\n0000000000 65535 f \n`
  for (let id = 1; id <= objectCount; id++) {
    xref += `${String(offsets[id] ?? 0).padStart(10, '0')} 00000 n \n`
  }
  write(xref)
  write(`trailer\n<< /Size ${objectCount + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`)

  const result = new Uint8Array(length)
  let position = 0
  for (const chunk of chunks) {
    result.set(chunk, position)
    position += chunk.length
  }
  return result
}

/**
 * Converts a rendered page canvas to a PDF page image.
 */
function canvasToPageImage(canvas: HTMLCanvasElement, quality: number): PDFPageImage {
  let dataURL: string
  try {
    dataURL = canvasToJPEG(canvas, quality)
  } catch (error) {
    throw createPrintError(
      'PDF_EXPORT_FAILED',
      `This browser does not allow reading back the rendered page (${error instanceof Error ? error.message : 'canvas is tainted'})`
    )
  }
  if (!dataURL.startsWith('data:image/jpeg')) {
    throw createPrintError('PDF_EXPORT_FAILED', 'The browser could not encode the page as JPEG')
  }
  return { jpeg: dataURLToBytes(dataURL), width: canvas.width, height: canvas.height }
}

/**
 * PDFExporter implementation
 */
class PDFExporterImpl implements PDFExporter {
  /**
   * Exports to Blob
   */
  async toBlob(target: PrintTarget, options?: PDFOptions): Promise<Blob> {
    if (!isPDFSupported()) {
      throw createPrintError('PDF_EXPORT_FAILED', 'PDF export is not supported')
    }

    const elements = resolveTargetOrThrow(target)
    if (options) {
      validateOptions(options)
    }
    const scale = resolvePDFScale(options?.scale)

    const onProgress = options?.onProgress
    onProgress?.(0)

    const pageSize = getPagePixelDimensions(
      options?.pageSize ?? 'A4',
      options?.orientation ?? 'portrait'
    )
    const quality = options?.quality ?? 0.92
    const styles = Array.isArray(options?.styles) ? options.styles.join('\n') : options?.styles

    // Render every element page by page: each element starts on a new page and
    // long content is split across pages
    const pages: PDFPageImage[] = []
    const canvases = await renderDocumentPages(
      elements,
      {
        pageWidth: pageSize.width,
        pageHeight: pageSize.height,
        margins: getMarginsInPixels(options?.margin),
        scale,
        styles,
      },
      {
        header: options?.header,
        footer: options?.footer,
        title: options?.title ?? options?.metadata?.title,
      },
      (index, count) => {
        onProgress?.(Math.min(99, Math.round(((index + 1) / count) * 95)))
      }
    )
    for (const canvas of canvases) {
      pages.push(canvasToPageImage(canvas, quality))
    }

    // Create PDF (pixels at 96 dpi -> points at 72 dpi)
    const pdfBytes = createPDFDocument(
      pages,
      pageSize.width * 0.75,
      pageSize.height * 0.75,
      options?.metadata
    )

    onProgress?.(100)
    return new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' })
  }

  /**
   * Exports to base64 string
   */
  async toBase64(target: PrintTarget, options?: PDFOptions): Promise<string> {
    const blob = await this.toBlob(target, options)
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result as string
        resolve(result.split(',')[1] ?? '')
      }
      reader.onerror = () => reject(createPrintError('PDF_EXPORT_FAILED', 'Failed to convert to base64'))
      reader.readAsDataURL(blob)
    })
  }

  /**
   * Exports to data URL
   */
  async toDataURL(target: PrintTarget, options?: PDFOptions): Promise<string> {
    const blob = await this.toBlob(target, options)
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result as string)
      reader.onerror = () => reject(createPrintError('PDF_EXPORT_FAILED', 'Failed to convert to data URL'))
      reader.readAsDataURL(blob)
    })
  }

  /**
   * Downloads the PDF
   */
  async download(
    target: PrintTarget,
    filename: string,
    options?: PDFOptions
  ): Promise<void> {
    const blob = await this.toBlob(target, options)
    
    // Create download link
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`
    
    // Trigger download
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    // Revoke once the click has been handled: revoking right away can cancel
    // the download in some browsers
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  /**
   * Downloads PDF from HTML string
   */
  async downloadHTML(
    html: string,
    filename: string,
    options?: PDFOptions
  ): Promise<void> {
    // Create temporary element. The HTML is sanitized first: it is inserted
    // into the live page, where inline event handlers would run.
    const container = createContainer()
    container.innerHTML = sanitizeHTML(html)
    appendToBody(container)

    try {
      await this.download(container, filename, options)
    } finally {
      removeFromBody(container)
    }
  }
}

/**
 * Creates a new PDFExporter instance
 */
export function createPDFExporter(): PDFExporter {
  return new PDFExporterImpl()
}
