import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  validateURL,
  isSameOrigin,
  fetchURLContent,
  printURL,
  printURLViaIframe,
} from '../../../src/print/url'

// Mock fetch
const mockFetch = vi.fn()
global.fetch = mockFetch

describe('URL printing', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('validateURL', () => {
    it('should not throw for valid absolute URL', () => {
      expect(() => validateURL('https://example.com/page')).not.toThrow()
    })

    it('should not throw for valid relative URL', () => {
      expect(() => validateURL('/path/to/page')).not.toThrow()
    })

    it('should not throw for URL with query string', () => {
      expect(() => validateURL('https://example.com/page?foo=bar')).not.toThrow()
    })

    it('should throw for empty URL', () => {
      expect(() => validateURL('')).toThrow('URL is empty or invalid')
    })

    it('should throw for null/undefined', () => {
      expect(() => validateURL(null as unknown as string)).toThrow('URL is empty or invalid')
      expect(() => validateURL(undefined as unknown as string)).toThrow('URL is empty or invalid')
    })

    it('should throw for non-string URL', () => {
      expect(() => validateURL(123 as unknown as string)).toThrow('URL is empty or invalid')
    })
  })

  describe('isSameOrigin', () => {
    it('should return true for same origin URLs', () => {
      expect(isSameOrigin(window.location.origin + '/path')).toBe(true)
      expect(isSameOrigin('/relative/path')).toBe(true)
    })

    it('should return false for different origin URLs', () => {
      expect(isSameOrigin('https://different-domain.com/path')).toBe(false)
    })

    it('should handle empty string by resolving to current origin', () => {
      // Empty string is resolved to current origin by URL constructor with base
      // This is expected browser behavior
      expect(isSameOrigin('')).toBe(true) // Empty resolves to same origin
    })
  })

  describe('fetchURLContent', () => {
    it('should fetch content from URL', async () => {
      const htmlContent = '<html><body><p>Test</p></body></html>'
      mockFetch.mockResolvedValue({
        ok: true,
        text: () => Promise.resolve(htmlContent),
      })

      const result = await fetchURLContent('https://example.com/page.html')
      
      expect(result).toBe(htmlContent)
      expect(mockFetch).toHaveBeenCalledWith('https://example.com/page.html', {
        method: 'GET',
        headers: {
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
      })
    })

    it('should throw error for non-ok response', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      })

      await expect(fetchURLContent('https://example.com/missing.html')).rejects.toThrow(
        'Failed to fetch URL: 404 Not Found'
      )
    })

    it('should throw error on fetch failure', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'))

      await expect(fetchURLContent('https://example.com/page.html')).rejects.toThrow(
        'Failed to fetch URL: Network error'
      )
    })

    it('should rethrow PrintError', async () => {
      const error = new Error('Test error')
      ;(error as any).name = 'PrintError'
      mockFetch.mockRejectedValue(error)

      await expect(fetchURLContent('https://example.com/page.html')).rejects.toThrow('Test error')
    })

    it('should handle non-Error objects', async () => {
      mockFetch.mockRejectedValue('String error')

      await expect(fetchURLContent('https://example.com/page.html')).rejects.toThrow(
        'Failed to fetch URL: Unknown error'
      )
    })
  })

  describe('printURL', () => {
    it('should print content from URL', async () => {
      const htmlContent = '<html><body><p>Test</p></body></html>'
      mockFetch.mockResolvedValue({
        ok: true,
        text: () => Promise.resolve(htmlContent),
      })

      await printURL('/page.html')

      expect(mockFetch).toHaveBeenCalled()
    })

    it('should throw for invalid URL', async () => {
      await expect(printURL('')).rejects.toThrow('URL is empty or invalid')
    })

    it('should use URL as default title', async () => {
      const htmlContent = '<html><body><p>Test</p></body></html>'
      mockFetch.mockResolvedValue({
        ok: true,
        text: () => Promise.resolve(htmlContent),
      })

      await printURL('/page.html')

      expect(mockFetch).toHaveBeenCalled()
    })

    it('should call onError callback on failure', async () => {
      const onError = vi.fn()
      mockFetch.mockRejectedValue(new Error('Network error'))

      await expect(printURL('https://example.com/page.html', { onError })).rejects.toThrow()
      
      expect(onError).toHaveBeenCalled()
    })

    it('should accept custom title', async () => {
      const htmlContent = '<html><body><p>Test</p></body></html>'
      mockFetch.mockResolvedValue({
        ok: true,
        text: () => Promise.resolve(htmlContent),
      })

      await printURL('/page.html', { title: 'Custom Title' })

      expect(mockFetch).toHaveBeenCalled()
    })
  })

  describe('printURLViaIframe', () => {
    let mockIframe: any

    beforeEach(() => {
      mockIframe = {
        style: { cssText: '' },
        src: '',
        onload: null,
        onerror: null,
        remove: vi.fn(),
        contentWindow: {
          focus: vi.fn(),
          print: vi.fn(),
        },
      }
      
      vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
        if (tag === 'iframe') {
          return mockIframe
        }
        return document.createElement(tag)
      })
      
      vi.spyOn(document.body, 'appendChild').mockImplementation((node) => {
        // Trigger onload after append
        setTimeout(() => {
          if (mockIframe.onload) {
            mockIframe.onload()
          }
        }, 0)
        return node
      })
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('should print URL via iframe', async () => {
      const promise = printURLViaIframe('https://example.com/page.html')
      
      await promise

      expect(mockIframe.src).toBe('https://example.com/page.html')
      expect(mockIframe.contentWindow.focus).toHaveBeenCalled()
      expect(mockIframe.contentWindow.print).toHaveBeenCalled()
      expect(mockIframe.remove).toHaveBeenCalled()
    })

    it('should throw for invalid URL', async () => {
      await expect(printURLViaIframe('')).rejects.toThrow('URL is empty or invalid')
    })

    it('should call onBeforePrint callback', async () => {
      const onBeforePrint = vi.fn()
      
      await printURLViaIframe('https://example.com/page.html', { onBeforePrint })

      expect(onBeforePrint).toHaveBeenCalled()
    })

    it('should call onAfterPrint callback', async () => {
      const onAfterPrint = vi.fn()
      
      await printURLViaIframe('https://example.com/page.html', { onAfterPrint })

      expect(onAfterPrint).toHaveBeenCalled()
    })

    it('should handle iframe load error', async () => {
      const onError = vi.fn()
      
      vi.spyOn(document.body, 'appendChild').mockImplementation((node) => {
        // Trigger onerror instead
        setTimeout(() => {
          if (mockIframe.onerror) {
            mockIframe.onerror()
          }
        }, 0)
        return node
      })

      await expect(
        printURLViaIframe('https://example.com/page.html', { onError })
      ).rejects.toThrow('Failed to load URL')
      
      expect(onError).toHaveBeenCalled()
      expect(mockIframe.remove).toHaveBeenCalled()
    })

    it('should handle print error', async () => {
      const onError = vi.fn()
      mockIframe.contentWindow.print.mockImplementation(() => {
        throw new Error('Print failed')
      })

      await expect(
        printURLViaIframe('https://example.com/page.html', { onError })
      ).rejects.toThrow('Failed to print URL content')
      
      expect(onError).toHaveBeenCalled()
    })

    it('should handle missing contentWindow', async () => {
      mockIframe.contentWindow = null
      
      await printURLViaIframe('https://example.com/page.html')
      
      expect(mockIframe.remove).toHaveBeenCalled()
    })

    it('should resolve relative URLs', async () => {
      await printURLViaIframe('/relative/path.html')

      expect(mockIframe.src).toContain('/relative/path.html')
    })

    it('rejects, reports and removes the iframe when the page never loads', async () => {
      vi.useFakeTimers()
      try {
        // The page never fires load or error
        vi.spyOn(document.body, 'appendChild').mockImplementation((node) => node)
        const onError = vi.fn()
        const result = printURLViaIframe('https://example.com/slow', { onError }, 5000).catch(
          (error: unknown) => error
        )
        await vi.advanceTimersByTimeAsync(4999)
        expect(mockIframe.remove).not.toHaveBeenCalled()
        await vi.advanceTimersByTimeAsync(1)

        expect(await result).toMatchObject({ name: 'PrintError', code: 'IFRAME_LOAD_FAILED' })
        expect(onError).toHaveBeenCalledTimes(1)
        expect(mockIframe.remove).toHaveBeenCalled()
        expect(mockIframe.onload).toBeNull()
      } finally {
        vi.useRealTimers()
      }
    })
  })
})
