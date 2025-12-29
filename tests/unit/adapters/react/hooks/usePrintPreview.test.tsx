import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import React, { useRef, MutableRefObject } from 'react'
import { usePrintPreview } from '../../../../../src/adapters/react/hooks/usePrintPreview'

describe('usePrintPreview hook', () => {
  let container: HTMLDivElement
  let containerRef: MutableRefObject<HTMLDivElement | null>

  beforeEach(() => {
    container = document.createElement('div')
    container.id = 'test-content'
    container.innerHTML = '<p>Test content</p>'
    document.body.appendChild(container)
    containerRef = { current: container }
  })

  afterEach(() => {
    if (container.parentNode) {
      container.remove()
    }
    // Clean up any modals
    document.querySelectorAll('.printkit-preview-modal').forEach(el => el.remove())
  })

  it('should return preview controls', () => {
    const nullRef: MutableRefObject<HTMLDivElement | null> = { current: null }
    const { result } = renderHook(() => usePrintPreview(nullRef))
    
    expect(result.current.open).toBeInstanceOf(Function)
    expect(result.current.close).toBeInstanceOf(Function)
    expect(result.current.print).toBeInstanceOf(Function)
    expect(result.current.download).toBeInstanceOf(Function)
    expect(result.current.isOpen).toBe(false)
    expect(result.current.zoom).toBe(100)
    expect(result.current.currentPage).toBe(1)
    expect(result.current.totalPages).toBe(1)
  })

  it('should open preview when ref has element', () => {
    const { result } = renderHook(() => usePrintPreview(containerRef))
    
    act(() => {
      result.current.open()
    })
    
    expect(result.current.isOpen).toBe(true)
    expect(document.querySelector('.printkit-preview-modal')).not.toBeNull()
  })

  it('should close preview', () => {
    const { result } = renderHook(() => usePrintPreview(containerRef))
    
    act(() => {
      result.current.open()
    })
    
    expect(result.current.isOpen).toBe(true)
    
    act(() => {
      result.current.close()
    })
    
    expect(result.current.isOpen).toBe(false)
  })

  it('should not open when ref is null', () => {
    const nullRef: MutableRefObject<HTMLDivElement | null> = { current: null }
    const { result } = renderHook(() => usePrintPreview(nullRef))
    
    act(() => {
      result.current.open()
    })
    
    expect(result.current.isOpen).toBe(false)
  })

  it('should print from preview', async () => {
    const { result } = renderHook(() => usePrintPreview(containerRef))
    
    act(() => {
      result.current.open()
    })
    
    await act(async () => {
      await result.current.print()
    })
    
    // Should not throw
  })

  it('should download from preview', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    
    const { result } = renderHook(() => usePrintPreview(containerRef))
    
    act(() => {
      result.current.open()
    })
    
    await act(async () => {
      await result.current.download('test.pdf')
    })
    
    consoleSpy.mockRestore()
  })

  it('should accept preview options', () => {
    const { result } = renderHook(() => usePrintPreview(containerRef, {
      pageSize: 'Letter',
      modal: {
        width: '80%',
        height: '90vh',
      },
    }))
    
    act(() => {
      result.current.open()
    })
    
    expect(result.current.isOpen).toBe(true)
  })

  it('should update zoom when open', () => {
    const { result } = renderHook(() => usePrintPreview(containerRef))
    
    act(() => {
      result.current.open()
    })
    
    expect(result.current.zoom).toBe(100)
    
    act(() => {
      result.current.zoomIn()
    })
    
    expect(result.current.zoom).toBeGreaterThan(100)
  })

  it('should clean up on unmount', () => {
    const { result, unmount } = renderHook(() => usePrintPreview(containerRef))
    
    act(() => {
      result.current.open()
    })
    
    expect(document.querySelector('.printkit-preview-modal')).not.toBeNull()
    
    unmount()
    
    expect(document.querySelector('.printkit-preview-modal')).toBeNull()
  })

  it('should zoom out', () => {
    const { result } = renderHook(() => usePrintPreview(containerRef))
    
    act(() => {
      result.current.open()
    })
    
    act(() => {
      result.current.zoomIn()
      result.current.zoomIn()
    })
    
    const zoomedIn = result.current.zoom
    
    act(() => {
      result.current.zoomOut()
    })
    
    expect(result.current.zoom).toBeLessThan(zoomedIn)
  })

  it('should reset zoom', () => {
    const { result } = renderHook(() => usePrintPreview(containerRef))
    
    act(() => {
      result.current.open()
    })
    
    act(() => {
      result.current.zoomIn()
    })
    
    expect(result.current.zoom).not.toBe(100)
    
    act(() => {
      result.current.resetZoom()
    })
    
    expect(result.current.zoom).toBe(100)
  })

  it('should navigate pages', () => {
    const { result } = renderHook(() => usePrintPreview(containerRef))
    
    act(() => {
      result.current.open()
    })
    
    expect(result.current.currentPage).toBe(1)
    
    // nextPage won't change if there's only 1 page
    act(() => {
      result.current.nextPage()
    })
    
    // But we can still test the function exists
    act(() => {
      result.current.prevPage()
    })
    
    act(() => {
      result.current.goToPage(1)
    })
    
    expect(result.current.currentPage).toBe(1)
  })

  it('should set zoom to specific level', () => {
    const { result } = renderHook(() => usePrintPreview(containerRef))
    
    act(() => {
      result.current.open()
    })
    
    act(() => {
      result.current.setZoom(150)
    })
    
    expect(result.current.zoom).toBe(150)
  })

  it('should call onClose callback when closing', () => {
    const onClose = vi.fn()
    const { result } = renderHook(() => usePrintPreview(containerRef, { onClose }))
    
    act(() => {
      result.current.open()
    })
    
    act(() => {
      result.current.close()
    })
    
    expect(onClose).toHaveBeenCalled()
  })
})
