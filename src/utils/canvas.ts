import { createPrintError } from '../errors'

/**
 * Creates a canvas element with specified dimensions
 */
export function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

/**
 * Gets a 2D rendering context from a canvas
 */
export function getContext2D(
  canvas: HTMLCanvasElement
): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw createPrintError('PDF_EXPORT_FAILED', 'Cannot get canvas 2D context')
  }
  return ctx
}

/**
 * Renders an HTML element to a canvas
 * Note: This is a simplified implementation that uses SVG foreignObject
 */
export async function renderElementToCanvas(
  element: HTMLElement,
  options: { scale?: number; backgroundColor?: string } = {}
): Promise<HTMLCanvasElement> {
  const { scale = 2, backgroundColor = '#ffffff' } = options

  // Get element dimensions
  const rect = element.getBoundingClientRect()
  const width = rect.width
  const height = rect.height

  // Create canvas
  const canvas = createCanvas(width * scale, height * scale)
  const ctx = getContext2D(canvas)

  // Scale for higher resolution
  ctx.scale(scale, scale)

  // Fill background
  ctx.fillStyle = backgroundColor
  ctx.fillRect(0, 0, width, height)

  // Clone element and serialize to string
  const clone = element.cloneNode(true) as HTMLElement
  clone.style.margin = '0'
  clone.style.padding = '0'

  // Get computed styles and inline them
  const computedStyle = window.getComputedStyle(element)
  for (let i = 0; i < computedStyle.length; i++) {
    const prop = computedStyle[i]
    if (prop) {
      clone.style.setProperty(prop, computedStyle.getPropertyValue(prop))
    }
  }

  // Create SVG with foreignObject
  const svgString = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <foreignObject width="100%" height="100%">
        <div xmlns="http://www.w3.org/1999/xhtml">
          ${clone.outerHTML}
        </div>
      </foreignObject>
    </svg>
  `

  // Convert SVG to data URL
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)

  // Load SVG as image
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      ctx.drawImage(img, 0, 0)
      URL.revokeObjectURL(url)
      resolve(canvas)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(createPrintError('PDF_EXPORT_FAILED', 'Failed to render element to canvas'))
    }
    img.src = url
  })
}

/**
 * Converts canvas to JPEG data URL
 */
export function canvasToJPEG(
  canvas: HTMLCanvasElement,
  quality = 0.92
): string {
  return canvas.toDataURL('image/jpeg', quality)
}

/**
 * Converts canvas to PNG data URL
 */
export function canvasToPNG(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/png')
}

/**
 * Converts canvas to Blob
 */
export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type = 'image/jpeg',
  quality = 0.92
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob)
        } else {
          reject(createPrintError('PDF_EXPORT_FAILED', 'Failed to convert canvas to blob'))
        }
      },
      type,
      quality
    )
  })
}

/**
 * Loads an image and returns it
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () =>
      reject(createPrintError('ELEMENT_NOT_FOUND', `Failed to load image: ${src}`))
    img.src = src
  })
}

/**
 * Draws an image to canvas
 */
export function drawImageToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  options: {
    x?: number
    y?: number
    width?: number
    height?: number
    objectFit?: 'contain' | 'cover' | 'fill'
  } = {}
): void {
  const ctx = getContext2D(canvas)
  const { x = 0, y = 0, objectFit = 'contain' } = options

  let { width = canvas.width, height = canvas.height } = options

  if (objectFit === 'contain') {
    const ratio = Math.min(width / img.width, height / img.height)
    width = img.width * ratio
    height = img.height * ratio
  } else if (objectFit === 'cover') {
    const ratio = Math.max(width / img.width, height / img.height)
    width = img.width * ratio
    height = img.height * ratio
  }

  const offsetX = x + (canvas.width - width) / 2
  const offsetY = y + (canvas.height - height) / 2

  ctx.drawImage(img, offsetX, offsetY, width, height)
}
