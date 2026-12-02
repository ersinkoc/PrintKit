import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type React from 'react'
import { usePDF } from '../../../../../src/adapters/react/hooks/usePDF'
import { PrintProvider } from '../../../../../src/adapters/react/provider'
import { PrintError } from '../../../../../src/errors'
import * as snapshot from '../../../../../src/utils/snapshot'

const renderDocumentPages = vi.mocked(snapshot.renderDocumentPages)

describe('usePDF hook', () => {
  let container: HTMLDivElement
  let click: typeof HTMLAnchorElement.prototype.click
  let downloads: string[]

  beforeEach(() => {
    container = document.createElement('div')
    container.id = 'test-content'
    container.innerHTML = '<p>Test content</p>'
    document.body.appendChild(container)
    downloads = []
    click = HTMLAnchorElement.prototype.click
    HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) {
      downloads.push(this.download)
    }
  })

  afterEach(() => {
    container.remove()
    HTMLAnchorElement.prototype.click = click
  })

  it('returns the export functions and initial state', () => {
    const { result } = renderHook(() => usePDF())
    expect(result.current.download).toBeInstanceOf(Function)
    expect(result.current.toBlob).toBeInstanceOf(Function)
    expect(result.current.toBase64).toBeInstanceOf(Function)
    expect(result.current.toDataURL).toBeInstanceOf(Function)
    expect(result.current.isExporting).toBe(false)
    expect(result.current.progress).toBe(0)
    expect(result.current.error).toBeNull()
  })

  it('keeps the same functions across re-renders', () => {
    const { result, rerender } = renderHook(() => usePDF({ quality: 0.5 }))
    const first = result.current
    rerender()
    expect(result.current.toBlob).toBe(first.toBlob)
    expect(result.current.download).toBe(first.download)
  })

  it('exports to Blob, base64 and data URL', async () => {
    const { result } = renderHook(() => usePDF())
    let blob: Blob | undefined
    let base64 = ''
    let dataURL = ''
    await act(async () => {
      blob = await result.current.toBlob(container)
      base64 = await result.current.toBase64(container)
      dataURL = await result.current.toDataURL(container)
    })
    expect(blob?.type).toBe('application/pdf')
    expect(atob(base64).startsWith('%PDF-1.4')).toBe(true)
    expect(dataURL.startsWith('data:application/pdf;base64,')).toBe(true)
    expect(result.current.progress).toBe(100)
    expect(result.current.isExporting).toBe(false)
  })

  it('downloads a PDF file', async () => {
    const { result } = renderHook(() => usePDF())
    await act(async () => {
      await result.current.download(container, 'invoice.pdf')
    })
    expect(downloads).toEqual(['invoice.pdf'])
    expect(result.current.progress).toBe(100)
  })

  it('tracks isExporting while an export runs', async () => {
    let release: (() => void) | undefined
    renderDocumentPages.mockImplementationOnce(async () => {
      await new Promise<void>((resolve) => {
        release = resolve
      })
      const canvas = document.createElement('canvas')
      canvas.toDataURL = () => `data:image/jpeg;base64,${btoa('x')}`
      return [canvas]
    })
    const { result } = renderHook(() => usePDF())
    let pending: Promise<Blob> | undefined
    act(() => {
      pending = result.current.toBlob(container)
    })
    expect(result.current.isExporting).toBe(true)
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
      release?.()
      await pending
    })
    expect(result.current.isExporting).toBe(false)
  })

  it('reports progress to the hook, its options and the call options', async () => {
    const hookProgress = vi.fn()
    const callProgress = vi.fn()
    const { result } = renderHook(() => usePDF({ onProgress: hookProgress }))
    await act(async () => {
      await result.current.toBlob(container, { onProgress: callProgress })
    })
    expect(hookProgress).toHaveBeenCalledWith(0)
    expect(hookProgress).toHaveBeenLastCalledWith(100)
    expect(callProgress).toHaveBeenLastCalledWith(100)
  })

  it('does not call the same progress callback twice', async () => {
    const onProgress = vi.fn()
    const { result } = renderHook(() => usePDF({ onProgress }))
    await act(async () => {
      await result.current.toBlob(container, { onProgress })
    })
    expect(onProgress.mock.calls.filter(([p]) => p === 100)).toHaveLength(1)
  })

  it('applies provider and hook options', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <PrintProvider defaultOptions={{ pageSize: 'Letter' }}>{children}</PrintProvider>
    )
    const { result } = renderHook(() => usePDF({ orientation: 'landscape' }), { wrapper })
    await act(async () => {
      await result.current.toBlob(container)
    })
    expect(renderDocumentPages).toHaveBeenLastCalledWith(
      [container],
      expect.objectContaining({ pageWidth: 1056, pageHeight: 816 }),
      expect.any(Object),
      expect.any(Function)
    )
  })

  it.each(['toBlob', 'toBase64', 'toDataURL'] as const)(
    'sets error state when %s fails',
    async (method) => {
      const { result } = renderHook(() => usePDF())
      let caught: unknown
      await act(async () => {
        try {
          await result.current[method]('#missing')
        } catch (e) {
          caught = e
        }
      })
      expect(caught).toBeInstanceOf(PrintError)
      expect(result.current.error).toBe(caught)
      expect(result.current.isExporting).toBe(false)
    }
  )

  it('sets error state when download fails, and clears it', async () => {
    const { result } = renderHook(() => usePDF())
    await act(async () => {
      await expect(result.current.download('#missing', 'x.pdf')).rejects.toThrow(PrintError)
    })
    expect(result.current.error?.code).toBe('ELEMENT_NOT_FOUND')
    act(() => result.current.clearError())
    expect(result.current.error).toBeNull()
  })

  it('wraps errors that are not PrintErrors', async () => {
    renderDocumentPages.mockRejectedValueOnce(new Error('canvas exploded'))
    renderDocumentPages.mockRejectedValueOnce('a string')
    const { result } = renderHook(() => usePDF())
    await act(async () => {
      await expect(result.current.toBlob(container)).rejects.toMatchObject({
        name: 'PrintError',
        code: 'PDF_EXPORT_FAILED',
        message: 'canvas exploded',
      })
      await expect(result.current.toDataURL(container)).rejects.toMatchObject({
        message: 'Unknown error',
      })
    })
  })

  it('fails with an error after unmount', async () => {
    const { result, unmount } = renderHook(() => usePDF())
    const { toBlob } = result.current
    unmount()
    await expect(toBlob(container)).rejects.toThrow('PDF exporter not initialized')
  })
})
