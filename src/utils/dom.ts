import type { PrintTarget } from '../types'
import { createPrintError } from '../errors'
import { sanitizeTree } from './sanitize'

export { sanitizeHTML } from './sanitize'

/**
 * Resolves a single element from a target (selector string or HTMLElement)
 */
export function resolveElement(target: string | HTMLElement): HTMLElement | null {
  if (typeof target === 'string') {
    return document.querySelector<HTMLElement>(target)
  }
  // Anything that is not a DOM element (null, a React ref object, ...) cannot be printed
  if (
    typeof target !== 'object' ||
    target === null ||
    typeof (target as Partial<HTMLElement>).cloneNode !== 'function' ||
    (target as Partial<HTMLElement>).nodeType !== 1
  ) {
    return null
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
          ? // eslint-disable-next-line @typescript-eslint/no-base-to-string -- message lists what was passed; an unresolved element array is rare and kept as-is
            target.join(', ')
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
 * Writes the live state of form controls (typed text, checked boxes, selected
 * options) into attributes so that it survives HTML serialization.
 * Password and file inputs are cleared rather than copied.
 */
export function serializeFormState(original: HTMLElement, clone: HTMLElement): void {
  const selector = 'input, textarea, select'
  const originals = original.matches(selector)
    ? [original, ...Array.from(original.querySelectorAll(selector))]
    : Array.from(original.querySelectorAll(selector))
  const clones = clone.matches(selector)
    ? [clone, ...Array.from(clone.querySelectorAll(selector))]
    : Array.from(clone.querySelectorAll(selector))

  originals.forEach((source, index) => {
    const target = clones[index]
    if (!target) return

    if (source instanceof HTMLInputElement) {
      const type = source.type.toLowerCase()
      if (type === 'checkbox' || type === 'radio') {
        if (source.checked) target.setAttribute('checked', '')
        else target.removeAttribute('checked')
      } else if (type === 'password' || type === 'file') {
        target.removeAttribute('value')
      } else {
        target.setAttribute('value', source.value)
      }
    } else if (source instanceof HTMLTextAreaElement) {
      target.textContent = source.value
    } else if (source instanceof HTMLSelectElement) {
      const options = Array.from(target.querySelectorAll('option'))
      Array.from(source.options).forEach((option, i) => {
        const clonedOption = options[i]
        if (!clonedOption) return
        if (option.selected) clonedOption.setAttribute('selected', '')
        else clonedOption.removeAttribute('selected')
      })
    }
  })
}

/**
 * Replaces each `<canvas>` in a clone with an `<img>` of its current pixels
 * (a serialized canvas is otherwise blank). Canvases that cannot be read
 * (tainted by cross-origin images) are left as they are.
 */
export function snapshotCanvases(original: HTMLElement, clone: HTMLElement): void {
  const originals = Array.from(original.querySelectorAll('canvas'))
  const clones = Array.from(clone.querySelectorAll('canvas'))

  originals.forEach((canvas, index) => {
    const target = clones[index]
    if (!target) return
    let dataURL: string
    try {
      dataURL = canvas.toDataURL('image/png')
    } catch {
      return
    }
    if (!dataURL.startsWith('data:image/')) return

    const img = document.createElement('img')
    img.src = dataURL
    img.width = canvas.width
    img.height = canvas.height
    for (const attribute of Array.from(target.attributes)) {
      if (attribute.name !== 'width' && attribute.name !== 'height') {
        img.setAttribute(attribute.name, attribute.value)
      }
    }
    target.replaceWith(img)
  })
}

/**
 * Gets the outer HTML of multiple elements combined, for writing into the
 * print document. Form state is preserved and `<script>` elements and inline
 * event handlers are removed so the page's scripts do not run again inside the
 * print frame.
 */
export function getElementsHTML(elements: HTMLElement[]): string {
  return elements
    .map((el) => {
      const clone = el.cloneNode(true) as HTMLElement
      serializeFormState(el, clone)
      snapshotCanvases(el, clone)
      // Off-screen lazy images would never load inside the hidden print frame
      clone.querySelectorAll('img[loading]').forEach((img) => img.removeAttribute('loading'))
      const wrapper = document.createElement('div')
      wrapper.appendChild(clone)
      sanitizeTree(wrapper, { scriptsOnly: true })
      return wrapper.innerHTML
    })
    .join('\n')
}

/**
 * Creates a temporary container element
 */
export function createContainer(): HTMLDivElement {
  const container = document.createElement('div')
  container.style.cssText = 'position:absolute;left:-9999px;top:-9999px;visibility:hidden;'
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

const MAX_TIMER_DELAY = 2147483647

/**
 * Waits for the images in an element to finish loading (or fail).
 *
 * Images with `loading="lazy"` that have not started loading are not waited
 * for (they may never load while off-screen); the print copy loads them
 * eagerly instead. The wait never exceeds `timeout` milliseconds; `Infinity`
 * (or any value above the timer maximum of 2^31-1 ms) waits without a cap.
 * Existing `onload`/`onerror` handlers on the page's images are left intact.
 */
export function waitForImages(element: HTMLElement, timeout = 10000): Promise<void> {
  const images = Array.from(element.querySelectorAll('img'))
  const pending = images.filter(
    (img) => !img.complete && img.getAttribute('loading')?.toLowerCase() !== 'lazy'
  )

  if (pending.length === 0) {
    return Promise.resolve()
  }

  return new Promise<void>((resolve) => {
    let remaining = pending.length
    const cleanups: Array<() => void> = []
    const finish = () => {
      clearTimeout(timer)
      cleanups.forEach((cleanup) => cleanup())
      resolve()
    }
    // Timers clamp delays above 2^31-1 ms (and Infinity) to ~1 ms; treat those
    // as "no cap" instead of resolving at once.
    const timer = timeout <= MAX_TIMER_DELAY ? setTimeout(finish, timeout) : undefined

    for (const img of pending) {
      const done = () => {
        remaining--
        if (remaining === 0) finish()
      }
      img.addEventListener('load', done, { once: true })
      img.addEventListener('error', done, { once: true })
      cleanups.push(() => {
        img.removeEventListener('load', done)
        img.removeEventListener('error', done)
      })
    }
  })
}
