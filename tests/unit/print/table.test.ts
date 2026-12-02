import { describe, it, expect, vi } from 'vitest'
import {
  validateTableData,
  buildTableHeader,
  buildTableRow,
  buildTableBody,
  buildTableHTML,
  getTablePrintStyles,
  printTable,
  objectArrayToTableData,
} from '../../../src/print/table'

describe('Table printing', () => {
  describe('validateTableData', () => {
    it('should not throw for valid table data', () => {
      const data = {
        headers: ['Name', 'Age'],
        rows: [
          ['John', '30'],
          ['Jane', '25'],
        ],
      }
      expect(() => validateTableData(data)).not.toThrow()
    })

    it('should throw for null data', () => {
      expect(() => validateTableData(null as any)).toThrow('Table data is empty')
    })

    it('should throw for empty headers', () => {
      expect(() => validateTableData({ headers: [], rows: [] })).toThrow(
        'Table headers are required'
      )
    })

    it('should throw for non-array headers', () => {
      expect(() => validateTableData({ headers: 'invalid' as any, rows: [] })).toThrow(
        'Table headers are required'
      )
    })

    it('should throw for non-array rows', () => {
      expect(() => validateTableData({ headers: ['Name'], rows: 'invalid' as any })).toThrow(
        'Table rows must be an array'
      )
    })
  })

  describe('buildTableHeader', () => {
    it('should build header HTML', () => {
      const html = buildTableHeader(['Name', 'Age'])
      expect(html).toContain('<thead')
      expect(html).toContain('<th')
      expect(html).toContain('Name')
      expect(html).toContain('Age')
    })

    it('should apply custom styles', () => {
      const html = buildTableHeader(['Name'], {
        headerStyles: 'background: blue;',
        cellStyles: 'padding: 10px;',
      })
      expect(html).toContain('background: blue;')
      expect(html).toContain('padding: 10px;')
    })

    it('should escape HTML in headers', () => {
      const html = buildTableHeader(['<script>alert("xss")</script>'])
      expect(html).not.toContain('<script>')
      expect(html).toContain('&lt;script&gt;')
    })
  })

  describe('buildTableRow', () => {
    it('should build row HTML', () => {
      const html = buildTableRow(['John', '30'], 0)
      expect(html).toContain('<tr')
      expect(html).toContain('<td')
      expect(html).toContain('John')
      expect(html).toContain('30')
    })

    it('should apply striped rows styling', () => {
      const htmlEven = buildTableRow(['John', '30'], 0, { stripedRows: true })
      const htmlOdd = buildTableRow(['Jane', '25'], 1, { stripedRows: true })

      expect(htmlEven).not.toContain('background-color: #f9f9f9')
      expect(htmlOdd).toContain('background-color: #f9f9f9')
    })

    it('should apply cell styles', () => {
      const html = buildTableRow(['John'], 0, { cellStyles: 'text-align: center;' })
      expect(html).toContain('text-align: center;')
    })

    it('should escape HTML in cells', () => {
      const html = buildTableRow(['<b>Bold</b>'], 0)
      expect(html).not.toContain('<b>')
      expect(html).toContain('&lt;b&gt;')
    })
  })

  describe('buildTableBody', () => {
    it('should build tbody HTML', () => {
      const rows = [
        ['John', '30'],
        ['Jane', '25'],
      ]
      const html = buildTableBody(rows)
      expect(html).toContain('<tbody>')
      expect(html).toContain('</tbody>')
      expect(html).toContain('John')
      expect(html).toContain('Jane')
    })

    it('should pass options to rows', () => {
      const rows = [['A'], ['B']]
      const html = buildTableBody(rows, { stripedRows: true })
      expect(html).toContain('background-color: #f9f9f9')
    })
  })

  describe('buildTableHTML', () => {
    it('should build complete table HTML', () => {
      const data = {
        headers: ['Name', 'Age'],
        rows: [['John', '30']],
      }
      const html = buildTableHTML(data)
      expect(html).toContain('<table')
      expect(html).toContain('</table>')
      expect(html).toContain('<thead')
      expect(html).toContain('<tbody>')
    })

    it('should include caption when provided', () => {
      const data = {
        headers: ['Name'],
        rows: [],
        caption: 'User List',
      }
      const html = buildTableHTML(data)
      expect(html).toContain('<caption')
      expect(html).toContain('User List')
    })

    it('should apply border styles by default', () => {
      const data = { headers: ['Name'], rows: [] }
      const html = buildTableHTML(data)
      expect(html).toContain('border: 1px solid #ddd')
    })

    it('should not apply border styles when bordered is false', () => {
      const data = { headers: ['Name'], rows: [] }
      const html = buildTableHTML(data, { bordered: false })
      expect(html).not.toContain('border: 1px solid #ddd')
    })

    it('should apply custom table styles', () => {
      const data = { headers: ['Name'], rows: [] }
      const html = buildTableHTML(data, { tableStyles: 'margin: 20px;' })
      expect(html).toContain('margin: 20px;')
    })

    it('should escape HTML in caption', () => {
      const data = {
        headers: ['Name'],
        rows: [],
        caption: '<script>xss</script>',
      }
      const html = buildTableHTML(data)
      expect(html).not.toContain('<script>')
    })
  })

  describe('getTablePrintStyles', () => {
    it('should return print styles', () => {
      const styles = getTablePrintStyles()
      expect(styles).toContain('.print-table')
      expect(styles).toContain('@media print')
    })

    it('should include border styles by default', () => {
      const styles = getTablePrintStyles()
      expect(styles).toContain('border: 1px solid #ddd')
    })

    it('should not include border styles when bordered is false', () => {
      const styles = getTablePrintStyles({ bordered: false })
      expect(styles).not.toContain('border: 1px solid #ddd')
    })
  })

  describe('printTable', () => {
    it('should print table data', async () => {
      const data = {
        headers: ['Name', 'Age'],
        rows: [['John', '30']],
      }
      await printTable(data)
    })

    it('should throw for invalid data', async () => {
      await expect(printTable(null as any)).rejects.toThrow('Table data is empty')
    })

    it('should accept print options', async () => {
      const data = {
        headers: ['Name'],
        rows: [['John']],
      }
      await printTable(data, {
        pageSize: 'Letter',
        orientation: 'landscape',
        bordered: true,
        stripedRows: true,
      })
    })

    it('should accept custom styles array', async () => {
      const data = {
        headers: ['Name'],
        rows: [['John']],
      }
      await printTable(data, {
        styles: ['body { margin: 0; }'],
      })
    })

    it('should accept custom styles string', async () => {
      const data = {
        headers: ['Name'],
        rows: [['John']],
      }
      await printTable(data, {
        styles: 'body { margin: 0; }',
      })
    })

    it('should call onBeforePrint callback', async () => {
      const onBeforePrint = vi.fn()
      const data = { headers: ['Name'], rows: [] }
      await printTable(data, { onBeforePrint })
      expect(onBeforePrint).toHaveBeenCalled()
    })
  })

  describe('objectArrayToTableData', () => {
    it('should convert object array to table data', () => {
      const objects = [
        { name: 'John', age: 30 },
        { name: 'Jane', age: 25 },
      ]
      const data = objectArrayToTableData(objects)
      expect(data.headers).toContain('name')
      expect(data.headers).toContain('age')
      expect(data.rows.length).toBe(2)
    })

    it('should handle empty array', () => {
      const data = objectArrayToTableData([])
      expect(data.headers).toEqual([])
      expect(data.rows).toEqual([])
    })

    it('should handle null values', () => {
      const objects = [{ name: 'John', age: null }]
      const data = objectArrayToTableData(objects)
      expect(data.rows[0]).toContain('')
    })

    it('should handle undefined values', () => {
      const objects = [{ name: 'John', age: undefined }]
      const data = objectArrayToTableData(objects)
      expect(data.rows[0]).toContain('')
    })

    it('should handle object values', () => {
      const objects = [{ name: 'John', meta: { foo: 'bar' } }]
      const data = objectArrayToTableData(objects)
      expect(data.rows[0]?.[1]).toBe('{"foo":"bar"}')
    })

    it('should use custom headers', () => {
      const objects = [{ name: 'John', age: 30 }]
      const data = objectArrayToTableData(objects, {
        headers: ['Full Name', 'Years Old'],
        keys: ['name', 'age'],
      })
      expect(data.headers).toEqual(['Full Name', 'Years Old'])
    })

    it('should use custom keys', () => {
      const objects = [{ name: 'John', age: 30, email: 'john@test.com' }]
      const data = objectArrayToTableData(objects, { keys: ['name', 'email'] })
      expect(data.headers).toEqual(['name', 'email'])
      expect(data.rows[0]?.length).toBe(2)
    })
  })
})
