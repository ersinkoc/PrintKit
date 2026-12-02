import { describe, it, expect } from 'vitest'
import {
  PAGE_SIZES,
  normalizeUnit,
  isPageSizeName,
  getPageDimensions,
  buildPageCSS,
  getPagePixelDimensions,
} from '../../../src/layout/page-size'
import type { PageSize } from '../../../src/types'

describe('page-size utilities', () => {
  describe('PAGE_SIZES', () => {
    it('should have all standard sizes', () => {
      expect(PAGE_SIZES).toHaveProperty('A3')
      expect(PAGE_SIZES).toHaveProperty('A4')
      expect(PAGE_SIZES).toHaveProperty('A5')
      expect(PAGE_SIZES).toHaveProperty('Letter')
      expect(PAGE_SIZES).toHaveProperty('Legal')
      expect(PAGE_SIZES).toHaveProperty('Tabloid')
    })

    it('should have correct A4 dimensions', () => {
      expect(PAGE_SIZES.A4).toEqual({ width: '210mm', height: '297mm' })
    })
  })

  describe('normalizeUnit', () => {
    it('should add mm to numbers', () => {
      expect(normalizeUnit(100)).toBe('100mm')
    })

    it('should return string with unit as is', () => {
      expect(normalizeUnit('10cm')).toBe('10cm')
      expect(normalizeUnit('1in')).toBe('1in')
    })

    it('should add mm to number strings without unit', () => {
      expect(normalizeUnit('100')).toBe('100mm')
    })

    it('should return 0mm for undefined', () => {
      expect(normalizeUnit(undefined)).toBe('0mm')
    })
  })

  describe('isPageSizeName', () => {
    it('should return true for valid size names', () => {
      expect(isPageSizeName('A4')).toBe(true)
      expect(isPageSizeName('Letter')).toBe(true)
    })

    it('should return false for custom sizes', () => {
      expect(isPageSizeName({ width: 100, height: 200 })).toBe(false)
    })
  })

  describe('getPageDimensions', () => {
    it('should return dimensions for A4 portrait', () => {
      const dims = getPageDimensions('A4', 'portrait')
      expect(dims).toEqual({ width: '210mm', height: '297mm' })
    })

    it('should swap dimensions for landscape', () => {
      const dims = getPageDimensions('A4', 'landscape')
      expect(dims).toEqual({ width: '297mm', height: '210mm' })
    })

    it('should handle custom size', () => {
      const dims = getPageDimensions({ width: 200, height: 300 })
      expect(dims).toEqual({ width: '200mm', height: '300mm' })
    })

    it('falls back to A4 for an unknown size name', () => {
      for (const name of ['a4', 'B5', 'toString']) {
        const size = name as unknown as PageSize
        expect(isPageSizeName(size)).toBe(false)
        expect(getPageDimensions(size)).toEqual({ width: '210mm', height: '297mm' })
        expect(getPagePixelDimensions(size)).toEqual({ width: 794, height: 1123 })
        expect(buildPageCSS(size)).toContain('size: 210mm 297mm')
      }
    })

    it('falls back to A4 for a custom size missing a side', () => {
      expect(getPageDimensions({ width: 100 } as unknown as PageSize)).toEqual({
        width: '210mm',
        height: '297mm',
      })
      expect(getPageDimensions({ height: 50 } as unknown as PageSize, 'landscape')).toEqual({
        width: '297mm',
        height: '210mm',
      })
    })
  })

  describe('buildPageCSS', () => {
    it('should build @page CSS rule', () => {
      const css = buildPageCSS('A4', 'portrait')
      expect(css).toContain('@page')
      expect(css).toContain('210mm')
      expect(css).toContain('297mm')
    })
  })

  describe('getPagePixelDimensions', () => {
    it('should convert mm to pixels', () => {
      const dims = getPagePixelDimensions('A4', 'portrait')
      expect(dims.width).toBeGreaterThan(0)
      expect(dims.height).toBeGreaterThan(dims.width)
    })

    it('should swap for landscape', () => {
      const portrait = getPagePixelDimensions('A4', 'portrait')
      const landscape = getPagePixelDimensions('A4', 'landscape')
      expect(landscape.width).toBe(portrait.height)
      expect(landscape.height).toBe(portrait.width)
    })

    it('should handle cm unit', () => {
      const dims = getPagePixelDimensions({ width: '21cm', height: '29.7cm' }, 'portrait')
      expect(dims.width).toBeGreaterThan(0)
      expect(dims.height).toBeGreaterThan(dims.width)
    })

    it('should handle pt unit', () => {
      const dims = getPagePixelDimensions({ width: '612pt', height: '792pt' }, 'portrait')
      expect(dims.width).toBeGreaterThan(0)
      expect(dims.height).toBeGreaterThan(dims.width)
    })

    it('should handle px unit (default)', () => {
      const dims = getPagePixelDimensions({ width: '800px', height: '600px' }, 'portrait')
      expect(dims.width).toBe(800)
      expect(dims.height).toBe(600)
    })

    it('should handle custom DPI', () => {
      const dims72 = getPagePixelDimensions('A4', 'portrait', 72)
      const dims96 = getPagePixelDimensions('A4', 'portrait', 96)
      expect(dims96.width).toBeGreaterThan(dims72.width)
    })

    it('should handle custom size with numeric values', () => {
      const dims = getPagePixelDimensions({ width: 100, height: 200 }, 'portrait')
      expect(dims.width).toBeGreaterThan(0)
      expect(dims.height).toBeGreaterThan(dims.width)
    })
  })

  describe('getPageDimensions with custom sizes', () => {
    it('should handle custom size with string units', () => {
      const dims = getPageDimensions({ width: '8in', height: '10in' }, 'portrait')
      expect(dims.width).toBe('8in')
      expect(dims.height).toBe('10in')
    })

    it('should swap custom dimensions for landscape', () => {
      const dims = getPageDimensions({ width: '100mm', height: '200mm' }, 'landscape')
      expect(dims.width).toBe('200mm')
      expect(dims.height).toBe('100mm')
    })
  })
})
