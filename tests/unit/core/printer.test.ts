import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPrinter, getDefaultPrinter } from '../../../src/core/printer'
import { PrintError } from '../../../src/errors'
import type { PageSize } from '../../../src/types'

describe('Printer', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  describe('createPrinter', () => {
    it('should create a printer instance', () => {
      const printer = createPrinter()
      expect(printer).toBeDefined()
      expect(typeof printer.print).toBe('function')
      expect(typeof printer.printHTML).toBe('function')
      expect(typeof printer.printURL).toBe('function')
    })

    it('should accept default options', () => {
      const printer = createPrinter({
        pageSize: 'Letter',
        orientation: 'landscape',
      })
      const options = printer.getDefaultOptions()
      expect(options.pageSize).toBe('Letter')
      expect(options.orientation).toBe('landscape')
    })
  })

  describe('getDefaultPrinter', () => {
    it('should return singleton instance', () => {
      const printer1 = getDefaultPrinter()
      const printer2 = getDefaultPrinter()
      expect(printer1).toBe(printer2)
    })
  })

  describe('print', () => {
    it('should throw when element not found', async () => {
      const printer = createPrinter()
      await expect(printer.print('#non-existent')).rejects.toThrow(PrintError)
    })

    it('should print element by selector', async () => {
      const div = document.createElement('div')
      div.id = 'test'
      div.textContent = 'Test content'
      document.body.appendChild(div)

      const printer = createPrinter()
      // This will create an iframe and trigger print
      // In jsdom, window.print is mocked
      await expect(printer.print('#test')).resolves.toBeUndefined()
    })
  })

  describe('printHTML', () => {
    it('should throw for empty HTML', async () => {
      const printer = createPrinter()
      await expect(printer.printHTML('')).rejects.toThrow(PrintError)
    })

    it('should print valid HTML', async () => {
      const printer = createPrinter()
      await expect(printer.printHTML('<div>Hello</div>')).resolves.toBeUndefined()
    })
  })

  describe('setDefaultOptions', () => {
    it('should update default options', () => {
      const printer = createPrinter()
      printer.setDefaultOptions({ title: 'New Title' })
      const options = printer.getDefaultOptions()
      expect(options.title).toBe('New Title')
    })
  })

  describe('destroy', () => {
    it('should not throw', () => {
      const printer = createPrinter()
      expect(() => printer.destroy()).not.toThrow()
    })
  })

  describe('printURL', () => {
    beforeEach(() => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        text: () => Promise.resolve('<html><body><p>Test</p></body></html>'),
      })
    })

    it('should throw for empty URL', async () => {
      const printer = createPrinter()
      await expect(printer.printURL('')).rejects.toThrow()
    })

    it('should print from URL', async () => {
      const printer = createPrinter()
      await expect(printer.printURL('/test.html')).resolves.toBeUndefined()
    })
  })

  describe('printImage', () => {
    it('should throw for empty image source', async () => {
      const printer = createPrinter()
      await expect(printer.printImage('')).rejects.toThrow()
    })
  })

  describe('printImages', () => {
    it('should throw for empty array', async () => {
      const printer = createPrinter()
      await expect(printer.printImages([])).rejects.toThrow()
    })
  })

  describe('printJSON', () => {
    it('should print JSON data', async () => {
      const printer = createPrinter()
      await expect(printer.printJSON({ name: 'Test', value: 123 })).resolves.toBeUndefined()
    })

    it('should print array JSON', async () => {
      const printer = createPrinter()
      await expect(printer.printJSON([1, 2, 3])).resolves.toBeUndefined()
    })
  })

  describe('printTable', () => {
    it('should throw for invalid table data', async () => {
      const printer = createPrinter()
      await expect(printer.printTable({ headers: [], rows: [] })).rejects.toThrow()
    })

    it('should print table data', async () => {
      const printer = createPrinter()
      const tableData = {
        headers: ['Name', 'Age'],
        rows: [['John', '30']],
      }
      await expect(printer.printTable(tableData)).resolves.toBeUndefined()
    })
  })

  describe('options merging', () => {
    it('should merge print options with defaults', async () => {
      const printer = createPrinter({ pageSize: 'A4' })
      const div = document.createElement('div')
      div.id = 'merge-test'
      div.textContent = 'Test'
      document.body.appendChild(div)

      await expect(
        printer.print('#merge-test', { orientation: 'landscape' })
      ).resolves.toBeUndefined()
    })
  })

  describe('printImage with valid source', () => {
    it('should call printImage method', async () => {
      const printer = createPrinter()
      // Just ensure the method exists and can be called
      expect(typeof printer.printImage).toBe('function')
    })
  })

  describe('printImages with valid sources', () => {
    it('should call printImages method', async () => {
      const printer = createPrinter()
      // Just ensure the method exists and can be called
      expect(typeof printer.printImages).toBe('function')
    })
  })

  describe('printJSON edge cases', () => {
    it('should print nested object', async () => {
      const printer = createPrinter()
      const data = {
        user: {
          name: 'John',
          address: {
            city: 'NYC',
            zip: 10001,
          },
        },
      }
      await expect(printer.printJSON(data)).resolves.toBeUndefined()
    })

    it('should throw for undefined data', async () => {
      const printer = createPrinter()
      await expect(printer.printJSON(undefined)).rejects.toThrow()
    })
  })

  describe('printTable edge cases', () => {
    it('should print table with custom title', async () => {
      const printer = createPrinter()
      const tableData = {
        headers: ['ID', 'Name'],
        rows: [
          ['1', 'Alice'],
          ['2', 'Bob'],
        ],
      }
      await expect(printer.printTable(tableData, { title: 'User List' })).resolves.toBeUndefined()
    })
  })

  describe('print not supported', () => {
    it('should warn when printing not supported on construction', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const originalPrint = window.print

      // @ts-expect-error - testing undefined print
      delete window.print

      createPrinter()

      expect(consoleSpy).toHaveBeenCalledWith('Printing is not supported in this environment')

      window.print = originalPrint
      consoleSpy.mockRestore()
    })

    it('rejects every print method with PRINT_NOT_SUPPORTED', async () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const originalPrint = window.print
      // @ts-expect-error - testing non-function print
      window.print = undefined

      try {
        const printer = createPrinter()
        const calls = [
          () => printer.print(document.body),
          () => printer.printHTML('<p>x</p>'),
          () => printer.printURL('/page.html'),
          () => printer.printImage('/image.png'),
          () => printer.printImages(['/image.png']),
          () => printer.printJSON({ a: 1 }),
          () => printer.printTable({ headers: ['A'], rows: [['1']] }),
        ]
        for (const call of calls) {
          await expect(call()).rejects.toMatchObject({
            name: 'PrintError',
            code: 'PRINT_NOT_SUPPORTED',
          })
        }
      } finally {
        window.print = originalPrint
        consoleSpy.mockRestore()
      }
    })
  })

  describe('onError', () => {
    it('reports failures raised before printing starts', async () => {
      const printer = createPrinter()

      const missing = vi.fn()
      const error = await printer.print('#missing', { onError: missing }).catch((e: unknown) => e)
      expect(error).toBeInstanceOf(PrintError)
      expect(missing).toHaveBeenCalledTimes(1)
      expect(missing).toHaveBeenCalledWith(error)

      const emptyHTML = vi.fn()
      await expect(printer.printHTML('  ', { onError: emptyHTML })).rejects.toThrow()
      expect(emptyHTML).toHaveBeenCalledTimes(1)

      const badTable = vi.fn()
      await expect(
        printer.printTable({ headers: [], rows: [] }, { onError: badTable })
      ).rejects.toThrow()
      expect(badTable).toHaveBeenCalledTimes(1)
    })

    it('reports a failure inside the print frame only once', async () => {
      document.body.innerHTML = '<div id="ok">x</div>'
      const onError = vi.fn()
      await expect(
        createPrinter().print('#ok', {
          onError,
          onBeforePrint: () => {
            throw new Error('boom')
          },
        })
      ).rejects.toThrow('boom')
      expect(onError).toHaveBeenCalledTimes(1)
    })
  })

  describe('per-call options', () => {
    it('validates the options of each call', async () => {
      document.body.innerHTML = '<div id="ok">x</div>'
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
      try {
        const printer = createPrinter()
        await printer.print('#ok', { pageSize: 'Letter' })
        expect(warn).not.toHaveBeenCalled()
        await printer.print('#ok', { pageSize: { width: 100 } as unknown as PageSize })
        expect(warn).toHaveBeenCalledWith(
          'Custom page size must have width and height. Using default.'
        )
      } finally {
        warn.mockRestore()
      }
    })
  })
})
