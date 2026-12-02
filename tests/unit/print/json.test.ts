import { describe, it, expect } from 'vitest'
import {
  syntaxHighlightJSON,
  formatJSON,
  buildJSONHTML,
  getJSONPrintStyles,
  printJSON,
  buildCollapsibleJSONHTML,
} from '../../../src/print/json'

describe('json utilities', () => {
  describe('formatJSON', () => {
    it('should format object with default indent', () => {
      const result = formatJSON({ name: 'Test' })
      expect(result).toContain('"name"')
      expect(result).toContain('"Test"')
    })

    it('should format with custom indent', () => {
      const result = formatJSON({ a: 1 }, 4)
      expect(result).toContain('    ')
    })

    it('should format array', () => {
      const result = formatJSON([1, 2, 3])
      expect(result).toContain('1')
      expect(result).toContain('2')
      expect(result).toContain('3')
    })

    it('should format nested objects', () => {
      const result = formatJSON({
        user: {
          name: 'John',
          age: 30,
        },
      })
      expect(result).toContain('user')
      expect(result).toContain('name')
      expect(result).toContain('John')
    })

    it('should throw for circular reference', () => {
      const obj: { self?: unknown } = {}
      obj.self = obj
      expect(() => formatJSON(obj)).toThrow()
    })
  })

  describe('syntaxHighlightJSON', () => {
    it('should highlight string values', () => {
      const json = JSON.stringify({ name: 'Test' }, null, 2)
      const result = syntaxHighlightJSON(json)
      expect(result).toContain('<span')
      expect(result).toContain('color:')
    })

    it('should highlight number values', () => {
      const json = JSON.stringify({ count: 42 }, null, 2)
      const result = syntaxHighlightJSON(json)
      expect(result).toContain('42')
    })

    it('should highlight boolean values', () => {
      const json = JSON.stringify({ active: true, disabled: false }, null, 2)
      const result = syntaxHighlightJSON(json)
      expect(result).toContain('true')
      expect(result).toContain('false')
    })

    it('should highlight null values', () => {
      const json = JSON.stringify({ value: null }, null, 2)
      const result = syntaxHighlightJSON(json)
      expect(result).toContain('null')
    })

    it('should highlight keys', () => {
      const json = JSON.stringify({ key: 'value' }, null, 2)
      const result = syntaxHighlightJSON(json)
      // Keys are escaped in HTML
      expect(result).toContain('&quot;key&quot;')
    })
  })

  describe('buildJSONHTML', () => {
    it('should build HTML without syntax highlighting', () => {
      const result = buildJSONHTML({ name: 'Test' })
      expect(result).toContain('<pre')
      expect(result).toContain('<code>')
      expect(result).toContain('name')
    })

    it('should build HTML with syntax highlighting', () => {
      const result = buildJSONHTML({ name: 'Test' }, { syntaxHighlight: true })
      expect(result).toContain('<span')
    })

    it('should escape HTML characters', () => {
      const result = buildJSONHTML({ html: '<script>alert("xss")</script>' })
      expect(result).toContain('&lt;script&gt;')
      expect(result).not.toContain('<script>')
    })

    it('should use custom indent', () => {
      const result = buildJSONHTML({ a: 1 }, { indent: 4 })
      expect(result).toContain('a')
    })
  })

  describe('getJSONPrintStyles', () => {
    it('should return print styles', () => {
      const result = getJSONPrintStyles()
      expect(result).toContain('.print-json')
      expect(result).toContain('@media print')
    })
  })

  describe('printJSON', () => {
    it('should print JSON data', async () => {
      await expect(printJSON({ test: true })).resolves.toBeUndefined()
    })

    it('should throw for undefined data', async () => {
      await expect(printJSON(undefined)).rejects.toThrow()
    })

    it('should print array data', async () => {
      await expect(printJSON([1, 2, 3])).resolves.toBeUndefined()
    })

    it('should print with syntax highlighting', async () => {
      await expect(printJSON({ data: 'test' }, { syntaxHighlight: true })).resolves.toBeUndefined()
    })

    it('should print with custom styles', async () => {
      await expect(
        printJSON({ data: 'test' }, { styles: '.custom { color: red; }' })
      ).resolves.toBeUndefined()
    })

    it('should print with array of styles', async () => {
      await expect(
        printJSON({ data: 'test' }, { styles: ['.a {}', '.b {}'] })
      ).resolves.toBeUndefined()
    })

    it('should print nested objects', async () => {
      const nested = {
        level1: {
          level2: {
            level3: 'deep',
          },
        },
      }
      await expect(printJSON(nested)).resolves.toBeUndefined()
    })
  })

  describe('buildCollapsibleJSONHTML', () => {
    it('should build JSON HTML (static for print)', () => {
      const result = buildCollapsibleJSONHTML({ test: true })
      expect(result).toContain('<pre')
      expect(result).toContain('test')
    })

    it('should use custom indent', () => {
      const result = buildCollapsibleJSONHTML({ a: 1 }, 4)
      expect(result).toContain('a')
    })

    it('should apply syntax highlighting', () => {
      const result = buildCollapsibleJSONHTML({ num: 42 })
      expect(result).toContain('<span')
    })
  })
})
