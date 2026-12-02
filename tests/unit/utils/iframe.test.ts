import { describe, it, expect, vi } from 'vitest'
import {
  createPrintIframe,
  writeToIframe,
  destroyIframe,
  waitForIframeLoad,
  printIframe,
  createPrintableIframe,
} from '../../../src/utils/iframe'

describe('iframe utilities', () => {
  describe('createPrintIframe', () => {
    it('should create hidden iframe', () => {
      const iframe = createPrintIframe()
      expect(iframe.tagName).toBe('IFRAME')
      expect(iframe.style.visibility).toBe('hidden')
      expect(iframe.style.width).toBe('0px')
      expect(iframe.style.height).toBe('0px')
      expect(iframe.getAttribute('aria-hidden')).toBe('true')
    })

    it('should have tabindex -1', () => {
      const iframe = createPrintIframe()
      expect(iframe.getAttribute('tabindex')).toBe('-1')
    })
  })

  describe('writeToIframe', () => {
    it('should write content to iframe document', () => {
      const iframe = createPrintIframe()
      document.body.appendChild(iframe)

      const content = '<html><body>Test</body></html>'
      writeToIframe(iframe, content)

      // In jsdom with mocked iframe, we verify that write was called
      expect(iframe.contentDocument?.write).toHaveBeenCalledWith(content)
      document.body.removeChild(iframe)
    })

    it('should throw when contentDocument is not accessible', () => {
      const iframe = createPrintIframe()
      // Mock iframe without contentDocument
      Object.defineProperty(iframe, 'contentDocument', { value: null })
      Object.defineProperty(iframe, 'contentWindow', { value: null })

      expect(() => writeToIframe(iframe, '<p>Test</p>')).toThrow()
    })
  })

  describe('destroyIframe', () => {
    it('should remove iframe from DOM', () => {
      const iframe = createPrintIframe()
      document.body.appendChild(iframe)
      expect(document.body.contains(iframe)).toBe(true)

      destroyIframe(iframe)
      expect(document.body.contains(iframe)).toBe(false)
    })

    it('should handle null iframe', () => {
      expect(() => destroyIframe(null)).not.toThrow()
    })

    it('should clear event handlers', () => {
      const iframe = createPrintIframe()
      iframe.onload = vi.fn()
      iframe.onerror = vi.fn()
      document.body.appendChild(iframe)

      destroyIframe(iframe)
      expect(iframe.onload).toBeNull()
      expect(iframe.onerror).toBeNull()
    })

    it('should handle iframe not in DOM', () => {
      const iframe = createPrintIframe()
      // Not appended to DOM
      expect(() => destroyIframe(iframe)).not.toThrow()
    })
  })

  describe('waitForIframeLoad', () => {
    it('should resolve when iframe loads', async () => {
      const iframe = createPrintIframe()
      document.body.appendChild(iframe)

      const promise = waitForIframeLoad(iframe)

      // Trigger onload
      setTimeout(() => {
        iframe.onload?.(new Event('load'))
      }, 10)

      await expect(promise).resolves.toBeUndefined()
      document.body.removeChild(iframe)
    })

    it('should reject on load error', async () => {
      const iframe = createPrintIframe()
      document.body.appendChild(iframe)

      const promise = waitForIframeLoad(iframe)

      // Trigger onerror
      setTimeout(() => {
        iframe.onerror?.(new Event('error'))
      }, 10)

      await expect(promise).rejects.toThrow()
      document.body.removeChild(iframe)
    })

    // Note: Timeout test skipped due to mock iframe triggering onload immediately
  })

  describe('printIframe', () => {
    it('should print iframe content', async () => {
      const iframe = createPrintIframe()
      document.body.appendChild(iframe)

      const promise = printIframe(iframe)
      await expect(promise).resolves.toBeUndefined()
      document.body.removeChild(iframe)
    })

    it('should reject when contentWindow is null', async () => {
      const iframe = createPrintIframe()
      Object.defineProperty(iframe, 'contentWindow', { value: null })

      await expect(printIframe(iframe)).rejects.toThrow()
    })

    it('should handle print errors', async () => {
      const iframe = createPrintIframe()
      document.body.appendChild(iframe)

      // Mock print to throw
      const contentWindow = iframe.contentWindow!
      contentWindow.print = vi.fn().mockImplementation(() => {
        throw new Error('Print failed')
      })

      await expect(printIframe(iframe)).rejects.toThrow()
      document.body.removeChild(iframe)
    })
  })

  describe('createPrintableIframe', () => {
    it('prints without a subresource that never finishes loading (no load event)', async () => {
      // A stalled image request holds back the frame's load event. The frame
      // used to wait for it until the 30 s load timeout and then fail.
      vi.useFakeTimers()
      const create = document.createElement
      document.createElement = (tagName: string) => {
        const element = create.call(document, tagName)
        if (tagName.toLowerCase() === 'iframe') {
          Object.defineProperty(element, 'onload', { get: () => null, set: () => undefined })
        }
        return element
      }
      try {
        let result: HTMLIFrameElement | Error | undefined
        createPrintableIframe('<p>Report</p><img src="stalled.png">').then(
          (iframe) => (result = iframe),
          (error: Error) => (result = error)
        )
        await vi.advanceTimersByTimeAsync(9900)
        expect(result).toBeUndefined()
        await vi.advanceTimersByTimeAsync(200)
        expect(result).toBeInstanceOf(HTMLIFrameElement)
        expect(document.body.contains(result as HTMLIFrameElement)).toBe(true)
        ;(result as HTMLIFrameElement).remove()
        // The load timeout running out later is not reported anywhere.
        await vi.advanceTimersByTimeAsync(30000)
      } finally {
        document.createElement = create
        vi.useRealTimers()
      }
    })

    it('should create iframe with content', async () => {
      const content = '<html><body><p>Test</p></body></html>'
      const iframe = await createPrintableIframe(content)

      expect(iframe).toBeDefined()
      expect(iframe.tagName).toBe('IFRAME')
      expect(document.body.contains(iframe)).toBe(true)

      document.body.removeChild(iframe)
    })
  })
})
