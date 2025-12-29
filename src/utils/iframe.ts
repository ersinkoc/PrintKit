import { createPrintError } from '../errors'

/**
 * Creates an invisible iframe for printing
 */
export function createPrintIframe(): HTMLIFrameElement {
  const iframe = document.createElement('iframe')
  iframe.style.cssText = `
    position: fixed;
    right: 0;
    bottom: 0;
    width: 0;
    height: 0;
    border: 0;
    visibility: hidden;
    opacity: 0;
    pointer-events: none;
  `
  iframe.setAttribute('aria-hidden', 'true')
  iframe.setAttribute('tabindex', '-1')
  return iframe
}

/**
 * Waits for an iframe to fully load
 */
export function waitForIframeLoad(
  iframe: HTMLIFrameElement,
  timeout = 30000
): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(createPrintError('IFRAME_LOAD_FAILED', 'Load timeout'))
    }, timeout)

    iframe.onload = () => {
      clearTimeout(timeoutId)
      // Give the browser time to render
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          resolve()
        })
      })
    }

    iframe.onerror = () => {
      clearTimeout(timeoutId)
      reject(createPrintError('IFRAME_LOAD_FAILED', 'Load error'))
    }
  })
}

/**
 * Writes content to an iframe document
 */
export function writeToIframe(
  iframe: HTMLIFrameElement,
  content: string
): void {
  const doc = iframe.contentDocument ?? iframe.contentWindow?.document
  if (!doc) {
    throw createPrintError('IFRAME_LOAD_FAILED', 'Cannot access iframe document')
  }

  doc.open()
  doc.write(content)
  doc.close()
}

/**
 * Destroys an iframe and removes it from the DOM
 */
export function destroyIframe(iframe: HTMLIFrameElement | null): void {
  if (!iframe) return

  // Clear event handlers
  iframe.onload = null
  iframe.onerror = null

  // Remove from DOM
  if (iframe.parentNode) {
    iframe.parentNode.removeChild(iframe)
  }
}

/**
 * Triggers print on an iframe
 */
export function printIframe(iframe: HTMLIFrameElement): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      const contentWindow = iframe.contentWindow
      if (!contentWindow) {
        reject(createPrintError('IFRAME_LOAD_FAILED', 'Cannot access iframe window'))
        return
      }

      // Focus the iframe
      contentWindow.focus()

      // Set up print event handlers
      const handleAfterPrint = () => {
        contentWindow.removeEventListener('afterprint', handleAfterPrint)
        resolve()
      }

      contentWindow.addEventListener('afterprint', handleAfterPrint)

      // Trigger print
      contentWindow.print()

      // Fallback: resolve after a delay if afterprint doesn't fire
      // This happens in some browsers
      setTimeout(() => {
        contentWindow.removeEventListener('afterprint', handleAfterPrint)
        resolve()
      }, 1000)
    } catch (error) {
      reject(
        createPrintError(
          'IFRAME_LOAD_FAILED',
          error instanceof Error ? error.message : 'Print failed'
        )
      )
    }
  })
}

/**
 * Creates an iframe with content and returns it ready for printing
 */
export async function createPrintableIframe(
  content: string
): Promise<HTMLIFrameElement> {
  const iframe = createPrintIframe()
  document.body.appendChild(iframe)

  writeToIframe(iframe, content)
  await waitForIframeLoad(iframe)

  return iframe
}
