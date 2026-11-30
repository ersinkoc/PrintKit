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
      iframe.onload = null
      iframe.onerror = null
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
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined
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
        clearTimeout(fallbackTimer)
        resolve()
      }

      contentWindow.addEventListener('afterprint', handleAfterPrint)

      // Fallback: resolve after a delay if afterprint doesn't fire
      // This happens in some browsers
      fallbackTimer = setTimeout(() => {
        contentWindow.removeEventListener('afterprint', handleAfterPrint)
        resolve()
      }, 1000)

      // Trigger print
      contentWindow.print()
    } catch (error) {
      clearTimeout(fallbackTimer)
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
  content: string,
  timeout?: number
): Promise<HTMLIFrameElement> {
  const iframe = createPrintIframe()
  document.body.appendChild(iframe)

  try {
    // Listen for load before writing: some browsers fire it as soon as the
    // written document finishes parsing.
    const loaded = waitForIframeLoad(iframe, timeout)
    try {
      writeToIframe(iframe, content)
    } catch (error) {
      loaded.catch(() => undefined)
      throw error
    }
    await loaded
  } catch (error) {
    // Do not leave a hidden iframe behind when the document cannot be loaded
    destroyIframe(iframe)
    throw error
  }

  return iframe
}
