import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createPrintPreview } from '../../../src/core/preview'
import type { Orientation, PageSize } from '../../../src/types'

describe('PrintPreview', () => {
  let container: HTMLDivElement

  beforeEach(() => {
    container = document.createElement('div')
    container.id = 'test-content'
    container.innerHTML = '<h1>Test Content</h1><p>Some paragraph text</p>'
    document.body.appendChild(container)
  })

  afterEach(() => {
    container.remove()
    // Clean up any modals
    document.querySelectorAll('.printkit-preview-modal').forEach((el) => el.remove())
  })

  describe('createPrintPreview', () => {
    it('should create a PrintPreview instance', () => {
      const preview = createPrintPreview('#test-content')

      expect(preview).toBeDefined()
      expect(preview.open).toBeInstanceOf(Function)
      expect(preview.close).toBeInstanceOf(Function)
      expect(preview.print).toBeInstanceOf(Function)
      expect(preview.download).toBeInstanceOf(Function)
      expect(preview.setZoom).toBeInstanceOf(Function)
      expect(preview.getZoom).toBeInstanceOf(Function)
      expect(preview.zoomIn).toBeInstanceOf(Function)
      expect(preview.zoomOut).toBeInstanceOf(Function)
      expect(preview.resetZoom).toBeInstanceOf(Function)
      expect(preview.nextPage).toBeInstanceOf(Function)
      expect(preview.prevPage).toBeInstanceOf(Function)
      expect(preview.goToPage).toBeInstanceOf(Function)
      expect(preview.getCurrentPage).toBeInstanceOf(Function)
      expect(preview.getTotalPages).toBeInstanceOf(Function)
      expect(preview.isOpen).toBeInstanceOf(Function)
      expect(preview.destroy).toBeInstanceOf(Function)
    })

    it('should accept options', () => {
      const preview = createPrintPreview('#test-content', {
        pageSize: 'Letter',
        orientation: 'landscape',
        modal: {
          width: '80%',
          height: '80vh',
          showToolbar: true,
          showPageNumbers: true,
          zoom: 75,
          className: 'custom-preview',
        },
        toolbar: {
          print: true,
          download: true,
          zoom: true,
          navigation: true,
          close: true,
        },
      })

      expect(preview).toBeDefined()
    })
  })

  describe('open/close', () => {
    it('should open the modal', () => {
      const preview = createPrintPreview('#test-content')

      expect(preview.isOpen()).toBe(false)

      preview.open()

      expect(preview.isOpen()).toBe(true)
      expect(document.querySelector('.printkit-preview-modal')).not.toBeNull()
    })

    it('should not open twice', () => {
      const preview = createPrintPreview('#test-content')

      preview.open()
      preview.open()

      const modals = document.querySelectorAll('.printkit-preview-modal')
      expect(modals.length).toBe(1)
    })

    it('should close the modal', () => {
      const preview = createPrintPreview('#test-content')

      preview.open()
      expect(preview.isOpen()).toBe(true)

      preview.close()

      expect(preview.isOpen()).toBe(false)
      expect(document.querySelector('.printkit-preview-modal')).toBeNull()
    })

    it('should call onClose callback', () => {
      const onClose = vi.fn()
      const preview = createPrintPreview('#test-content', { onClose })

      preview.open()
      preview.close()

      expect(onClose).toHaveBeenCalled()
    })

    it('should not error when closing already closed modal', () => {
      const preview = createPrintPreview('#test-content')

      expect(() => preview.close()).not.toThrow()
    })
  })

  describe('zoom controls', () => {
    it('should get initial zoom level', () => {
      const preview = createPrintPreview('#test-content', {
        modal: { zoom: 150 },
      })

      expect(preview.getZoom()).toBe(150)
    })

    it('should set zoom level', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      preview.setZoom(150)

      expect(preview.getZoom()).toBe(150)
    })

    it('should clamp zoom to min/max', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      preview.setZoom(10) // Below min
      expect(preview.getZoom()).toBe(25)

      preview.setZoom(500) // Above max
      expect(preview.getZoom()).toBe(200)
    })

    it('should zoom in', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      const initialZoom = preview.getZoom()
      preview.zoomIn()

      expect(preview.getZoom()).toBeGreaterThan(initialZoom)
    })

    it('should zoom out', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      preview.setZoom(150)
      const initialZoom = preview.getZoom()
      preview.zoomOut()

      expect(preview.getZoom()).toBeLessThan(initialZoom)
    })

    it('should reset zoom to 100%', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      preview.setZoom(150)
      preview.resetZoom()

      expect(preview.getZoom()).toBe(100)
    })

    it('should not zoom beyond max', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      preview.setZoom(200)
      preview.zoomIn()

      expect(preview.getZoom()).toBeLessThanOrEqual(200)
    })

    it('should not zoom below min', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      preview.setZoom(25)
      preview.zoomOut()

      expect(preview.getZoom()).toBeGreaterThanOrEqual(25)
    })

    it('steps to the next level from a zoom that is not on the grid', () => {
      const preview = createPrintPreview('#test-content', { modal: { zoom: 80 } })
      preview.open()

      preview.zoomIn()
      expect(preview.getZoom()).toBe(100)

      preview.setZoom(110)
      preview.zoomIn()
      expect(preview.getZoom()).toBe(125)

      preview.setZoom(110)
      preview.zoomOut()
      expect(preview.getZoom()).toBe(100)

      preview.setZoom(30)
      preview.zoomOut()
      expect(preview.getZoom()).toBe(25)
    })
  })

  describe('page navigation', () => {
    it('should get current page', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      expect(preview.getCurrentPage()).toBe(1)
    })

    it('should get total pages', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      expect(preview.getTotalPages()).toBeGreaterThanOrEqual(1)
    })

    it('should go to next page', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      // Can only go next if there are multiple pages
      preview.nextPage()

      expect(preview.getCurrentPage()).toBeGreaterThanOrEqual(1)
    })

    it('should go to previous page', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      preview.prevPage()

      expect(preview.getCurrentPage()).toBe(1) // Should stay at 1
    })

    it('should go to specific page', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      preview.goToPage(1)

      expect(preview.getCurrentPage()).toBe(1)
    })

    it('should not go to invalid page number', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      preview.goToPage(0)
      expect(preview.getCurrentPage()).toBe(1)

      preview.goToPage(-1)
      expect(preview.getCurrentPage()).toBe(1)

      preview.goToPage(9999)
      expect(preview.getCurrentPage()).toBe(1) // Stays at current
    })

    it('should navigate when there are multiple pages (simulated)', () => {
      // Create long content that spans multiple "pages"
      const longContent = document.createElement('div')
      longContent.id = 'long-content'
      longContent.innerHTML = Array(50).fill('<p style="height: 100px;">Paragraph</p>').join('')
      document.body.appendChild(longContent)

      const preview = createPrintPreview('#long-content')
      preview.open()

      // Navigate and check
      const initialPage = preview.getCurrentPage()
      preview.nextPage()

      // If there are multiple pages, current page should increase
      if (preview.getTotalPages() > 1) {
        expect(preview.getCurrentPage()).toBeGreaterThanOrEqual(initialPage)
      }

      preview.prevPage()
      expect(preview.getCurrentPage()).toBeGreaterThanOrEqual(1)

      longContent.remove()
    })
  })

  describe('print', () => {
    it('should print the content', async () => {
      const onPrint = vi.fn()
      const preview = createPrintPreview('#test-content', { onPrint })
      preview.open()

      await preview.print()

      expect(onPrint).toHaveBeenCalled()
    })
  })

  describe('download', () => {
    let downloads: string[]
    let click: typeof HTMLAnchorElement.prototype.click

    beforeEach(() => {
      downloads = []
      click = HTMLAnchorElement.prototype.click
      HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) {
        downloads.push(this.download)
      }
    })

    afterEach(() => {
      HTMLAnchorElement.prototype.click = click
    })

    it('downloads a PDF instead of opening the print dialog', async () => {
      const onDownload = vi.fn()
      const onPrint = vi.fn()
      const preview = createPrintPreview('#test-content', { onDownload, onPrint })
      preview.open()

      await preview.download('test.pdf')

      expect(downloads).toEqual(['test.pdf'])
      expect(onDownload).toHaveBeenCalledTimes(1)
      expect(onPrint).not.toHaveBeenCalled()
      expect(document.querySelectorAll('iframe').length).toBe(0)
      preview.destroy()
    })

    it('uses document.pdf as the default filename', async () => {
      const preview = createPrintPreview('#test-content')
      await preview.download()
      expect(downloads).toEqual(['document.pdf'])
    })

    it('reports download failures through onError', async () => {
      const onError = vi.fn()
      const preview = createPrintPreview('#missing', { onError })
      await expect(preview.download()).rejects.toThrow('Element not found')
      expect(onError).toHaveBeenCalledTimes(1)
    })
  })

  describe('toolbar actions', () => {
    it('does not leave unhandled rejections when printing from the toolbar fails', async () => {
      const unhandled = vi.fn()
      process.on('unhandledRejection', unhandled)
      const onError = vi.fn()
      try {
        const preview = createPrintPreview('#test-content', {
          onError,
          onBeforePrint: () => {
            throw new Error('veto')
          },
        })
        preview.open()
        const printButton = Array.from(
          document.querySelectorAll('.printkit-preview-toolbar button')
        ).find((button) => button.textContent === 'Print') as HTMLButtonElement
        printButton.click()
        await new Promise((resolve) => setTimeout(resolve, 20))
        expect(unhandled).not.toHaveBeenCalled()
        expect(onError).toHaveBeenCalledTimes(1)
        expect(onError.mock.calls[0]?.[0]).toMatchObject({
          name: 'PrintError',
          message: expect.stringContaining('veto'),
        })
        preview.destroy()
      } finally {
        process.off('unhandledRejection', unhandled)
      }
    })

    it('does not leave unhandled rejections when downloading from the toolbar fails', async () => {
      const unhandled = vi.fn()
      process.on('unhandledRejection', unhandled)
      try {
        const host = document.getElementById('test-content') as HTMLElement
        const preview = createPrintPreview(host)
        preview.open()
        host.remove()
        // Target no longer resolvable: a detached element still resolves, so break it
        ;(preview as unknown as { target: unknown }).target = '#gone'
        const button = Array.from(
          document.querySelectorAll('.printkit-preview-toolbar button')
        ).find((b) => b.textContent === 'Download') as HTMLButtonElement
        button.click()
        await new Promise((resolve) => setTimeout(resolve, 20))
        expect(unhandled).not.toHaveBeenCalled()
        preview.destroy()
      } finally {
        process.off('unhandledRejection', unhandled)
      }
    })

    it('reports print() failures through onError exactly once', async () => {
      const onError = vi.fn()
      const preview = createPrintPreview('#missing', { onError })
      await expect(preview.print()).rejects.toThrow('Element not found')
      expect(onError).toHaveBeenCalledTimes(1)
    })
  })

  describe('keyboard shortcuts', () => {
    it('should close on Escape key', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      expect(preview.isOpen()).toBe(true)

      const event = new KeyboardEvent('keydown', { key: 'Escape' })
      document.dispatchEvent(event)

      expect(preview.isOpen()).toBe(false)
    })

    it('should navigate with arrow keys', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      const rightEvent = new KeyboardEvent('keydown', { key: 'ArrowRight' })
      document.dispatchEvent(rightEvent)

      const leftEvent = new KeyboardEvent('keydown', { key: 'ArrowLeft' })
      document.dispatchEvent(leftEvent)

      // Should not throw
      expect(preview.getCurrentPage()).toBeGreaterThanOrEqual(1)
    })

    it('should zoom with Ctrl/Cmd + and -', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      const initialZoom = preview.getZoom()

      const zoomInEvent = new KeyboardEvent('keydown', {
        key: '+',
        ctrlKey: true,
      })
      document.dispatchEvent(zoomInEvent)

      // Note: The actual zoom change may be prevented in tests
      expect(preview.getZoom()).toBeGreaterThanOrEqual(initialZoom)
    })

    it('should zoom with Ctrl + =', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      const initialZoom = preview.getZoom()

      const zoomInEvent = new KeyboardEvent('keydown', {
        key: '=',
        ctrlKey: true,
      })
      document.dispatchEvent(zoomInEvent)

      expect(preview.getZoom()).toBeGreaterThanOrEqual(initialZoom)
    })

    it('should zoom out with Ctrl + -', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      preview.setZoom(150)
      const initialZoom = preview.getZoom()

      const zoomOutEvent = new KeyboardEvent('keydown', {
        key: '-',
        ctrlKey: true,
      })
      document.dispatchEvent(zoomOutEvent)

      expect(preview.getZoom()).toBeLessThanOrEqual(initialZoom)
    })

    it('should zoom with Meta (Cmd) key', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      const zoomInEvent = new KeyboardEvent('keydown', {
        key: '+',
        metaKey: true,
      })
      document.dispatchEvent(zoomInEvent)

      expect(preview.getZoom()).toBeGreaterThanOrEqual(100)
    })
  })

  describe('destroy', () => {
    it('should clean up resources', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()

      preview.destroy()

      expect(preview.isOpen()).toBe(false)
      expect(document.querySelector('.printkit-preview-modal')).toBeNull()
    })
  })

  describe('toolbar options', () => {
    it('should hide toolbar when showToolbar is false', () => {
      const preview = createPrintPreview('#test-content', {
        modal: { showToolbar: false },
      })
      preview.open()

      expect(document.querySelector('.printkit-preview-toolbar')).toBeNull()
    })

    it('should show toolbar when showToolbar is true', () => {
      const preview = createPrintPreview('#test-content', {
        modal: { showToolbar: true },
      })
      preview.open()

      expect(document.querySelector('.printkit-preview-toolbar')).not.toBeNull()
    })

    it('should hide print button when print is false', () => {
      const preview = createPrintPreview('#test-content', {
        toolbar: { print: false },
      })
      preview.open()

      const buttons = document.querySelectorAll('.printkit-preview-toolbar button')
      const hasprint = Array.from(buttons).some((b) => b.textContent === 'Print')
      expect(hasprint).toBe(false)
    })
  })

  describe('error handling', () => {
    it('should show error for non-existent element', () => {
      const preview = createPrintPreview('#non-existent')
      preview.open()

      // Should show error message in content area
      const errorDiv = document.querySelector('.printkit-preview-content div')
      expect(errorDiv).not.toBeNull()
    })
  })

  describe('custom className', () => {
    it('should apply custom className to modal', () => {
      const preview = createPrintPreview('#test-content', {
        modal: { className: 'my-custom-class' },
      })
      preview.open()

      const modal = document.querySelector('.printkit-preview-modal')
      expect(modal?.classList.contains('my-custom-class')).toBe(true)
    })
  })

  describe('modal dimensions', () => {
    it('should apply custom width and height as numbers', () => {
      const preview = createPrintPreview('#test-content', {
        modal: { width: 800, height: 600 },
      })
      preview.open()

      const container = document.querySelector('.printkit-preview-container') as HTMLElement
      expect(container?.style.width).toBe('800px')
      expect(container?.style.height).toBe('600px')
    })

    it('should apply custom width and height as strings', () => {
      const preview = createPrintPreview('#test-content', {
        modal: { width: '80%', height: '90vh' },
      })
      preview.open()

      const container = document.querySelector('.printkit-preview-container') as HTMLElement
      expect(container?.style.width).toBe('80%')
      expect(container?.style.height).toBe('90vh')
    })
  })

  describe('button hover effects', () => {
    it('should apply hover effects on buttons', () => {
      const preview = createPrintPreview('#test-content', {
        toolbar: { print: true, close: true },
      })
      preview.open()

      const button = document.querySelector('.printkit-preview-toolbar button') as HTMLElement
      if (button) {
        // Trigger mouseover
        button.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
        expect(button.style.opacity).toBe('0.8')

        // Trigger mouseout
        button.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }))
        expect(button.style.opacity).toBe('1')
      }
    })
  })

  describe('multi-page toolbar', () => {
    const toolbarButton = (text: string) =>
      Array.from(document.querySelectorAll('.printkit-preview-toolbar button')).find(
        (button) => button.textContent === text
      ) as HTMLButtonElement

    beforeEach(() => {
      // jsdom has no layout: give each rendered page the height of three A4 pages.
      Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
        configurable: true,
        get(this: HTMLElement) {
          return this.classList.contains('printkit-page') ? 3000 : 0
        },
      })
    })

    afterEach(() => {
      delete (HTMLElement.prototype as { scrollHeight?: number }).scrollHeight
    })

    it('navigates pages with the Prev/Next buttons and the arrow keys', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()
      expect(preview.getTotalPages()).toBe(3)
      const pageInfo = () => document.querySelector('.printkit-page-info')?.textContent

      toolbarButton('Next >').click()
      expect(preview.getCurrentPage()).toBe(2)
      expect(pageInfo()).toBe('Page 2 of 3')
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
      expect(preview.getCurrentPage()).toBe(3)
      toolbarButton('Next >').click()
      expect(preview.getCurrentPage()).toBe(3)

      toolbarButton('< Prev').click()
      expect(preview.getCurrentPage()).toBe(2)
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }))
      expect(preview.getCurrentPage()).toBe(1)
      toolbarButton('< Prev').click()
      expect(preview.getCurrentPage()).toBe(1)
      preview.destroy()
    })

    it('zooms with the toolbar buttons and closes with the Close button', () => {
      const onClose = vi.fn()
      const preview = createPrintPreview('#test-content', { onClose })
      preview.open()

      toolbarButton('+').click()
      expect(preview.getZoom()).toBeGreaterThan(100)
      expect(document.querySelector('.printkit-zoom-level')?.textContent).toBe(
        `${preview.getZoom()}%`
      )
      toolbarButton('-').click()
      expect(preview.getZoom()).toBe(100)
      toolbarButton('-').click()
      expect(preview.getZoom()).toBeLessThan(100)
      toolbarButton('Reset').click()
      expect(preview.getZoom()).toBe(100)

      toolbarButton('Close').click()
      expect(preview.isOpen()).toBe(false)
      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('toolbar without optional controls', () => {
    it('renders only the print button when the other controls are off', () => {
      const preview = createPrintPreview('#test-content', {
        toolbar: {
          navigation: false,
          zoom: false,
          download: false,
          close: false,
          print: undefined,
        },
      })
      preview.open()

      const buttons = Array.from(document.querySelectorAll('.printkit-preview-toolbar button')).map(
        (button) => button.textContent
      )
      expect(buttons).toEqual(['Print'])
      expect(document.querySelector('.printkit-page-info')).toBeNull()
      expect(document.querySelector('.printkit-zoom-level')).toBeNull()
      preview.destroy()
    })
  })

  describe('before open', () => {
    it('keeps zoom and page state without a rendered modal', () => {
      const preview = createPrintPreview('#test-content')
      preview.zoomIn()
      expect(preview.getZoom()).toBeGreaterThan(100)
      preview.goToPage(1)
      expect(preview.getCurrentPage()).toBe(1)
      expect(preview.isOpen()).toBe(false)
    })
  })

  describe('zoom keys without a modifier', () => {
    it('ignores +, = and - unless Ctrl or Cmd is held', () => {
      const preview = createPrintPreview('#test-content')
      preview.open()
      for (const key of ['+', '=', '-']) {
        document.dispatchEvent(new KeyboardEvent('keydown', { key }))
      }
      expect(preview.getZoom()).toBe(100)
      preview.destroy()
    })
  })

  describe('accessibility', () => {
    const tab = (shiftKey = false) => {
      const event = new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey,
        bubbles: true,
        cancelable: true,
      })
      ;(document.activeElement ?? document.body).dispatchEvent(event)
      return event
    }

    it('is a labelled modal dialog that traps focus and restores it on close', () => {
      const opener = document.createElement('button')
      document.body.appendChild(opener)
      opener.focus()

      const preview = createPrintPreview('#test-content', { title: 'Invoice' })
      preview.open()
      const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
      expect(dialog.getAttribute('aria-modal')).toBe('true')
      expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)?.textContent).toBe(
        'Print preview: Invoice'
      )
      const untitled = createPrintPreview('#test-content', { title: '' })
      untitled.open()
      const untitledDialog = document.querySelectorAll<HTMLElement>('[role="dialog"]')[1]!
      expect(
        document.getElementById(untitledDialog.getAttribute('aria-labelledby')!)?.textContent
      ).toBe('Print preview')
      untitled.close()

      const buttons = Array.from(dialog.querySelectorAll('button'))
      expect(document.activeElement).toBe(buttons[0])
      expect(tab(true).defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(buttons[buttons.length - 1])
      expect(tab().defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(buttons[0])

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      expect(preview.isOpen()).toBe(false)
      expect(document.activeElement).toBe(opener)
      opener.remove()
    })

    it('leaves Tab inside the dialog to the browser and pulls stray focus back', () => {
      container.innerHTML = '<input id="field">'
      ;(document.activeElement as HTMLElement | null)?.blur()
      const preview = createPrintPreview('#test-content')
      preview.open()
      const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
      const buttons = Array.from(dialog.querySelectorAll('button'))

      buttons[1]!.focus()
      expect(tab().defaultPrevented).toBe(false)
      expect(tab(true).defaultPrevented).toBe(false)

      dialog.focus()
      expect(tab(true).defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(dialog.querySelector('input'))

      const outside = document.createElement('button')
      document.body.appendChild(outside)
      outside.focus()
      expect(tab().defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(buttons[0])
      outside.focus()
      expect(tab(true).defaultPrevented).toBe(true)

      // Nothing was focused before opening and the opener is gone: no restore
      outside.remove()
      preview.close()
      expect(document.activeElement).toBe(document.body)
    })

    it('does not restore focus to an element removed while the preview was open', () => {
      const opener = document.createElement('button')
      document.body.appendChild(opener)
      opener.focus()
      const preview = createPrintPreview('#test-content')
      preview.open()
      opener.remove()
      preview.close()
      expect(document.activeElement).not.toBe(opener)
    })

    it('wraps from a <summary>, the last tab stop of the content', () => {
      // A <summary> is focusable but was missing from the trap's list, so Tab
      // from it was left to the browser and focus left the modal.
      container.innerHTML = '<details><summary>More</summary><p>details</p></details>'
      const preview = createPrintPreview('#test-content')
      preview.open()
      const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
      dialog.querySelector<HTMLElement>('summary')!.focus()
      expect(tab().defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(dialog.querySelector('button'))
      expect(tab(true).defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(dialog.querySelector('summary'))
      preview.close()
    })

    it('skips controls the browser does not render (display: none, closed <details>)', () => {
      // jsdom has no layout (nor checkVisibility()): a stand-in gives the browser's answer.
      const proto = HTMLElement.prototype as { checkVisibility?: () => boolean }
      proto.checkVisibility = function (this: HTMLElement) {
        return !this.classList.contains('not-rendered')
      }
      try {
        container.innerHTML = '<input id="field"><button class="not-rendered">Hidden</button>'
        const preview = createPrintPreview('#test-content')
        preview.open()
        const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
        // (by tag: jsdom resolves '#field' to the original, outside the dialog)
        dialog.querySelector<HTMLElement>('input')!.focus()
        // The input is the last control the browser can focus: Tab wraps.
        expect(tab().defaultPrevented).toBe(true)
        expect(document.activeElement).toBe(dialog.querySelector('button'))
        expect(tab(true).defaultPrevented).toBe(true)
        expect(document.activeElement).toBe(dialog.querySelector('input'))
        preview.close()
      } finally {
        delete proto.checkVisibility
      }
    })

    it('keeps focus on the dialog when it has nothing to tab to', () => {
      container.innerHTML = '<p>text</p>'
      const preview = createPrintPreview('#test-content', { modal: { showToolbar: false } })
      preview.open()
      const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
      expect(document.activeElement).toBe(dialog)
      expect(tab().defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(dialog)
      preview.close()
    })
  })

  describe('option validation', () => {
    it('warns about invalid options like the Printer and previews A4', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
      try {
        createPrintPreview('#test-content', { pageSize: 'A5', orientation: 'landscape' })
        expect(warn).not.toHaveBeenCalled()

        const preview = createPrintPreview('#test-content', {
          pageSize: { width: 100 } as unknown as PageSize,
          orientation: 'sideways' as Orientation,
          margin: -5,
        })
        expect(warn.mock.calls.map((call) => call[0])).toEqual([
          'Custom page size must have width and height. Using default.',
          'Invalid orientation: sideways. Using default.',
          'Margin cannot be negative.',
        ])
        preview.open()
        expect(document.querySelector<HTMLElement>('.printkit-page')?.style.width).toBe('794px')
        preview.close()
      } finally {
        warn.mockRestore()
      }
    })
  })
})
