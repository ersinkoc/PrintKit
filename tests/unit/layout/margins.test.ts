import { describe, it, expect } from 'vitest'
import {
  normalizeMargins,
  buildMarginCSS,
  buildBodyMarginCSS,
  getMarginsInPixels,
} from '../../../src/layout/margins'

describe('margins utilities', () => {
  describe('normalizeMargins', () => {
    it('should use default margins when undefined', () => {
      const margins = normalizeMargins()
      expect(margins.top).toBe('10mm')
      expect(margins.right).toBe('10mm')
      expect(margins.bottom).toBe('10mm')
      expect(margins.left).toBe('10mm')
    })

    it('should apply uniform margin from number', () => {
      const margins = normalizeMargins(20)
      expect(margins.top).toBe('20mm')
      expect(margins.right).toBe('20mm')
      expect(margins.bottom).toBe('20mm')
      expect(margins.left).toBe('20mm')
    })

    it('should use individual margins', () => {
      const margins = normalizeMargins({
        top: 10,
        right: 20,
        bottom: 30,
        left: 40,
      })
      expect(margins.top).toBe('10mm')
      expect(margins.right).toBe('20mm')
      expect(margins.bottom).toBe('30mm')
      expect(margins.left).toBe('40mm')
    })

    it('should use default for missing margins', () => {
      const margins = normalizeMargins({ top: 20 })
      expect(margins.top).toBe('20mm')
      expect(margins.right).toBe('10mm')
    })

    it('should preserve string units', () => {
      const margins = normalizeMargins({ top: '1in' })
      expect(margins.top).toBe('1in')
    })
  })

  describe('buildMarginCSS', () => {
    it('should build @page margin CSS', () => {
      const css = buildMarginCSS(20)
      expect(css).toContain('@page')
      expect(css).toContain('margin:')
    })
  })

  describe('buildBodyMarginCSS', () => {
    it('should build body padding CSS', () => {
      const css = buildBodyMarginCSS(20)
      expect(css).toContain('body')
      expect(css).toContain('padding:')
    })
  })

  describe('getMarginsInPixels', () => {
    it('should convert mm to pixels', () => {
      const pixels = getMarginsInPixels(25.4) // 1 inch = 25.4mm
      expect(pixels.top).toBe(96) // 96 DPI
    })

    it('should handle different units', () => {
      const pixels = getMarginsInPixels({ top: '1in' })
      expect(pixels.top).toBe(96)
    })

    it('should handle cm unit', () => {
      const pixels = getMarginsInPixels({ top: '2.54cm' }) // 1 inch = 2.54cm
      expect(pixels.top).toBe(96)
    })

    it('should handle pt unit', () => {
      const pixels = getMarginsInPixels({ top: '72pt' }) // 72pt = 1 inch
      expect(pixels.top).toBe(96)
    })

    it('should handle px unit as default', () => {
      const pixels = getMarginsInPixels({ top: '50px' })
      expect(pixels.top).toBe(50)
    })

    it('should handle numeric string without unit', () => {
      const pixels = getMarginsInPixels({ top: '25.4' }) // defaults to mm
      expect(pixels.top).toBe(96)
    })

    it('should handle custom DPI', () => {
      const pixels = getMarginsInPixels(25.4, 72) // 72 DPI
      expect(pixels.top).toBe(72)
    })
  })

  describe('normalizeMargins with partial object', () => {
    it('should fill missing margins with defaults', () => {
      const margins = normalizeMargins({ top: 5 })
      expect(margins.top).toBe('5mm')
      expect(margins.right).toBe('10mm')
      expect(margins.bottom).toBe('10mm')
      expect(margins.left).toBe('10mm')
    })

    it('should handle object with only bottom and left', () => {
      const margins = normalizeMargins({ bottom: 15, left: 20 })
      expect(margins.top).toBe('10mm')
      expect(margins.right).toBe('10mm')
      expect(margins.bottom).toBe('15mm')
      expect(margins.left).toBe('20mm')
    })
  })
})

describe('single string margin', () => {
  it('applies a CSS length string to all four sides', () => {
    expect(normalizeMargins('20mm')).toEqual({
      top: '20mm',
      right: '20mm',
      bottom: '20mm',
      left: '20mm',
    })
    expect(normalizeMargins('1in')).toEqual({
      top: '1in',
      right: '1in',
      bottom: '1in',
      left: '1in',
    })
    expect(getMarginsInPixels('1in')).toEqual({ top: 96, right: 96, bottom: 96, left: 96 })
  })
})
