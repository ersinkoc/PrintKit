import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import {
  copyLinkedStylesheets,
  copyInlineStyles,
  copyPageStyles,
  buildCopiedStylesHTML,
  getComputedStylesCSS,
  inlineComputedStyles,
  inlineAllStyles,
} from '../../../src/styles/copy'

describe('Style copying utilities', () => {
  beforeEach(() => {
    // Clean up any existing styles
    document.head.innerHTML = ''
  })

  afterEach(() => {
    document.head.innerHTML = ''
    document.body.innerHTML = ''
  })

  describe('copyLinkedStylesheets', () => {
    it('should return empty array when no linked stylesheets', () => {
      const links = copyLinkedStylesheets()
      
      expect(links).toEqual([])
    })

    it('should copy linked stylesheet hrefs', () => {
      const link1 = document.createElement('link')
      link1.rel = 'stylesheet'
      link1.href = 'https://example.com/styles.css'
      document.head.appendChild(link1)

      const link2 = document.createElement('link')
      link2.rel = 'stylesheet'
      link2.href = '/local/styles.css'
      document.head.appendChild(link2)

      const links = copyLinkedStylesheets()
      
      expect(links.length).toBe(2)
      expect(links[0]).toContain('href="https://example.com/styles.css"')
      expect(links[1]).toContain('rel="stylesheet"')
    })

    it('should ignore non-stylesheet links', () => {
      const link = document.createElement('link')
      link.rel = 'icon'
      link.href = '/favicon.ico'
      document.head.appendChild(link)

      const links = copyLinkedStylesheets()
      
      expect(links.length).toBe(0)
    })

    it('should ignore links without href', () => {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      document.head.appendChild(link)

      const links = copyLinkedStylesheets()
      
      expect(links.length).toBe(0)
    })
  })

  describe('copyInlineStyles', () => {
    it('should return empty array when no inline styles', () => {
      const styles = copyInlineStyles()
      
      expect(styles).toEqual([])
    })

    it('should copy inline style content', () => {
      const style = document.createElement('style')
      style.textContent = 'body { color: red; }'
      document.head.appendChild(style)

      const styles = copyInlineStyles()
      
      expect(styles.length).toBe(1)
      expect(styles[0]).toContain('body { color: red; }')
    })

    it('should copy multiple inline styles', () => {
      const style1 = document.createElement('style')
      style1.textContent = '.class1 { color: blue; }'
      document.head.appendChild(style1)

      const style2 = document.createElement('style')
      style2.textContent = '.class2 { color: green; }'
      document.head.appendChild(style2)

      const styles = copyInlineStyles()
      
      expect(styles.length).toBe(2)
    })

    it('should skip PrintKit injected styles', () => {
      const style = document.createElement('style')
      style.textContent = '.printkit-internal { display: none; }'
      style.setAttribute('data-printkit', 'true')
      document.head.appendChild(style)

      const styles = copyInlineStyles()
      
      expect(styles.length).toBe(0)
    })

    it('should skip styles with empty content', () => {
      const style = document.createElement('style')
      style.textContent = ''
      document.head.appendChild(style)

      const styles = copyInlineStyles()
      
      expect(styles.length).toBe(0)
    })
  })

  describe('copyPageStyles', () => {
    it('should combine linked and inline styles', () => {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = '/styles.css'
      document.head.appendChild(link)

      const style = document.createElement('style')
      style.textContent = 'body { margin: 0; }'
      document.head.appendChild(style)

      const styles = copyPageStyles()
      
      expect(styles.length).toBe(2)
    })
  })

  describe('buildCopiedStylesHTML', () => {
    it('should return combined HTML string', () => {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = '/styles.css'
      document.head.appendChild(link)

      const style = document.createElement('style')
      style.textContent = 'body { margin: 0; }'
      document.head.appendChild(style)

      const html = buildCopiedStylesHTML()
      
      expect(html).toContain('href=')
      expect(html).toContain('body { margin: 0; }')
    })

    it('should return empty string when no styles', () => {
      const html = buildCopiedStylesHTML()
      
      expect(html).toBe('')
    })
  })

  describe('getComputedStylesCSS', () => {
    it('should return computed styles as CSS string', () => {
      const element = document.createElement('div')
      element.style.color = 'red'
      element.style.fontSize = '16px'
      document.body.appendChild(element)

      const css = getComputedStylesCSS(element)
      
      expect(css).toContain('color')
      
      element.remove()
    })

    it('should handle element with no styles', () => {
      const element = document.createElement('div')
      document.body.appendChild(element)

      const css = getComputedStylesCSS(element)
      
      expect(typeof css).toBe('string')
      
      element.remove()
    })
  })

  describe('inlineComputedStyles', () => {
    it('should apply computed styles inline', () => {
      const element = document.createElement('div')
      element.className = 'test-class'
      document.body.appendChild(element)

      // Add a style rule
      const style = document.createElement('style')
      style.textContent = '.test-class { color: blue; font-size: 20px; }'
      document.head.appendChild(style)

      inlineComputedStyles(element)
      
      // The element should now have inline styles
      expect(element.style.length).toBeGreaterThan(0)
      
      element.remove()
    })
  })

  describe('inlineAllStyles', () => {
    it('should apply styles to element and all children', () => {
      const parent = document.createElement('div')
      parent.className = 'parent'
      
      const child1 = document.createElement('span')
      child1.className = 'child'
      parent.appendChild(child1)
      
      const child2 = document.createElement('p')
      child2.className = 'child'
      parent.appendChild(child2)
      
      document.body.appendChild(parent)

      const style = document.createElement('style')
      style.textContent = `
        .parent { color: red; }
        .child { font-weight: bold; }
      `
      document.head.appendChild(style)

      inlineAllStyles(parent)
      
      // All elements should have inline styles
      expect(parent.style.length).toBeGreaterThan(0)
      expect(child1.style.length).toBeGreaterThan(0)
      expect(child2.style.length).toBeGreaterThan(0)
      
      parent.remove()
    })

    it('should handle deeply nested elements', () => {
      const root = document.createElement('div')
      const level1 = document.createElement('div')
      const level2 = document.createElement('div')
      const level3 = document.createElement('span')
      
      level2.appendChild(level3)
      level1.appendChild(level2)
      root.appendChild(level1)
      document.body.appendChild(root)

      expect(() => inlineAllStyles(root)).not.toThrow()
      
      root.remove()
    })

    it('should skip non-HTMLElement children', () => {
      const parent = document.createElement('div')
      parent.innerHTML = 'Text content <span>with span</span>'
      document.body.appendChild(parent)

      expect(() => inlineAllStyles(parent)).not.toThrow()
      
      parent.remove()
    })
  })
})
