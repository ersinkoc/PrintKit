/**
 * Shared helpers of the real-browser suite (see vitest.config.browser.mts for
 * the commands and the /__test/ endpoints).
 */
import { commands } from 'vitest/browser'

declare module 'vitest/browser' {
  interface BrowserCommands {
    armDownload(): Promise<void>
    takeDownload(): Promise<{
      filename: string
      failure: string | null
      size: number
      head: string
      tail: string
    }>
    printToPDF(html: string): Promise<{ width: number; height: number }[]>
  }
}

export { commands }

/** What a print frame looked like when its window's print() was called. */
export interface CapturedPrint {
  iframe: HTMLIFrameElement
  html: string
  /** `complete && naturalWidth > 0` per image of the print document */
  images: { src: string; loaded: boolean }[]
  /** The `@page` rules the browser parsed, as cssText */
  pageRules: string[]
  connected: boolean
  /** Computed width, height, visibility and position of the frame element */
  frameStyle: string[]
}

/**
 * Replaces print() on every print frame the library adds with a stub that
 * records the frame's document and fires `afterprint` (no print dialog). The
 * top window's print() is stubbed as well and must not be called.
 */
export function capturePrints() {
  const prints: CapturedPrint[] = []
  const frames: HTMLIFrameElement[] = []
  let topPrints = 0
  const topPrint = Object.getOwnPropertyDescriptor(window, 'print')
  window.print = () => {
    topPrints++
  }

  const stub = (iframe: HTMLIFrameElement) => {
    const win = iframe.contentWindow
    if (!win || frames.includes(iframe)) return
    frames.push(iframe)
    win.print = () => {
      const doc = iframe.contentDocument!
      prints.push({
        iframe,
        html: doc.documentElement.outerHTML,
        images: Array.from(doc.images).map((image) => ({
          src: image.getAttribute('src') ?? '',
          loaded: image.complete && image.naturalWidth > 0,
        })),
        pageRules: Array.from(doc.styleSheets).flatMap((sheet) =>
          Array.from(sheet.cssRules)
            // The rules belong to the frame's realm: no instanceof CSSPageRule here
            .filter((rule) => rule.constructor.name === 'CSSPageRule')
            .map((rule) => rule.cssText)
        ),
        connected: iframe.isConnected,
        frameStyle: (({ width, height, visibility, position }) => [
          width,
          height,
          visibility,
          position,
        ])(getComputedStyle(iframe)),
      })
      queueMicrotask(() => win.dispatchEvent(new Event('afterprint')))
    }
  }

  const observer = new MutationObserver((records) => {
    for (const record of records)
      for (const node of record.addedNodes) if (node instanceof HTMLIFrameElement) stub(node)
  })
  observer.observe(document.body, { childList: true })

  return {
    prints,
    frames,
    get topPrints() {
      return topPrints
    },
    /** Print frames still in the document */
    liveFrames: () => frames.filter((frame) => frame.isConnected),
    restore() {
      observer.disconnect()
      if (topPrint) Object.defineProperty(window, 'print', topPrint)
      else delete (window as { print?: unknown }).print
    },
  }
}

/**
 * Records `URL.createObjectURL` / `URL.revokeObjectURL` calls in order.
 */
export function trackObjectURLs() {
  const calls: string[] = []
  const nativeCreate = URL.createObjectURL.bind(URL)
  const nativeRevoke = URL.revokeObjectURL.bind(URL)
  URL.createObjectURL = (object: Blob | MediaSource) => {
    const url = nativeCreate(object)
    calls.push(`create ${url}`)
    return url
  }
  URL.revokeObjectURL = (url: string) => {
    calls.push(`revoke ${url}`)
    nativeRevoke(url)
  }
  return {
    calls,
    restore: () => {
      URL.createObjectURL = nativeCreate
      URL.revokeObjectURL = nativeRevoke
    },
  }
}

export const frames = (count = 2) =>
  new Promise<void>((resolve) => {
    const step = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1))
    step(count)
  })
