/**
 * Real-browser checks of the preview dialog (Chromium): trusted Tab /
 * Shift+Tab / Escape presses, focus moving into the dialog and back to the
 * opener, the page laid out at the paper size, and the toolbar's download.
 * Run with `npm run test:browser`.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { createPrintPreview } from '../../src/index'
import type { PreviewOptions, PrintPreview } from '../../src/index'
import { commands, frames, trackObjectURLs } from './helpers'

let opener: HTMLButtonElement
const previews: PrintPreview[] = []

beforeEach(() => {
  document.body.innerHTML = `
    <button id="opener">Preview</button>
    <article id="doc">
      <h1>Quarterly report</h1>
      <p>Lorem ipsum</p>
    </article>
    <button id="after">after</button>
  `
  opener = document.getElementById('opener') as HTMLButtonElement
})

afterEach(() => {
  previews.splice(0).forEach((preview) => preview.destroy())
  document.body.replaceChildren()
})

function preview(options: PreviewOptions = {}, target = '#doc') {
  const instance = createPrintPreview(target, { copyStyles: false, ...options })
  previews.push(instance)
  opener.addEventListener('click', () => instance.open())
  return instance
}

const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')!
const active = () => {
  const element = document.activeElement as HTMLElement | null
  return element?.id || element?.textContent?.trim() || element?.tagName || 'none'
}

/** Presses Tab `count` times and lists where focus went. */
async function tab(count: number, shift = false): Promise<string[]> {
  const visited: string[] = []
  for (let i = 0; i < count; i++) {
    await userEvent.keyboard(shift ? '{Shift>}{Tab}{/Shift}' : '{Tab}')
    visited.push(active())
  }
  return visited
}

const TOOLBAR = ['< Prev', 'Next >', '-', '+', 'Reset', 'Print', 'Download', 'Close']

describe('preview dialog accessibility', () => {
  test('opening moves focus in; Tab and Shift+Tab stay inside; Escape returns focus', async () => {
    const closed: string[] = []
    const instance = preview({ title: 'Q3', onClose: () => closed.push('closed') })
    await userEvent.click(opener)
    expect(instance.isOpen()).toBe(true)
    expect(dialog().getAttribute('aria-modal')).toBe('true')
    const title = document.getElementById(dialog().getAttribute('aria-labelledby')!)
    expect(title?.textContent).toBe('Print preview: Q3')
    expect(active()).toBe('< Prev')

    // Forward through every control and around again.
    expect(await tab(TOOLBAR.length)).toEqual([...TOOLBAR.slice(1), TOOLBAR[0]])
    // Backwards from the first control wraps to the last.
    expect(await tab(2, true)).toEqual(['Close', 'Download'])

    await userEvent.keyboard('{Escape}')
    expect(instance.isOpen()).toBe(false)
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(document.activeElement).toBe(opener)
    expect(closed).toEqual(['closed'])
  })

  test('focusable content of the previewed document is part of the cycle', async () => {
    document.getElementById('doc')!.insertAdjacentHTML(
      'beforeend',
      `<a href="#terms" id="terms-link">Terms</a>
       <input id="field" value="filled">
       <button id="hidden-action" style="display: none">Hidden</button>
       <details><summary id="more">More</summary><button id="inside-details">Inside</button></details>`
    )
    preview()
    await userEvent.click(opener)
    const content = dialog().querySelector('.printkit-preview-content')!
    // Clones of the document's controls carry the same ids; look them up in the dialog.
    const id = (element: Element | null) =>
      element && content.contains(element) ? `#${element.id}` : active()
    const visited: string[] = []
    for (let i = 0; i < TOOLBAR.length + 3; i++) {
      await userEvent.keyboard('{Tab}')
      visited.push(id(document.activeElement))
      expect(dialog().contains(document.activeElement), visited.join(' → ')).toBe(true)
    }
    expect(visited).toEqual([...TOOLBAR.slice(1), '#terms-link', '#field', '#more', TOOLBAR[0]])
    expect(await tab(1, true)).toEqual(['more'])
  })

  test('closing with the Close button returns focus; a removed opener leaves focus alone', async () => {
    const instance = preview()
    await userEvent.click(opener)
    const close = [...dialog().querySelectorAll('button')].find(
      (button) => button.textContent === 'Close'
    )!
    await userEvent.click(close)
    expect(instance.isOpen()).toBe(false)
    expect(document.activeElement).toBe(opener)

    await userEvent.click(opener)
    opener.remove()
    await userEvent.keyboard('{Escape}')
    expect(instance.isOpen()).toBe(false)
    expect(document.activeElement).toBe(document.body)
  })

  test('arrow keys page and Ctrl+= / Ctrl+- zoom (keeping the browser zoom)', async () => {
    document.getElementById('doc')!.style.height = '3000px'
    const instance = preview()
    await userEvent.click(opener)
    expect(instance.getTotalPages()).toBeGreaterThan(1)
    await userEvent.keyboard('{ArrowRight}')
    expect(instance.getCurrentPage()).toBe(2)
    await userEvent.keyboard('{ArrowLeft}')
    expect(instance.getCurrentPage()).toBe(1)

    const prevented: boolean[] = []
    const record = (event: KeyboardEvent) => prevented.push(event.defaultPrevented)
    window.addEventListener('keydown', record)
    try {
      await userEvent.keyboard('{Control>}={/Control}')
      expect(instance.getZoom()).toBe(125)
      await userEvent.keyboard('{Control>}-{/Control}{Control>}-{/Control}')
      expect(instance.getZoom()).toBe(75)
    } finally {
      window.removeEventListener('keydown', record)
    }
    expect(prevented.filter(Boolean)).toHaveLength(3)
    expect(dialog().querySelector('.printkit-zoom-level')!.textContent).toBe('75%')
  })
})

describe('preview layout', () => {
  test.each([
    ['A4', 'portrait', [794, 1123]],
    ['Letter', 'landscape', [1056, 816]],
  ] as const)('%s %s pages are laid out at the paper size', async (pageSize, orientation, size) => {
    const instance = preview({ pageSize, orientation, margin: '10mm' })
    instance.open()
    await frames()
    const page = dialog().querySelector<HTMLElement>('.printkit-page')!
    const style = getComputedStyle(page)
    expect(Math.round(parseFloat(style.width))).toBe(size[0])
    expect(Math.round(parseFloat(style.minHeight))).toBe(size[1])
    expect(Math.round(parseFloat(style.paddingTop))).toBe(38)
    instance.setZoom(50)
    expect(Math.round(page.getBoundingClientRect().width)).toBe(Math.round(size[0] / 2))
  })
})

describe('download from the preview', () => {
  test('the PDF download completes before its object URL is revoked', async () => {
    const urls = trackObjectURLs()
    try {
      const downloaded: string[] = []
      const instance = preview({ onDownload: () => downloaded.push('done') })
      await userEvent.click(opener)
      await commands.armDownload()
      const button = [...dialog().querySelectorAll('button')].find(
        (candidate) => candidate.textContent === 'Download'
      )!
      await userEvent.click(button)
      const download = await commands.takeDownload()
      expect(download).toMatchObject({ filename: 'document.pdf', failure: null })
      expect(download.head).toMatch(/^%PDF-1\.4/)
      expect(download.tail).toContain('%%EOF')
      await expect.poll(() => downloaded).toEqual(['done'])
      await expect.poll(() => urls.calls.length).toBe(2)
      const [created, revoked] = urls.calls
      expect(revoked).toBe(created!.replace('create', 'revoke'))
      expect(instance.isOpen()).toBe(true)
    } finally {
      urls.restore()
    }
  })
})
