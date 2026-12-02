import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  DEFAULT_OPTIONS,
  mergeOptions,
  validateOptions,
  getOption,
  resolvePDFScale,
  DEFAULT_PDF_SCALE,
} from '../../../src/core/config'

describe('Config', () => {
  describe('DEFAULT_OPTIONS', () => {
    it('should have correct default values', () => {
      expect(DEFAULT_OPTIONS.pageSize).toBe('A4')
      expect(DEFAULT_OPTIONS.orientation).toBe('portrait')
      expect(DEFAULT_OPTIONS.copyStyles).toBe(true)
      expect(DEFAULT_OPTIONS.removeAfterPrint).toBe(true)
      expect(DEFAULT_OPTIONS.printBackground).toBe(true)
      expect(DEFAULT_OPTIONS.title).toBe('Print Document')
    })
  })

  describe('mergeOptions', () => {
    it('should return defaults when no options provided', () => {
      const defaults = { pageSize: 'A4' as const }
      const result = mergeOptions(defaults)
      expect(result).toEqual(defaults)
    })

    it('should merge options with defaults', () => {
      const defaults = { pageSize: 'A4' as const, orientation: 'portrait' as const }
      const options = { orientation: 'landscape' as const }
      const result = mergeOptions(defaults, options)
      expect(result.pageSize).toBe('A4')
      expect(result.orientation).toBe('landscape')
    })

    it('should override margin when provided', () => {
      const defaults = { margin: '10mm' }
      const options = { margin: '20mm' }
      const result = mergeOptions(defaults, options)
      expect(result.margin).toBe('20mm')
    })

    it('should keep default margin when not provided', () => {
      const defaults = { margin: '10mm' }
      const options = { pageSize: 'Letter' as const }
      const result = mergeOptions(defaults, options)
      expect(result.margin).toBe('10mm')
    })

    it('should merge styles arrays', () => {
      const defaults = { styles: ['body { color: red; }'] }
      const options = { styles: ['p { margin: 0; }'] }
      const result = mergeOptions(defaults, options)
      expect(Array.isArray(result.styles)).toBe(true)
      expect(result.styles).toContain('body { color: red; }')
      expect(result.styles).toContain('p { margin: 0; }')
    })

    it('should merge string styles into array', () => {
      const defaults = { styles: 'body { color: red; }' }
      const options = { styles: 'p { margin: 0; }' }
      const result = mergeOptions(defaults, options)
      expect(Array.isArray(result.styles)).toBe(true)
      expect((result.styles as string[]).length).toBe(2)
    })

    it('should use option styles when no defaults', () => {
      const defaults = {}
      const options = { styles: ['p { margin: 0; }'] }
      const result = mergeOptions(defaults, options)
      expect(result.styles).toEqual(['p { margin: 0; }'])
    })

    it('should use default styles when no options', () => {
      const defaults = { styles: ['body { color: red; }'] }
      const options = {}
      const result = mergeOptions(defaults, options)
      expect(result.styles).toEqual(['body { color: red; }'])
    })

    it('should merge stylesheets arrays', () => {
      const defaults = { styleSheets: ['/style1.css'] }
      const options = { styleSheets: ['/style2.css'] }
      const result = mergeOptions(defaults, options)
      expect(result.styleSheets).toContain('/style1.css')
      expect(result.styleSheets).toContain('/style2.css')
    })

    it('should use option stylesheets when no defaults', () => {
      const defaults = {}
      const options = { styleSheets: ['/style.css'] }
      const result = mergeOptions(defaults, options)
      expect(result.styleSheets).toEqual(['/style.css'])
    })

    it('should use default stylesheets when no options', () => {
      const defaults = { styleSheets: ['/style.css'] }
      const options = {}
      const result = mergeOptions(defaults, options)
      expect(result.styleSheets).toEqual(['/style.css'])
    })
  })

  describe('validateOptions', () => {
    let consoleSpy: any

    beforeEach(() => {
      consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    })

    afterEach(() => {
      consoleSpy.mockRestore()
    })

    it('should not warn for valid options', () => {
      validateOptions({
        pageSize: 'A4',
        orientation: 'portrait',
        margin: 10,
      })
      expect(consoleSpy).not.toHaveBeenCalled()
    })

    it('should warn for invalid page size', () => {
      validateOptions({ pageSize: 'InvalidSize' as any })
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Invalid page size'))
    })

    it('should not warn for valid page sizes', () => {
      const validSizes = ['A3', 'A4', 'A5', 'Letter', 'Legal', 'Tabloid']
      for (const size of validSizes) {
        consoleSpy.mockClear()
        validateOptions({ pageSize: size as any })
        expect(consoleSpy).not.toHaveBeenCalled()
      }
    })

    it('should warn for custom page size without width', () => {
      validateOptions({ pageSize: { height: 100 } as any })
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('width and height'))
    })

    it('should warn for custom page size without height', () => {
      validateOptions({ pageSize: { width: 100 } as any })
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('width and height'))
    })

    it('should not warn for valid custom page size', () => {
      validateOptions({ pageSize: { width: 100, height: 200 } })
      expect(consoleSpy).not.toHaveBeenCalled()
    })

    it('should warn for invalid orientation', () => {
      validateOptions({ orientation: 'diagonal' as any })
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Invalid orientation'))
    })

    it('should warn for negative margin', () => {
      validateOptions({ margin: -10 })
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('negative'))
    })

    it('should not warn for valid margin', () => {
      validateOptions({ margin: 10 })
      expect(consoleSpy).not.toHaveBeenCalled()
    })

    it('should handle undefined options gracefully', () => {
      expect(() => validateOptions({})).not.toThrow()
    })
  })

  describe('getOption', () => {
    it('should return option value when present', () => {
      const options = { pageSize: 'Letter' as const }
      const result = getOption(options, 'pageSize', 'A4')
      expect(result).toBe('Letter')
    })

    it('should return default value when option is undefined', () => {
      const options = {}
      const result = getOption(options, 'pageSize', 'A4')
      expect(result).toBe('A4')
    })

    it('should return default value when options is undefined', () => {
      const result = getOption(undefined, 'pageSize', 'A4')
      expect(result).toBe('A4')
    })

    it('should handle boolean options', () => {
      const options = { copyStyles: false }
      const result = getOption(options, 'copyStyles', true)
      expect(result).toBe(false)
    })

    it('should handle string options', () => {
      const options = { title: 'My Document' }
      const result = getOption(options, 'title', 'Default')
      expect(result).toBe('My Document')
    })
  })

  describe('resolvePDFScale', () => {
    it('keeps a positive finite scale and replaces anything else with the default', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
      try {
        expect(resolvePDFScale(undefined)).toBe(DEFAULT_PDF_SCALE)
        expect(resolvePDFScale(3)).toBe(3)
        expect(warn).not.toHaveBeenCalled()
        for (const scale of [0, -2, Number.NaN, Infinity, '2' as unknown as number]) {
          expect(resolvePDFScale(scale)).toBe(DEFAULT_PDF_SCALE)
        }
        expect(warn).toHaveBeenCalledTimes(5)
        expect(warn).toHaveBeenCalledWith('Invalid scale: -2. Using default.')
      } finally {
        warn.mockRestore()
      }
    })
  })
})
