import type { PrintTarget } from '../types'
import { createPrintError } from '../errors'

/**
 * Resolves a single element from a target (selector string or HTMLElement)
 */
export function resolveElement(
  target: string | HTMLElement
): HTMLElement | null {
  if (typeof target === 'string') {
    return document.querySelector<HTMLElement>(target)
  }
  return target
}

/**
 * Resolves all elements from a PrintTarget
 */
export function resolveElements(target: PrintTarget): HTMLElement[] {
  if (Array.isArray(target)) {
    const elements: HTMLElement[] = []
    for (const t of target) {
      const el = resolveElement(t)
      if (el) {
        elements.push(el)
      }
    }
    return elements
  }

  const el = resolveElement(target)
  return el ? [el] : []
}

/**
 * Resolves a PrintTarget and throws if not found
 */
export function resolveTargetOrThrow(target: PrintTarget): HTMLElement[] {
  const elements = resolveElements(target)

  if (elements.length === 0) {
    const selector =
      typeof target === 'string'
        ? target
        : Array.isArray(target)
          ? target.join(', ')
          : 'element'
    throw createPrintError('ELEMENT_NOT_FOUND', selector, target)
  }

  return elements
}

/**
 * Deep clones an element with special handling for canvas and form elements
 */
export function cloneElement(element: HTMLElement): HTMLElement {
  const clone = element.cloneNode(true) as HTMLElement

  // Copy canvas content
  const originalCanvases = element.querySelectorAll('canvas')
  const clonedCanvases = clone.querySelectorAll('canvas')

  originalCanvases.forEach((original, index) => {
    const cloned = clonedCanvases[index]
    if (cloned) {
      const ctx = cloned.getContext('2d')
      if (ctx) {
        ctx.drawImage(original, 0, 0)
      }
    }
  })

  // Copy form values
  const originalInputs = element.querySelectorAll('input, textarea, select')
  const clonedInputs = clone.querySelectorAll('input, textarea, select')

  originalInputs.forEach((original, index) => {
    const cloned = clonedInputs[index]
    if (!cloned) return

    if (original instanceof HTMLInputElement) {
      if (original.type === 'checkbox' || original.type === 'radio') {
        ;(cloned as HTMLInputElement).checked = original.checked
      } else {
        ;(cloned as HTMLInputElement).value = original.value
      }
    } else if (original instanceof HTMLTextAreaElement) {
      ;(cloned as HTMLTextAreaElement).value = original.value
    } else if (original instanceof HTMLSelectElement) {
      ;(cloned as HTMLSelectElement).value = original.value
    }
  })

  return clone
}

/**
 * Removes an element from the DOM
 */
export function removeElement(element: HTMLElement | null): void {
  if (element?.parentNode) {
    element.parentNode.removeChild(element)
  }
}

/**
 * Gets the outer HTML of multiple elements combined
 */
export function getElementsHTML(elements: HTMLElement[]): string {
  return elements.map((el) => cloneElement(el).outerHTML).join('\n')
}

/**
 * Creates a temporary container element
 */
export function createContainer(): HTMLDivElement {
  const container = document.createElement('div')
  container.style.cssText =
    'position:absolute;left:-9999px;top:-9999px;visibility:hidden;'
  return container
}

/**
 * Appends an element to the document body temporarily
 */
export function appendToBody(element: HTMLElement): void {
  document.body.appendChild(element)
}

/**
 * Removes an element from the document body
 */
export function removeFromBody(element: HTMLElement): void {
  if (document.body.contains(element)) {
    document.body.removeChild(element)
  }
}

/**
 * Waits for all images in an element to load
 */
export function waitForImages(element: HTMLElement): Promise<void> {
  const images = element.querySelectorAll('img')
  const promises: Promise<void>[] = []

  images.forEach((img) => {
    if (!img.complete) {
      promises.push(
        new Promise<void>((resolve) => {
          img.onload = () => resolve()
          img.onerror = () => resolve() // Don't fail on image errors
        })
      )
    }
  })

  return Promise.all(promises).then(() => undefined)
}

/**
 * Sanitizes HTML to prevent XSS
 */
export function sanitizeHTML(html: string): string {
  // Remove script tags and event handlers
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/on\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '')
}
