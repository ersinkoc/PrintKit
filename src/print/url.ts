import type { PrintOptions } from '../types'
import { createPrintError } from '../errors'
import { reportError } from './element'
import { printHTML } from './html'

/**
 * Validates a URL
 */
export function validateURL(url: string): void {
  if (!url || typeof url !== 'string') {
    throw createPrintError('ELEMENT_NOT_FOUND', 'URL is empty or invalid')
  }

  try {
    new URL(url, window.location.origin)
  } catch {
    throw createPrintError('ELEMENT_NOT_FOUND', `Invalid URL: ${url}`)
  }
}

/**
 * Fetches content from a URL
 */
export async function fetchURLContent(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    })

    if (!response.ok) {
      throw createPrintError(
        'IFRAME_LOAD_FAILED',
        `Failed to fetch URL: ${response.status} ${response.statusText}`
      )
    }

    return await response.text()
  } catch (error) {
    if (error instanceof Error && error.name === 'PrintError') {
      throw error
    }

    throw createPrintError(
      'IFRAME_LOAD_FAILED',
      `Failed to fetch URL: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
  }
}

/**
 * Prints content from a URL
 */
export async function printURL(
  url: string,
  options: PrintOptions = {}
): Promise<void> {
  // Validate URL
  validateURL(url)

  // Resolve relative URLs
  const absoluteURL = new URL(url, window.location.origin).href

  try {
    // Fetch content
    const content = await fetchURLContent(absoluteURL)

    // Print the fetched HTML
    await printHTML(
      content,
      {
        ...options,
        title: options.title ?? absoluteURL,
      },
      absoluteURL
    )
  } catch (error) {
    reportError(error, options)
    throw error
  }
}

/**
 * Checks if a URL is same-origin
 */
export function isSameOrigin(url: string): boolean {
  try {
    const parsedURL = new URL(url, window.location.origin)
    return parsedURL.origin === window.location.origin
  } catch {
    return false
  }
}

/**
 * Prints content from a URL using an iframe (for cross-origin)
 * Note: This has limited styling support due to browser security
 */
export async function printURLViaIframe(
  url: string,
  options: PrintOptions = {},
  timeout = 30000
): Promise<void> {
  validateURL(url)

  const absoluteURL = new URL(url, window.location.origin).href

  return new Promise((resolve, reject) => {
    const iframe = document.createElement('iframe')
    iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;'
    iframe.src = absoluteURL

    const cleanup = () => {
      iframe.remove()
    }

    // A page that never loads must not leave the promise pending
    const timer = setTimeout(() => {
      iframe.onload = null
      iframe.onerror = null
      cleanup()
      const error = createPrintError('IFRAME_LOAD_FAILED', `Timed out loading URL: ${url}`)
      if (options.onError) {
        options.onError(error)
      }
      reject(error)
    }, timeout)

    iframe.onload = async () => {
      clearTimeout(timer)
      try {
        if (options.onBeforePrint) {
          await options.onBeforePrint()
        }

        // Try to access iframe content (may fail for cross-origin)
        const contentWindow = iframe.contentWindow
        if (contentWindow) {
          contentWindow.focus()
          contentWindow.print()
        }

        if (options.onAfterPrint) {
          options.onAfterPrint()
        }

        cleanup()
        resolve()
      } catch {
        cleanup()
        const printError = createPrintError(
          'IFRAME_LOAD_FAILED',
          'Failed to print URL content'
        )
        if (options.onError) {
          options.onError(printError)
        }
        reject(printError)
      }
    }

    iframe.onerror = () => {
      clearTimeout(timer)
      cleanup()
      const error = createPrintError('IFRAME_LOAD_FAILED', `Failed to load URL: ${url}`)
      if (options.onError) {
        options.onError(error)
      }
      reject(error)
    }

    document.body.appendChild(iframe)
  })
}
