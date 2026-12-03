import { describe, it, expect } from 'vitest'
import {
  createPageInfo,
  replacePlaceholders,
  renderHeaderFooter,
  buildHeaderHTML,
  buildFooterHTML,
  buildHeaderFooterCSS,
  buildPageNumberCSS,
} from '../../../src/layout/header-footer'

describe('header-footer utilities', () => {
  describe('createPageInfo', () => {
    it('should create page info object', () => {
      const info = createPageInfo(1, 10, 'Test Document')
      expect(info.pageNumber).toBe(1)
      expect(info.totalPages).toBe(10)
      expect(info.title).toBe('Test Document')
      expect(info.date).toBeInstanceOf(Date)
    })
  })

  describe('replacePlaceholders', () => {
    it('should replace {page} placeholder', () => {
      const info = createPageInfo(5, 10, 'Test')
      const result = replacePlaceholders('Page {page}', info)
      expect(result).toBe('Page 5')
    })

    it('should replace {pages} placeholder', () => {
      const info = createPageInfo(5, 10, 'Test')
      const result = replacePlaceholders('of {pages}', info)
      expect(result).toBe('of 10')
    })

    it('should replace {title} placeholder', () => {
      const info = createPageInfo(1, 1, 'My Document')
      const result = replacePlaceholders('{title}', info)
      expect(result).toBe('My Document')
    })

    it('should replace multiple placeholders', () => {
      const info = createPageInfo(3, 5, 'Report')
      const result = replacePlaceholders('{title} - Page {page} of {pages}', info)
      expect(result).toBe('Report - Page 3 of 5')
    })

    it('keeps $ sequences in the title as text', () => {
      const info = createPageInfo(1, 1, "Q1 $& $' $` $$")
      expect(replacePlaceholders('[{title}]', info)).toBe("[Q1 $& $' $` $$]")
      // the escaped title ('$&amp;') is not read as a replacement pattern either
      expect(renderHeaderFooter('<b>{title}</b>', createPageInfo(1, 1, 'Price $& total'))).toBe(
        '<b>Price $&amp; total</b>'
      )
    })
  })

  describe('renderHeaderFooter', () => {
    it('should return empty string for undefined template', () => {
      const info = createPageInfo(1, 1, 'Test')
      const result = renderHeaderFooter(undefined, info)
      expect(result).toBe('')
    })

    it('should process string template', () => {
      const info = createPageInfo(1, 5, 'Test')
      const result = renderHeaderFooter('Page {page}', info)
      expect(result).toBe('Page 1')
    })

    it('should call function template', () => {
      const info = createPageInfo(2, 10, 'Test')
      const fn = (i: typeof info) => `Custom ${i.pageNumber}/${i.totalPages}`
      const result = renderHeaderFooter(fn, info)
      expect(result).toBe('Custom 2/10')
    })
  })

  describe('buildHeaderHTML', () => {
    it('should return empty string for empty content', () => {
      const result = buildHeaderHTML('')
      expect(result).toBe('')
    })

    it('should wrap content in header tag', () => {
      const result = buildHeaderHTML('<div>Header</div>')
      expect(result).toContain('<header')
      expect(result).toContain('Header')
      expect(result).toContain('</header>')
    })
  })

  describe('buildFooterHTML', () => {
    it('should return empty string for empty content', () => {
      const result = buildFooterHTML('')
      expect(result).toBe('')
    })

    it('should wrap content in footer tag', () => {
      const result = buildFooterHTML('<div>Footer</div>')
      expect(result).toContain('<footer')
      expect(result).toContain('Footer')
      expect(result).toContain('</footer>')
    })

    it('should apply fixed positioning when fixed option is true', () => {
      const result = buildFooterHTML('<div>Fixed Footer</div>', { fixed: true })
      expect(result).toContain('position: fixed')
      expect(result).toContain('bottom: 0')
    })
  })

  describe('buildHeaderHTML with fixed option', () => {
    it('should apply fixed positioning when fixed option is true', () => {
      const result = buildHeaderHTML('<div>Fixed Header</div>', { fixed: true })
      expect(result).toContain('position: fixed')
      expect(result).toContain('top: 0')
    })

    it('should not apply fixed positioning when fixed is false', () => {
      const result = buildHeaderHTML('<div>Normal Header</div>', { fixed: false })
      expect(result).not.toContain('position: fixed')
    })
  })

  describe('buildHeaderFooterCSS', () => {
    it('should return CSS for header and footer', () => {
      const css = buildHeaderFooterCSS()
      expect(css).toContain('@media print')
      expect(css).toContain('.print-header')
      expect(css).toContain('.print-footer')
      expect(css).toContain('page-break-after: avoid')
      expect(css).toContain('page-break-before: avoid')
    })
  })

  describe('buildPageNumberCSS', () => {
    it('should return CSS for page numbering', () => {
      const css = buildPageNumberCSS()
      expect(css).toContain('@page')
      expect(css).toContain('@bottom-center')
      expect(css).toContain('counter(page)')
      expect(css).toContain('counter(pages)')
    })
  })

  describe('replacePlaceholders with date and time', () => {
    it('should replace {date} placeholder', () => {
      const date = new Date('2024-01-15')
      const info = createPageInfo(1, 1, 'Test', date)
      const result = replacePlaceholders('{date}', info)
      expect(result).toBe(date.toLocaleDateString())
    })

    it('should replace {time} placeholder', () => {
      const date = new Date('2024-01-15T10:30:00')
      const info = createPageInfo(1, 1, 'Test', date)
      const result = replacePlaceholders('{time}', info)
      expect(result).toBe(date.toLocaleTimeString())
    })
  })
})
