import { describe, it, expect, vi } from 'vitest'
import {
  validateHTML,
  isCompleteDocument,
  extractBodyContent,
  extractStyles,
  printHTML,
  wrapInHTMLDocument,
} from '../../../src/print/html'

describe('HTML printing', () => {
  describe('validateHTML', () => {
    it('should not throw for valid HTML', () => {
      expect(() => validateHTML('<p>Test</p>')).not.toThrow()
    })

    it('should throw for empty string', () => {
      expect(() => validateHTML('')).toThrow('HTML content is empty or invalid')
    })

    it('should throw for whitespace only', () => {
      expect(() => validateHTML('   \n\t  ')).toThrow('HTML content is empty')
    })

    it('should throw for null', () => {
      expect(() => validateHTML(null as unknown as string)).toThrow(
        'HTML content is empty or invalid'
      )
    })

    it('should throw for undefined', () => {
      expect(() => validateHTML(undefined as unknown as string)).toThrow(
        'HTML content is empty or invalid'
      )
    })

    it('should throw for non-string', () => {
      expect(() => validateHTML(123 as unknown as string)).toThrow(
        'HTML content is empty or invalid'
      )
    })
  })

  describe('isCompleteDocument', () => {
    it('should return true for doctype', () => {
      expect(isCompleteDocument('<!DOCTYPE html><html></html>')).toBe(true)
    })

    it('should return true for html tag', () => {
      expect(isCompleteDocument('<html><body></body></html>')).toBe(true)
    })

    it('should return true for case-insensitive', () => {
      expect(isCompleteDocument('<!DOCTYPE HTML><HTML></HTML>')).toBe(true)
    })

    it('should return false for fragment', () => {
      expect(isCompleteDocument('<p>Just a paragraph</p>')).toBe(false)
    })

    it('should return false for empty string', () => {
      expect(isCompleteDocument('')).toBe(false)
    })
  })

  describe('extractBodyContent', () => {
    it('should extract body content', () => {
      const html = '<html><head></head><body><p>Content</p></body></html>'
      expect(extractBodyContent(html)).toBe('<p>Content</p>')
    })

    it('should handle body with attributes', () => {
      const html = '<html><body class="main"><p>Content</p></body></html>'
      expect(extractBodyContent(html)).toBe('<p>Content</p>')
    })

    it('should return original if no body tag', () => {
      const html = '<p>Just a fragment</p>'
      expect(extractBodyContent(html)).toBe(html)
    })

    it('should handle multiline content', () => {
      const html = `<html><body>
        <h1>Title</h1>
        <p>Paragraph</p>
      </body></html>`
      const content = extractBodyContent(html)
      expect(content).toContain('<h1>Title</h1>')
      expect(content).toContain('<p>Paragraph</p>')
    })
  })

  describe('extractStyles', () => {
    it('should extract style tags', () => {
      const html = '<html><head><style>body { color: red; }</style></head><body></body></html>'
      const styles = extractStyles(html)
      expect(styles).toContain('body { color: red; }')
    })

    it('should extract multiple style tags', () => {
      const html = `
        <html>
          <head>
            <style>.a { color: red; }</style>
            <style>.b { color: blue; }</style>
          </head>
          <body></body>
        </html>
      `
      const styles = extractStyles(html)
      expect(styles.length).toBe(2)
      expect(styles[0]).toContain('.a { color: red; }')
      expect(styles[1]).toContain('.b { color: blue; }')
    })

    it('should extract stylesheet link tags', () => {
      const html = '<html><head><link rel="stylesheet" href="style.css"></head><body></body></html>'
      const styles = extractStyles(html)
      expect(styles.length).toBe(1)
      expect(styles[0]).toContain('rel="stylesheet"')
    })

    it('should return empty array if no styles', () => {
      const html = '<html><body><p>No styles</p></body></html>'
      const styles = extractStyles(html)
      expect(styles).toEqual([])
    })

    it('should handle style tag with attributes', () => {
      const html = '<html><head><style type="text/css">p { margin: 0; }</style></head></html>'
      const styles = extractStyles(html)
      expect(styles[0]).toContain('p { margin: 0; }')
    })
  })

  describe('printHTML', () => {
    it('should print HTML fragment', async () => {
      await printHTML('<p>Test content</p>')
      // Should not throw
    })

    it('should print complete HTML document', async () => {
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <style>body { font-size: 12pt; }</style>
          </head>
          <body>
            <h1>Title</h1>
            <p>Content</p>
          </body>
        </html>
      `
      await printHTML(html)
    })

    it('should throw for empty HTML', async () => {
      await expect(printHTML('')).rejects.toThrow('HTML content is empty or invalid')
    })

    it('should accept print options', async () => {
      await printHTML('<p>Test</p>', {
        pageSize: 'Letter',
        orientation: 'landscape',
        title: 'Test Document',
      })
    })

    it('should merge styles from document with options', async () => {
      const html =
        '<html><head><style>.doc { color: red; }</style></head><body><p>Test</p></body></html>'
      await printHTML(html, {
        styles: ['.option { color: blue; }'],
      })
    })

    it('should handle options.styles as string', async () => {
      const html =
        '<html><head><style>.doc { color: red; }</style></head><body><p>Test</p></body></html>'
      await printHTML(html, {
        styles: '.option { color: blue; }',
      })
    })

    it('should call onBeforePrint callback', async () => {
      const onBeforePrint = vi.fn()
      await printHTML('<p>Test</p>', { onBeforePrint })
      expect(onBeforePrint).toHaveBeenCalled()
    })

    it('should call onAfterPrint callback', async () => {
      const onAfterPrint = vi.fn()
      await printHTML('<p>Test</p>', { onAfterPrint })
      expect(onAfterPrint).toHaveBeenCalled()
    })
  })

  describe('wrapInHTMLDocument', () => {
    it('should wrap content in HTML document', () => {
      const content = '<p>Test</p>'
      const doc = wrapInHTMLDocument(content)

      expect(doc).toContain('<!DOCTYPE html>')
      expect(doc).toContain('<html>')
      expect(doc).toContain('<head>')
      expect(doc).toContain('<body>')
      expect(doc).toContain(content)
    })

    it('should include default title', () => {
      const doc = wrapInHTMLDocument('<p>Test</p>')
      expect(doc).toContain('<title>Print Document</title>')
    })

    it('should include custom title', () => {
      const doc = wrapInHTMLDocument('<p>Test</p>', 'Custom Title')
      expect(doc).toContain('<title>Custom Title</title>')
    })

    it('should include meta charset', () => {
      const doc = wrapInHTMLDocument('<p>Test</p>')
      expect(doc).toContain('charset="utf-8"')
    })
  })
})
