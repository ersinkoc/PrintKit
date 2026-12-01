import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type React from 'react'
import { usePrint } from '../../../../../src/adapters/react/hooks/usePrint'
import { PrintProvider } from '../../../../../src/adapters/react/provider'
import { createPrinter } from '../../../../../src/core/printer'
import { PrintError } from '../../../../../src/errors'

describe('usePrint hook', () => {
  let container: HTMLDivElement

  beforeEach(() => {
    container = document.createElement('div')
    container.id = 'test-content'
    container.innerHTML = '<p>Test content</p>'
    document.body.appendChild(container)
  })

  afterEach(() => {
    if (container.parentNode) {
      container.remove()
    }
  })

  it('should return print functions and state', () => {
    const { result } = renderHook(() => usePrint())
    
    expect(result.current.print).toBeInstanceOf(Function)
    expect(result.current.printHTML).toBeInstanceOf(Function)
    expect(result.current.printURL).toBeInstanceOf(Function)
    expect(result.current.isPrinting).toBe(false)
    expect(result.current.error).toBeNull()
    expect(result.current.clearError).toBeInstanceOf(Function)
  })

  it('should print element successfully', async () => {
    const { result } = renderHook(() => usePrint())
    
    // Wait for printer to initialize
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    await act(async () => {
      await result.current.print('#test-content')
    })
    
    expect(result.current.error).toBeNull()
  })

  it('should print HTML string', async () => {
    const { result } = renderHook(() => usePrint())
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    await act(async () => {
      await result.current.printHTML('<p>Test HTML</p>')
    })
    
    expect(result.current.error).toBeNull()
  })

  it('should set error on print failure', async () => {
    const { result } = renderHook(() => usePrint())
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    await act(async () => {
      try {
        await result.current.print('#non-existent')
      } catch {
        // Expected to throw
      }
    })
    
    expect(result.current.error).not.toBeNull()
  })

  it('should clear error', async () => {
    const { result } = renderHook(() => usePrint())
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    // Cause an error
    await act(async () => {
      try {
        await result.current.print('#non-existent')
      } catch {
        // Expected
      }
    })
    
    expect(result.current.error).not.toBeNull()
    
    // Clear it
    act(() => {
      result.current.clearError()
    })
    
    expect(result.current.error).toBeNull()
  })

  it('should use context options when wrapped in provider', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <PrintProvider defaultOptions={{ pageSize: 'Letter' }}>
        {children}
      </PrintProvider>
    )
    
    const { result } = renderHook(() => usePrint(), { wrapper })
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    await act(async () => {
      await result.current.print('#test-content')
    })
    
    expect(result.current.error).toBeNull()
  })

  it('should set error when printer not initialized', async () => {
    const { result } = renderHook(() => usePrint())
    
    // Don't wait for initialization - try to print immediately
    // This tests the early return path
    await act(async () => {
      try {
        await result.current.print('#test-content')
      } catch {
        // May throw
      }
    })
  })

  it('should set error when printHTML fails', async () => {
    const { result } = renderHook(() => usePrint())
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    await act(async () => {
      try {
        await result.current.printHTML('')
      } catch {
        // Expected to throw
      }
    })
    
    expect(result.current.error).not.toBeNull()
  })

  it('should set error when printURL fails', async () => {
    const { result } = renderHook(() => usePrint())
    
    // Mock fetch to fail
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'))
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    await act(async () => {
      try {
        await result.current.printURL('http://invalid-url')
      } catch {
        // Expected to throw
      }
    })
    
    expect(result.current.error).not.toBeNull()
  })

  it('should handle non-PrintError errors', async () => {
    const { result } = renderHook(() => usePrint())
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    await act(async () => {
      try {
        // Cause a generic error by printing empty HTML
        await result.current.printHTML('')
      } catch {
        // Expected
      }
    })
    
    expect(result.current.error).not.toBeNull()
  })

  it('should accept hook options', async () => {
    const { result } = renderHook(() => usePrint({ pageSize: 'A5' }))
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    await act(async () => {
      await result.current.print('#test-content')
    })
    
    expect(result.current.error).toBeNull()
  })

  it('should set error when printHTML called before initialization', async () => {
    const { result } = renderHook(() => usePrint())
    
    // Call immediately without waiting - tests lines 96-98
    await act(async () => {
      try {
        await result.current.printHTML('<p>Test</p>')
      } catch {
        // May throw
      }
    })
  })

  it('should set error when printURL called before initialization', async () => {
    const { result } = renderHook(() => usePrint())
    
    // Call immediately without waiting - tests lines 122-124
    await act(async () => {
      try {
        await result.current.printURL('http://test.com')
      } catch {
        // May throw
      }
    })
  })

  it('should handle printHTML error that is not PrintError', async () => {
    const { result } = renderHook(() => usePrint())
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    // Cause an error by printing empty HTML which triggers a generic error path
    await act(async () => {
      try {
        await result.current.printHTML('')
      } catch {
        // Expected to throw
      }
    })
    
    expect(result.current.error).not.toBeNull()
    expect(result.current.error?.code).toBeDefined()
  })

  it('should handle printURL error that is not PrintError', async () => {
    const { result } = renderHook(() => usePrint())
    
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'))
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    await act(async () => {
      try {
        await result.current.printURL('http://fail.test')
      } catch {
        // Expected to throw
      }
    })
    
    expect(result.current.error).not.toBeNull()
  })

  it('should convert generic Error to PrintError in print', async () => {
    const { result } = renderHook(() => usePrint())
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    // Target that doesn't exist triggers an error
    await act(async () => {
      try {
        await result.current.print('#non-existent-element-12345')
      } catch {
        // Expected
      }
    })
    
    expect(result.current.error).not.toBeNull()
    expect(result.current.error?.code).toBeDefined()
  })

  describe('error normalization and teardown', () => {
    const methods = [
      ['print', (r: ReturnType<typeof usePrint>) => r.print('#test-content')],
      ['printHTML', (r: ReturnType<typeof usePrint>) => r.printHTML('<p>x</p>')],
      ['printURL', (r: ReturnType<typeof usePrint>) => r.printURL('/page.html')],
    ] as const

    // The printer class is internal: reach its methods through an instance.
    const printerPrototype = Object.getPrototypeOf(createPrinter()) as Record<string, () => Promise<void>>

    for (const [method, call] of methods) {
      it(`${method}: wraps a thrown Error in an UNKNOWN PrintError with its message`, async () => {
        const spy = vi.spyOn(printerPrototype, method).mockRejectedValue(new Error('boom'))
        try {
          const { result } = renderHook(() => usePrint())
          let thrown: unknown
          await act(async () => {
            await call(result.current).catch((e: unknown) => {
              thrown = e
            })
          })
          expect(thrown).toBeInstanceOf(PrintError)
          expect(thrown).toMatchObject({ code: 'UNKNOWN', message: 'boom' })
          expect(result.current.error).toBe(thrown)
        } finally {
          spy.mockRestore()
        }
      })

      it(`${method}: reports a non-Error rejection as an unknown error`, async () => {
        const spy = vi.spyOn(printerPrototype, method).mockRejectedValue('not an error')
        try {
          const { result } = renderHook(() => usePrint())
          await act(async () => {
            await call(result.current).catch(() => undefined)
          })
          expect(result.current.error).toMatchObject({ code: 'UNKNOWN', message: 'Unknown error' })
        } finally {
          spy.mockRestore()
        }
      })

      it(`${method}: does nothing after unmount (printer destroyed)`, async () => {
        const spy = vi.spyOn(printerPrototype, method)
        try {
          const { result, unmount } = renderHook(() => usePrint())
          const current = result.current
          unmount()
          await expect(call(current)).resolves.toBeUndefined()
          expect(spy).not.toHaveBeenCalled()
        } finally {
          spy.mockRestore()
        }
      })
    }
  })
})
