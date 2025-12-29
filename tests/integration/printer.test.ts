import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPrinter } from '../../src/core/printer'

describe('Printer Integration', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    document.head.innerHTML = ''
  })

  describe('print with full options', () => {
    it('should print element with all options', async () => {
      const div = document.createElement('div')
      div.id = 'content'
      div.innerHTML = '<h1>Test Document</h1><p>Content here</p>'
      document.body.appendChild(div)

      const onBeforePrint = vi.fn()
      const onAfterPrint = vi.fn()

      const printer = createPrinter({
        pageSize: 'A4',
        orientation: 'portrait',
        margin: { top: 20, right: 15, bottom: 20, left: 15 },
        copyStyles: true,
        printBackground: true,
      })

      await printer.print('#content', {
        title: 'Test Document',
        header: 'Header Text',
        footer: 'Page {page} of {pages}',
        onBeforePrint,
        onAfterPrint,
      })

      expect(onBeforePrint).toHaveBeenCalled()
      expect(onAfterPrint).toHaveBeenCalled()
    })

    it('should print multiple elements', async () => {
      const div1 = document.createElement('div')
      div1.id = 'header'
      div1.textContent = 'Header'
      
      const div2 = document.createElement('div')
      div2.id = 'content'
      div2.textContent = 'Content'
      
      document.body.appendChild(div1)
      document.body.appendChild(div2)

      const printer = createPrinter()
      await expect(printer.print(['#header', '#content'])).resolves.toBeUndefined()
    })
  })

  describe('printHTML integration', () => {
    it('should print complete HTML document', async () => {
      const printer = createPrinter()
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <style>body { font-family: Arial; }</style>
          </head>
          <body>
            <h1>Hello World</h1>
          </body>
        </html>
      `
      await expect(printer.printHTML(html)).resolves.toBeUndefined()
    })

    it('should print HTML fragment', async () => {
      const printer = createPrinter()
      await expect(printer.printHTML('<div>Fragment</div>')).resolves.toBeUndefined()
    })
  })

  describe('printJSON integration', () => {
    it('should print JSON data', async () => {
      const printer = createPrinter()
      const data = {
        name: 'John',
        age: 30,
        items: [1, 2, 3],
      }
      await expect(printer.printJSON(data, { syntaxHighlight: true })).resolves.toBeUndefined()
    })
  })

  describe('printTable integration', () => {
    it('should print table data', async () => {
      const printer = createPrinter()
      const data = {
        headers: ['Name', 'Age', 'City'],
        rows: [
          ['John', 30, 'New York'],
          ['Jane', 25, 'Los Angeles'],
        ],
        caption: 'Users Table',
      }
      await expect(printer.printTable(data, { stripedRows: true })).resolves.toBeUndefined()
    })
  })
})
