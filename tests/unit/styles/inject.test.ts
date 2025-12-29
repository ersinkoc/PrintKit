import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import {
  generateStyleId,
  injectPrintStyles,
  removePrintStyles,
  removeAllPrintStyles,
  buildStyleTag,
  buildLinkTag,
  buildLinkTags,
  combineStyles,
  wrapInMediaQuery,
  wrapInPrintMedia,
} from '../../../src/styles/inject'

describe('inject utilities', () => {
  beforeEach(() => {
    document.head.innerHTML = ''
  })

  describe('generateStyleId', () => {
    it('should generate unique IDs', () => {
      const id1 = generateStyleId()
      const id2 = generateStyleId()
      expect(id1).not.toBe(id2)
      expect(id1).toContain('printkit-')
    })
  })

  describe('injectPrintStyles', () => {
    it('should inject style element', () => {
      const id = injectPrintStyles('body { color: red; }')
      const style = document.getElementById(id)
      expect(style).not.toBeNull()
      expect(style?.textContent).toContain('color: red')
    })

    it('should set data-printkit attribute', () => {
      const id = injectPrintStyles('body { }')
      const style = document.getElementById(id)
      expect(style?.getAttribute('data-printkit')).toBe('true')
    })
  })

  describe('removePrintStyles', () => {
    it('should remove injected style', () => {
      const id = injectPrintStyles('body { }')
      expect(document.getElementById(id)).not.toBeNull()
      
      removePrintStyles(id)
      expect(document.getElementById(id)).toBeNull()
    })
  })

  describe('removeAllPrintStyles', () => {
    it('should remove all printkit styles', () => {
      injectPrintStyles('body { }')
      injectPrintStyles('html { }')
      
      const before = document.querySelectorAll('[data-printkit]').length
      expect(before).toBe(2)
      
      removeAllPrintStyles()
      const after = document.querySelectorAll('[data-printkit]').length
      expect(after).toBe(0)
    })
  })

  describe('buildStyleTag', () => {
    it('should build style tag from string', () => {
      const result = buildStyleTag('body { }')
      expect(result).toBe('<style>body { }</style>')
    })

    it('should combine array of styles', () => {
      const result = buildStyleTag(['a { }', 'b { }'])
      expect(result).toContain('a { }')
      expect(result).toContain('b { }')
    })
  })

  describe('buildLinkTag', () => {
    it('should build link tag', () => {
      const result = buildLinkTag('/styles.css')
      expect(result).toContain('rel="stylesheet"')
      expect(result).toContain('href="/styles.css"')
    })
  })

  describe('combineStyles', () => {
    it('should combine multiple style sources', () => {
      const result = combineStyles(['a', ['b', 'c'], undefined, 'd'])
      expect(result).toContain('a')
      expect(result).toContain('b')
      expect(result).toContain('c')
      expect(result).toContain('d')
    })

    it('should handle empty sources', () => {
      const result = combineStyles([undefined, undefined])
      expect(result).toBe('')
    })
  })

  describe('buildLinkTags', () => {
    it('should build multiple link tags', () => {
      const result = buildLinkTags(['/a.css', '/b.css'])
      expect(result).toContain('href="/a.css"')
      expect(result).toContain('href="/b.css"')
    })

    it('should return empty string for empty array', () => {
      const result = buildLinkTags([])
      expect(result).toBe('')
    })
  })

  describe('wrapInMediaQuery', () => {
    it('should wrap styles in media query', () => {
      const result = wrapInMediaQuery('body { color: red; }', 'screen')
      expect(result).toBe('@media screen { body { color: red; } }')
    })

    it('should handle complex media queries', () => {
      const result = wrapInMediaQuery('h1 { font-size: 2em; }', '(min-width: 768px)')
      expect(result).toContain('@media (min-width: 768px)')
    })
  })

  describe('wrapInPrintMedia', () => {
    it('should wrap styles in print media query', () => {
      const result = wrapInPrintMedia('body { color: black; }')
      expect(result).toBe('@media print { body { color: black; } }')
    })
  })

  describe('removePrintStyles edge cases', () => {
    it('should not throw when style does not exist', () => {
      expect(() => removePrintStyles('non-existent-id')).not.toThrow()
    })
  })
})
