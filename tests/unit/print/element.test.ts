import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  buildPrintDocument,
  buildPrintHTML,
  printContent,
  printElement,
  getPageDimensionsFromOptions,
  DEFAULT_PRINT_OPTIONS,
} from '../../../src/print/element'
import { PrintError } from '../../../src/errors'

describe('element printing utilities', () => {
  let container: HTMLDivElement

  beforeEach(() => {
    container = document.createElement('div')
    container.id = 'test-content'
    container.innerHTML = '<p>Test content</p>'
    document.body.appendChild(container)
  })

  afterEach(() => {
    container.remove()
  })

  describe('DEFAULT_PRINT_OPTIONS', () => {
    it('should have correct defaults', () => {
      expect(DEFAULT_PRINT_OPTIONS.pageSize).toBe('A4')
      expect(DEFAULT_PRINT_OPTIONS.orientation).toBe('portrait')
      expect(DEFAULT_PRINT_OPTIONS.copyStyles).toBe(true)
      expect(DEFAULT_PRINT_OPTIONS.removeAfterPrint).toBe(true)
      expect(DEFAULT_PRINT_OPTIONS.printBackground).toBe(true)
    })
  })

  describe('buildPrintDocument', () => {
    it('should build document with content', () => {
      const doc = buildPrintDocument('<div>Hello</div>')
      expect(doc.content).toContain('Hello')
      expect(doc.styles).toBeDefined()
    })

    it('should include header and footer', () => {
      const doc = buildPrintDocument('<div>Content</div>', {
        header: 'Header Text',
        footer: 'Footer Text',
      })
      expect(doc.header).toBe('Header Text')
      expect(doc.footer).toBe('Footer Text')
    })

    it('should handle function headers/footers', () => {
      const doc = buildPrintDocument('<div>Content</div>', {
        header: (info) => `Page ${info.pageNumber}`,
        footer: (info) => `Total: ${info.totalPages}`,
      })
      expect(doc.header).toBe('Page 1')
      expect(doc.footer).toBe('Total: 1')
    })

    it('should use custom page size', () => {
      const doc = buildPrintDocument('<div>Content</div>', {
        pageSize: 'Letter',
        orientation: 'landscape',
      })
      expect(doc.pageSize.width).toBeDefined()
    })

    it('should include custom styles', () => {
      const doc = buildPrintDocument('<div>Content</div>', {
        styles: '.custom { color: red; }',
      })
      expect(doc.styles).toContain('.custom')
    })

    it('should include array of styles', () => {
      const doc = buildPrintDocument('<div>Content</div>', {
        styles: ['.a { }', '.b { }'],
      })
      expect(doc.styles).toContain('.a')
      expect(doc.styles).toContain('.b')
    })

    it('should set document title', () => {
      const doc = buildPrintDocument('<div>Content</div>', {
        title: 'Custom Title',
      })
      expect(doc.title).toBe('Custom Title')
    })

    it('should use default title when not provided', () => {
      const doc = buildPrintDocument('<div>Content</div>')
      expect(doc.title).toBe('Print Document')
    })
  })

  describe('buildPrintHTML', () => {
    it('should build complete HTML document', () => {
      const doc = buildPrintDocument('<div>Hello</div>')
      const html = buildPrintHTML(doc)
      
      expect(html).toContain('<!DOCTYPE html>')
      expect(html).toContain('<html>')
      expect(html).toContain('Hello')
    })

    it('should include external stylesheets', () => {
      const doc = buildPrintDocument('<div>Content</div>')
      const html = buildPrintHTML(doc, {
        styleSheets: ['/style.css', '/other.css'],
      })
      
      expect(html).toContain('/style.css')
      expect(html).toContain('/other.css')
    })

    it('should skip copying styles when copyStyles is false', () => {
      const doc = buildPrintDocument('<div>Content</div>')
      const html = buildPrintHTML(doc, {
        copyStyles: false,
      })
      
      expect(html).toContain('<!DOCTYPE html>')
    })

    it('should include header and footer HTML', () => {
      const doc = buildPrintDocument('<div>Content</div>', {
        header: 'Header Content',
        footer: 'Footer Content',
      })
      const html = buildPrintHTML(doc)
      
      expect(html).toContain('Header Content')
      expect(html).toContain('Footer Content')
    })
  })

  describe('printContent', () => {
    it('should print HTML content', async () => {
      const html = '<html><body><p>Test</p></body></html>'
      await expect(printContent(html)).resolves.toBeUndefined()
    })

    it('should call onBeforePrint callback', async () => {
      const onBeforePrint = vi.fn()
      const html = '<html><body><p>Test</p></body></html>'
      
      await printContent(html, { onBeforePrint })
      
      expect(onBeforePrint).toHaveBeenCalled()
    })

    it('should call onAfterPrint callback', async () => {
      const onAfterPrint = vi.fn()
      const html = '<html><body><p>Test</p></body></html>'
      
      await printContent(html, { onAfterPrint })
      
      expect(onAfterPrint).toHaveBeenCalled()
    })

    it('should call onError callback on failure', async () => {
      const onError = vi.fn()
      
      // Mock createPrintableIframe to throw
      const originalCreateElement = document.createElement.bind(document)
      let iframeCreated = false
      vi.spyOn(document, 'createElement').mockImplementation((tag) => {
        if (tag === 'iframe' && !iframeCreated) {
          iframeCreated = true
          throw new Error('Failed to create iframe')
        }
        return originalCreateElement(tag)
      })
      
      const html = '<html><body><p>Test</p></body></html>'
      
      try {
        await printContent(html, { onError })
      } catch (e) {
        // Expected
      }
      
      expect(onError).toHaveBeenCalled()
      vi.restoreAllMocks()
    })
  })

  describe('printElement', () => {
    it('should throw for non-existent element', async () => {
      await expect(printElement('#non-existent')).rejects.toThrow()
    })

    it('should have printElement function', () => {
      expect(typeof printElement).toBe('function')
    })
  })

  describe('getPageDimensionsFromOptions', () => {
    it('should return default dimensions', () => {
      const dims = getPageDimensionsFromOptions()
      expect(dims.width).toBe('210mm')
      expect(dims.height).toBe('297mm')
    })

    it('should return dimensions for custom page size', () => {
      const dims = getPageDimensionsFromOptions({
        pageSize: 'Letter',
        orientation: 'portrait',
      })
      expect(dims.width).toBe('8.5in')
      expect(dims.height).toBe('11in')
    })

    it('should swap dimensions for landscape', () => {
      const dims = getPageDimensionsFromOptions({
        pageSize: 'A4',
        orientation: 'landscape',
      })
      expect(dims.width).toBe('297mm')
      expect(dims.height).toBe('210mm')
    })
  })
})
