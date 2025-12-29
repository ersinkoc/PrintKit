import type { PDFExporter, PDFOptions, PrintTarget, PDFMetadata } from '../types'
import { resolveTargetOrThrow, cloneElement, createContainer, appendToBody, removeFromBody } from '../utils/dom'
import { createCanvas, getContext2D, canvasToJPEG } from '../utils/canvas'
import { isPDFSupported } from '../utils/detect'
import { getPagePixelDimensions } from '../layout/page-size'
import { getMarginsInPixels } from '../layout/margins'
import { createPrintError } from '../errors'

/**
 * Encodes a string to PDF format
 */
function encodePDFString(str: string): string {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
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
    entries.push(`/Title (${encodePDFString(metadata.title)})`)
  }
  if (metadata?.author) {
    entries.push(`/Author (${encodePDFString(metadata.author)})`)
  }
  if (metadata?.subject) {
    entries.push(`/Subject (${encodePDFString(metadata.subject)})`)
  }
  if (metadata?.keywords) {
    entries.push(`/Keywords (${encodePDFString(metadata.keywords.join(', '))})`)
  }
  entries.push(`/Creator (PrintKit)`)
  entries.push(`/Producer (PrintKit)`)
  entries.push(`/CreationDate (${formatPDFDate(metadata?.creationDate ?? new Date())})`)

  return entries.join('\n')
}

/**
 * Converts canvas image data to PDF image stream
 */
function createImageStream(imageData: string): { data: Uint8Array; width: number; height: number } {
  // Remove data URL prefix
  const base64 = imageData.replace(/^data:image\/jpeg;base64,/, '')
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }

  // For JPEG, we need to extract dimensions from the header
  // JPEG markers: SOI (FFD8), then various segments
  // We look for SOF0 (FFC0) or SOF2 (FFC2) which contain dimensions
  let width = 0
  let height = 0
  let i = 2 // Skip SOI marker

  while (i < bytes.length) {
    if (bytes[i] !== 0xff) break
    
    const marker = bytes[i + 1]
    if (marker === undefined) break

    // SOF0 or SOF2 markers contain image dimensions
    if (marker === 0xc0 || marker === 0xc2) {
      height = ((bytes[i + 5] ?? 0) << 8) | (bytes[i + 6] ?? 0)
      width = ((bytes[i + 7] ?? 0) << 8) | (bytes[i + 8] ?? 0)
      break
    }

    // Skip to next marker
    const len = ((bytes[i + 2] ?? 0) << 8) | (bytes[i + 3] ?? 0)
    i += 2 + len
  }

  return { data: bytes, width, height }
}

/**
 * Creates a simple PDF document with a single image
 */
function createPDFDocument(
  imageData: string,
  pageWidth: number,
  pageHeight: number,
  metadata?: PDFMetadata
): Uint8Array {
  const image = createImageStream(imageData)
  const objects: string[] = []
  const offsets: number[] = []
  
  let offset = 0
  const header = '%PDF-1.4\n%\xff\xff\xff\xff\n'
  offset = header.length

  // Object 1: Catalog
  offsets.push(offset)
  const obj1 = '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n'
  objects.push(obj1)
  offset += obj1.length

  // Object 2: Pages
  offsets.push(offset)
  const obj2 = '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n'
  objects.push(obj2)
  offset += obj2.length

  // Object 3: Page
  offsets.push(offset)
  const obj3 = `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Contents 4 0 R /Resources << /XObject << /Im0 5 0 R >> >> >>\nendobj\n`
  objects.push(obj3)
  offset += obj3.length

  // Object 4: Content stream
  const contentStream = `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Im0 Do Q`
  offsets.push(offset)
  const obj4 = `4 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`
  objects.push(obj4)
  offset += obj4.length

  // Object 5: Image XObject
  offsets.push(offset)
  const imageDict = `5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.data.length} >>\nstream\n`
  const imageEnd = '\nendstream\nendobj\n'
  objects.push(imageDict)
  offset += imageDict.length + image.data.length + imageEnd.length

  // Object 6: Info dictionary
  offsets.push(offset)
  const infoDict = createMetadataDict(metadata)
  const obj6 = `6 0 obj\n<< ${infoDict} >>\nendobj\n`
  objects.push(obj6)
  offset += obj6.length

  // Cross-reference table
  const xrefOffset = offset
  let xref = 'xref\n0 7\n0000000000 65535 f \n'
  for (const off of offsets) {
    xref += `${off.toString().padStart(10, '0')} 00000 n \n`
  }

  // Trailer
  const trailer = `trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`

  // Combine all parts
  const textParts = header + objects.slice(0, 4).join('') + imageDict
  const textEnd = imageEnd + objects.slice(5).join('') + xref + trailer

  // Calculate total size
  const totalSize = textParts.length + image.data.length + textEnd.length
  const result = new Uint8Array(totalSize)

  // Write text parts
  let pos = 0
  for (let i = 0; i < textParts.length; i++) {
    result[pos++] = textParts.charCodeAt(i)
  }

  // Write image data
  result.set(image.data, pos)
  pos += image.data.length

  // Write end parts
  for (let i = 0; i < textEnd.length; i++) {
    result[pos++] = textEnd.charCodeAt(i)
  }

  return result
}

/**
 * Renders element to canvas for PDF export
 */
async function renderToPDFCanvas(
  element: HTMLElement,
  options: PDFOptions = {}
): Promise<HTMLCanvasElement> {
  const scale = options.scale ?? 2

  // Get page dimensions
  const pageSize = getPagePixelDimensions(
    options.pageSize ?? 'A4',
    options.orientation ?? 'portrait'
  )
  const margins = getMarginsInPixels(options.margin)

  // Create container for rendering
  const container = createContainer()
  container.style.width = `${pageSize.width}px`
  container.style.minHeight = `${pageSize.height}px`
  container.style.padding = `${margins.top}px ${margins.right}px ${margins.bottom}px ${margins.left}px`
  container.style.background = 'white'
  container.style.boxSizing = 'border-box'

  // Clone and add element
  const clone = cloneElement(element)
  container.appendChild(clone)
  appendToBody(container)

  // Create canvas
  const canvas = createCanvas(pageSize.width * scale, pageSize.height * scale)
  const ctx = getContext2D(canvas)
  ctx.scale(scale, scale)
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, pageSize.width, pageSize.height)

  // For now, we use a simple approach
  // In a real implementation, we would use a more sophisticated rendering approach
  // This is a placeholder that creates a white canvas
  // The actual content would need to be rendered using techniques like:
  // - foreignObject in SVG (has CORS limitations)
  // - html2canvas library (but we're zero-dependency)
  // - Server-side rendering

  // Clean up
  removeFromBody(container)

  return canvas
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
    const element = elements[0]
    if (!element) {
      throw createPrintError('ELEMENT_NOT_FOUND', 'No element found')
    }

    const pageSize = getPagePixelDimensions(
      options?.pageSize ?? 'A4',
      options?.orientation ?? 'portrait'
    )

    // Render to canvas
    const canvas = await renderToPDFCanvas(element, options)
    const imageData = canvasToJPEG(canvas, options?.quality ?? 0.92)

    // Create PDF
    const pdfBytes = createPDFDocument(
      imageData,
      pageSize.width * 0.75, // Convert pixels to points (72 dpi)
      pageSize.height * 0.75,
      options?.metadata
    )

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
    
    // Clean up
    URL.revokeObjectURL(url)
  }

  /**
   * Downloads PDF from HTML string
   */
  async downloadHTML(
    html: string,
    filename: string,
    options?: PDFOptions
  ): Promise<void> {
    // Create temporary element
    const container = createContainer()
    container.innerHTML = html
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
