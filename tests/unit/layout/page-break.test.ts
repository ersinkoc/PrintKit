import { describe, it, expect } from 'vitest'
import {
  BREAK_BEFORE_CLASS,
  BREAK_AFTER_CLASS,
  AVOID_BREAK_CLASS,
  pageBreak,
  avoidBreak,
  breakBefore,
  breakAfter,
  buildPageBreakCSS,
  buildPageBreakSelectorsCSS,
  calculatePages,
} from '../../../src/layout/page-break'

describe('page-break utilities', () => {
  describe('constants', () => {
    it('should export correct class names', () => {
      expect(BREAK_BEFORE_CLASS).toBe('print-break-before')
      expect(BREAK_AFTER_CLASS).toBe('print-break-after')
      expect(AVOID_BREAK_CLASS).toBe('print-avoid-break')
    })
  })

  describe('pageBreak', () => {
    it('should create a page break element', () => {
      const element = pageBreak()
      expect(element.tagName).toBe('DIV')
      expect(element.classList.contains(BREAK_BEFORE_CLASS)).toBe(true)
      expect(element.style.pageBreakBefore).toBe('always')
    })
  })

  describe('avoidBreak', () => {
    it('should add avoid break class', () => {
      const div = document.createElement('div')
      avoidBreak(div)
      expect(div.classList.contains(AVOID_BREAK_CLASS)).toBe(true)
    })
  })

  describe('breakBefore', () => {
    it('should add break before class', () => {
      const div = document.createElement('div')
      breakBefore(div)
      expect(div.classList.contains(BREAK_BEFORE_CLASS)).toBe(true)
    })
  })

  describe('breakAfter', () => {
    it('should add break after class', () => {
      const div = document.createElement('div')
      breakAfter(div)
      expect(div.classList.contains(BREAK_AFTER_CLASS)).toBe(true)
    })
  })

  describe('buildPageBreakCSS', () => {
    it('should build CSS for page break classes', () => {
      const css = buildPageBreakCSS()
      expect(css).toContain('@media print')
      expect(css).toContain(BREAK_BEFORE_CLASS)
      expect(css).toContain(BREAK_AFTER_CLASS)
      expect(css).toContain(AVOID_BREAK_CLASS)
      expect(css).toContain('page-break-before')
    })
  })

  describe('buildPageBreakSelectorsCSS', () => {
    it('should build CSS for custom selectors', () => {
      const css = buildPageBreakSelectorsCSS({
        pageBreakBefore: '.chapter-title',
        avoidBreakInside: '.card',
      })
      expect(css).toContain('.chapter-title')
      expect(css).toContain('.card')
      expect(css).toContain('page-break-before')
      expect(css).toContain('page-break-inside: avoid')
    })

    it('should return empty string for no options', () => {
      const css = buildPageBreakSelectorsCSS({})
      expect(css.trim()).toBe('')
    })

    it('should build CSS for pageBreakAfter selector', () => {
      const css = buildPageBreakSelectorsCSS({
        pageBreakAfter: '.section-end',
      })
      expect(css).toContain('.section-end')
      expect(css).toContain('page-break-after: always')
      expect(css).toContain('break-after: page')
    })

    it('should build CSS for all selectors combined', () => {
      const css = buildPageBreakSelectorsCSS({
        pageBreakBefore: '.chapter',
        pageBreakAfter: '.section',
        avoidBreakInside: '.figure',
      })
      expect(css).toContain('.chapter')
      expect(css).toContain('.section')
      expect(css).toContain('.figure')
      expect(css).toContain('page-break-before')
      expect(css).toContain('page-break-after')
      expect(css).toContain('page-break-inside: avoid')
    })

    it('should handle only pageBreakBefore', () => {
      const css = buildPageBreakSelectorsCSS({
        pageBreakBefore: 'h1',
      })
      expect(css).toContain('h1')
      expect(css).toContain('page-break-before: always')
      expect(css).not.toContain('page-break-after: always')
    })

    it('should handle only avoidBreakInside', () => {
      const css = buildPageBreakSelectorsCSS({
        avoidBreakInside: 'table',
      })
      expect(css).toContain('table')
      expect(css).toContain('break-inside: avoid')
    })
  })

  describe('calculatePages', () => {
    it('should calculate page count', () => {
      const pages = calculatePages(1000, 297, 20, 20) // A4 height in mm
      expect(pages).toBeGreaterThan(0)
    })

    it('should return 1 for small content', () => {
      const pages = calculatePages(100, 297, 20, 20)
      expect(pages).toBe(1)
    })

    it('should return 1 for zero available height', () => {
      const pages = calculatePages(100, 40, 20, 20) // margins equal page height
      expect(pages).toBe(1)
    })
  })
})
