import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { isPrintSupported, isPDFSupported, isBrowser, isPageRuleSupported } from '../../../src/utils/detect'

describe('detect utilities', () => {
  describe('isPrintSupported', () => {
    it('should return true when window.print is available', () => {
      expect(isPrintSupported()).toBe(true)
    })

    it('should return false when window is undefined', () => {
      const originalWindow = globalThis.window
      // @ts-expect-error - testing undefined window
      delete globalThis.window
      expect(isPrintSupported()).toBe(false)
      globalThis.window = originalWindow
    })
  })

  describe('isPDFSupported', () => {
    it('should return true when Canvas API is available', () => {
      expect(isPDFSupported()).toBe(true)
    })

    it('should return false when document is undefined', () => {
      const originalDocument = globalThis.document
      // @ts-expect-error - testing undefined document
      delete globalThis.document
      expect(isPDFSupported()).toBe(false)
      globalThis.document = originalDocument
    })
  })

  describe('isBrowser', () => {
    it('should return true in browser environment', () => {
      expect(isBrowser()).toBe(true)
    })
  })

  describe('isPageRuleSupported', () => {
    it('should check @page rule support', () => {
      // This test depends on the browser/jsdom implementation
      const result = isPageRuleSupported()
      expect(typeof result).toBe('boolean')
    })

    it('should return false when not in browser', () => {
      const originalWindow = globalThis.window
      // @ts-expect-error - testing undefined window
      delete globalThis.window
      expect(isPageRuleSupported()).toBe(false)
      globalThis.window = originalWindow
    })
  })

  describe('isPDFSupported edge cases', () => {
    it('should handle canvas getContext failure', () => {
      const originalGetContext = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = () => null
      
      expect(isPDFSupported()).toBe(false)
      
      HTMLCanvasElement.prototype.getContext = originalGetContext
    })

    it('should handle canvas creation error', () => {
      const originalCreateElement = document.createElement.bind(document)
      vi.spyOn(document, 'createElement').mockImplementation((tag) => {
        if (tag === 'canvas') {
          throw new Error('Canvas not supported')
        }
        return originalCreateElement(tag)
      })
      
      expect(isPDFSupported()).toBe(false)
      
      vi.restoreAllMocks()
    })
  })

  describe('isPrintSupported edge cases', () => {
    it('should return false when window.print is not a function', () => {
      const originalPrint = window.print
      // @ts-expect-error - testing non-function print
      window.print = 'not a function'
      
      expect(isPrintSupported()).toBe(false)
      
      window.print = originalPrint
    })

    it('should return false when document is undefined', () => {
      const originalDocument = globalThis.document
      // @ts-expect-error - testing undefined document
      delete globalThis.document
      
      expect(isPrintSupported()).toBe(false)
      
      globalThis.document = originalDocument
    })
  })
})
