import type { PrintOptions } from '../types'
import { createPrintError } from '../errors'
import { loadImage } from '../utils/canvas'
import { escapeHTML } from '../utils/escape'
import { isUnsafeURL } from '../utils/sanitize'
import { buildPrintDocument, buildPrintHTML, printContent } from './element'

/**
 * Resolves an image source to a URL
 */
export function resolveImageSource(src: string | HTMLImageElement): string {
  if (typeof src === 'string') {
    return src
  }
  return src.src
}

/**
 * Validates an image source
 */
export function validateImageSource(src: string | HTMLImageElement): void {
  const url = resolveImageSource(src)
  if (!url || url.trim().length === 0) {
    throw createPrintError('ELEMENT_NOT_FOUND', 'Image source is empty')
  }
  if (isUnsafeURL(url)) {
    throw createPrintError('ELEMENT_NOT_FOUND', 'Image source must be an image URL')
  }
}

/**
 * Builds HTML for a single image
 */
export function buildImageHTML(
  src: string,
  alt = '',
  options: { fit?: 'contain' | 'cover' | 'fill' } = {}
): string {
  const fitStyle =
    options.fit === 'cover'
      ? 'object-fit: cover;'
      : options.fit === 'fill'
        ? 'object-fit: fill;'
        : 'object-fit: contain;'

  return `
    <div class="print-image-container" style="
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      height: 100%;
      page-break-inside: avoid;
    ">
      <img 
        src="${escapeHTML(src)}" 
        alt="${escapeHTML(alt)}"
        style="
          max-width: 100%;
          max-height: 100%;
          ${fitStyle}
        "
      />
    </div>
  `
}

/**
 * Builds HTML for multiple images (one per page)
 */
export function buildImagesHTML(
  sources: string[],
  options: { fit?: 'contain' | 'cover' | 'fill' } = {}
): string {
  return sources
    .map(
      (src, index) => `
      <div class="print-image-page" style="
        page-break-after: ${index < sources.length - 1 ? 'always' : 'auto'};
        min-height: 100vh;
        display: flex;
        justify-content: center;
        align-items: center;
      ">
        ${buildImageHTML(src, `Image ${index + 1}`, options)}
      </div>
    `
    )
    .join('')
}

/**
 * Gets image styles for printing
 */
export function getImagePrintStyles(): string {
  return `
    .print-image-container {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    
    .print-image-page {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    
    @media print {
      .print-image-container img {
        max-width: 100% !important;
        max-height: 100% !important;
      }
    }
  `
}

/**
 * Prints a single image
 */
export async function printImage(
  src: string | HTMLImageElement,
  options: PrintOptions = {}
): Promise<void> {
  validateImageSource(src)

  const url = resolveImageSource(src)

  // Pre-load the image
  await loadImage(url)

  // Build image HTML
  const content = buildImageHTML(url, options.title ?? 'Image')

  // Build print document with image-specific styles
  const doc = buildPrintDocument(content, {
    ...options,
    styles: [
      getImagePrintStyles(),
      ...(Array.isArray(options.styles) ? options.styles : options.styles ? [options.styles] : []),
    ],
  })

  // Build and print
  const html = buildPrintHTML(doc, options)
  await printContent(html, options)
}

/**
 * Prints multiple images (one per page)
 */
export async function printImages(
  sources: (string | HTMLImageElement)[],
  options: PrintOptions = {}
): Promise<void> {
  if (!sources || sources.length === 0) {
    throw createPrintError('ELEMENT_NOT_FOUND', 'No images provided')
  }

  // Validate all sources
  for (const src of sources) {
    validateImageSource(src)
  }

  // Resolve URLs
  const urls = sources.map(resolveImageSource)

  // Pre-load all images
  await Promise.all(urls.map(loadImage))

  // Build images HTML
  const content = buildImagesHTML(urls)

  // Build print document
  const doc = buildPrintDocument(content, {
    ...options,
    styles: [
      getImagePrintStyles(),
      ...(Array.isArray(options.styles) ? options.styles : options.styles ? [options.styles] : []),
    ],
  })

  // Build and print
  const html = buildPrintHTML(doc, options)
  await printContent(html, options)
}
