import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { createRef } from 'react'
import { PrintButton } from '../../../../../src/adapters/react/components/PrintButton'
import { PrintProvider } from '../../../../../src/adapters/react/provider'

describe('PrintButton component', () => {
  let container: HTMLDivElement

  beforeEach(() => {
    container = document.createElement('div')
    container.id = 'print-target'
    container.innerHTML = '<p>Print me</p>'
    document.body.appendChild(container)
  })

  afterEach(() => {
    if (container.parentNode) {
      container.remove()
    }
  })

  it('should render button with children', () => {
    render(
      <PrintProvider>
        <PrintButton target="#print-target">Print Document</PrintButton>
      </PrintProvider>
    )

    expect(screen.getByText('Print Document')).toBeDefined()
  })

  it('should render default text when no children', () => {
    render(
      <PrintProvider>
        <PrintButton target="#print-target" />
      </PrintProvider>
    )

    expect(screen.getByText('Print')).toBeDefined()
  })

  it('should apply custom className', () => {
    render(
      <PrintProvider>
        <PrintButton className="btn-primary" target="#print-target">
          Print
        </PrintButton>
      </PrintProvider>
    )

    expect(screen.getByText('Print').className).toContain('btn-primary')
  })

  it('should be a button element', () => {
    render(
      <PrintProvider>
        <PrintButton target="#print-target">Print</PrintButton>
      </PrintProvider>
    )

    const button = screen.getByText('Print')
    expect(button.tagName).toBe('BUTTON')
  })

  it('should start enabled when not printing', async () => {
    render(
      <PrintProvider>
        <PrintButton target="#print-target">Print</PrintButton>
      </PrintProvider>
    )

    // Wait for initialization
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })

    const button = screen.getByText<HTMLButtonElement>('Print')
    expect(button.disabled).toBe(false)
  })

  it('should handle click', async () => {
    render(
      <PrintProvider>
        <PrintButton target="#print-target">Print</PrintButton>
      </PrintProvider>
    )

    // Wait for initialization
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })

    const button = screen.getByText('Print')

    await act(async () => {
      fireEvent.click(button)
      await new Promise((resolve) => setTimeout(resolve, 100))
    })
  })

  it('should call onPrintStart', async () => {
    const onPrintStart = vi.fn()

    render(
      <PrintProvider>
        <PrintButton target="#print-target" onPrintStart={onPrintStart}>
          Print
        </PrintButton>
      </PrintProvider>
    )

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })

    const button = screen.getByText('Print')

    await act(async () => {
      fireEvent.click(button)
      await new Promise((resolve) => setTimeout(resolve, 100))
    })

    expect(onPrintStart).toHaveBeenCalled()
  })

  it('should call onPrintComplete on success', async () => {
    const onPrintComplete = vi.fn()
    const onPrintStart = vi.fn()

    render(
      <PrintProvider>
        <PrintButton
          target="#print-target"
          onPrintComplete={onPrintComplete}
          onPrintStart={onPrintStart}
        >
          Print
        </PrintButton>
      </PrintProvider>
    )

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 100))
    })

    const button = screen.getByText('Print')

    // Click and wait for async operations to resolve
    await act(async () => {
      fireEvent.click(button)
      // Allow time for iframe load event and print to complete
      await new Promise((resolve) => setTimeout(resolve, 200))
    })

    // onPrintStart should be called immediately
    expect(onPrintStart).toHaveBeenCalled()

    // Give more time for async print to complete
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 500))
    })

    // onPrintComplete should be called after print resolves
    expect(onPrintComplete).toHaveBeenCalled()
  })

  it('should accept targetRef', async () => {
    const targetRef = createRef<HTMLDivElement>()

    render(
      <PrintProvider>
        <div ref={targetRef}>Target content</div>
        <PrintButton targetRef={targetRef}>Print</PrintButton>
      </PrintProvider>
    )

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })

    const button = screen.getByText('Print')

    await act(async () => {
      fireEvent.click(button)
      await new Promise((resolve) => setTimeout(resolve, 100))
    })
  })

  it('should log error when no target specified', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    render(
      <PrintProvider>
        <PrintButton>Print</PrintButton>
      </PrintProvider>
    )

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })

    const button = screen.getByText('Print')

    await act(async () => {
      fireEvent.click(button)
    })

    expect(consoleSpy).toHaveBeenCalledWith('PrintButton: No target specified')
    consoleSpy.mockRestore()
  })

  it('should support render prop', () => {
    render(
      <PrintProvider>
        <PrintButton
          target="#print-target"
          render={({ print, isPrinting }) => (
            <button onClick={() => void print()} disabled={isPrinting}>
              Custom Button
            </button>
          )}
        />
      </PrintProvider>
    )

    expect(screen.getByText('Custom Button')).toBeDefined()
  })

  it('should be disabled when manually set', () => {
    render(
      <PrintProvider>
        <PrintButton target="#print-target" disabled>
          Print
        </PrintButton>
      </PrintProvider>
    )

    const button = screen.getByText<HTMLButtonElement>('Print')
    expect(button.disabled).toBe(true)
  })

  it('should call original onClick handler', async () => {
    const onClick = vi.fn()

    render(
      <PrintProvider>
        <PrintButton target="#print-target" onClick={onClick}>
          Print
        </PrintButton>
      </PrintProvider>
    )

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })

    const button = screen.getByText('Print')

    await act(async () => {
      fireEvent.click(button)
    })

    expect(onClick).toHaveBeenCalled()
  })

  it('should call onPrintError when print fails', async () => {
    const onPrintError = vi.fn()
    const onPrintStart = vi.fn()

    render(
      <PrintProvider>
        <PrintButton
          target="#non-existent-target"
          onPrintStart={onPrintStart}
          onPrintError={onPrintError}
        >
          Print
        </PrintButton>
      </PrintProvider>
    )

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })

    const button = screen.getByText('Print')

    await act(async () => {
      fireEvent.click(button)
      await new Promise((resolve) => setTimeout(resolve, 200))
    })

    expect(onPrintStart).toHaveBeenCalled()
    expect(onPrintError).toHaveBeenCalled()
  })

  it('should use render prop with print function', async () => {
    const printFn = vi.fn()

    render(
      <PrintProvider>
        <PrintButton
          target="#print-target"
          render={({ print, isPrinting, error }) => (
            <div>
              <button
                onClick={() => {
                  printFn()
                  void print()
                }}
                data-testid="custom-btn"
              >
                {isPrinting ? 'Printing...' : 'Custom Print'}
              </button>
              {error && <span data-testid="error">{error.message}</span>}
            </div>
          )}
        />
      </PrintProvider>
    )

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })

    const button = screen.getByTestId('custom-btn')
    expect(button).toBeDefined()
    expect(screen.getByText('Custom Print')).toBeDefined()

    await act(async () => {
      fireEvent.click(button)
      await new Promise((resolve) => setTimeout(resolve, 100))
    })

    expect(printFn).toHaveBeenCalled()
  })

  it('should handle render prop with no target', async () => {
    render(
      <PrintProvider>
        <PrintButton
          render={({ print, isPrinting }) => (
            <button onClick={() => void print()} data-testid="no-target-btn">
              {isPrinting ? 'Printing...' : 'Print'}
            </button>
          )}
        />
      </PrintProvider>
    )

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })

    const button = screen.getByTestId('no-target-btn')

    // Should not throw when clicking with no target
    await act(async () => {
      fireEvent.click(button)
      await new Promise((resolve) => setTimeout(resolve, 100))
    })

    expect(button).toBeDefined()
  })
})
