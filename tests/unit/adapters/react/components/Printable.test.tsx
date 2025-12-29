import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import React, { createRef } from 'react'
import { Printable, PrintableRef } from '../../../../../src/adapters/react/components/Printable'
import { PrintProvider } from '../../../../../src/adapters/react/provider'

describe('Printable component', () => {
  it('should render children', () => {
    render(
      <PrintProvider>
        <Printable>
          <p>Content to print</p>
        </Printable>
      </PrintProvider>
    )
    
    expect(screen.getByText('Content to print')).toBeDefined()
  })

  it('should apply custom id', () => {
    const { container } = render(
      <PrintProvider>
        <Printable id="my-printable">
          <p>Content</p>
        </Printable>
      </PrintProvider>
    )
    
    expect(container.querySelector('#my-printable')).not.toBeNull()
  })

  it('should apply custom className', () => {
    const { container } = render(
      <PrintProvider>
        <Printable className="custom-class">
          <p>Content</p>
        </Printable>
      </PrintProvider>
    )
    
    expect(container.querySelector('.custom-class')).not.toBeNull()
  })

  it('should apply custom style', () => {
    const { container } = render(
      <PrintProvider>
        <Printable style={{ backgroundColor: 'red' }}>
          <p>Content</p>
        </Printable>
      </PrintProvider>
    )
    
    const div = container.firstChild as HTMLElement
    expect(div.style.backgroundColor).toBe('red')
  })

  it('should render as div element', () => {
    const { container } = render(
      <PrintProvider>
        <Printable>
          <p>Content</p>
        </Printable>
      </PrintProvider>
    )
    
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.tagName).toBe('DIV')
  })

  it('should render multiple children', () => {
    render(
      <PrintProvider>
        <Printable>
          <p>First</p>
          <p>Second</p>
        </Printable>
      </PrintProvider>
    )
    
    expect(screen.getByText('First')).toBeDefined()
    expect(screen.getByText('Second')).toBeDefined()
  })

  it('should expose ref with print method', async () => {
    const ref = createRef<PrintableRef>()
    
    render(
      <PrintProvider>
        <Printable ref={ref}>
          <p>Content</p>
        </Printable>
      </PrintProvider>
    )
    
    // Wait for hook initialization
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    expect(ref.current).not.toBeNull()
    expect(ref.current?.print).toBeInstanceOf(Function)
    expect(ref.current?.getElement).toBeInstanceOf(Function)
  })

  it('should expose getElement method that returns the container', async () => {
    const ref = createRef<PrintableRef>()
    
    render(
      <PrintProvider>
        <Printable ref={ref} id="test-container">
          <p>Content</p>
        </Printable>
      </PrintProvider>
    )
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    const element = ref.current?.getElement()
    expect(element).not.toBeNull()
    expect(element?.id).toBe('test-container')
  })

  it('should call print method via ref', async () => {
    const ref = createRef<PrintableRef>()
    
    render(
      <PrintProvider>
        <Printable ref={ref}>
          <p>Printable content</p>
        </Printable>
      </PrintProvider>
    )
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100))
    })
    
    // Call print via ref
    await act(async () => {
      await ref.current?.print()
    })
    
    // Should complete without error
    expect(ref.current).not.toBeNull()
  })

  it('should call print method with options via ref', async () => {
    const ref = createRef<PrintableRef>()
    
    render(
      <PrintProvider>
        <Printable ref={ref}>
          <p>Content</p>
        </Printable>
      </PrintProvider>
    )
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100))
    })
    
    // Call print with options
    await act(async () => {
      await ref.current?.print({ pageSize: 'Letter' })
    })
    
    expect(ref.current).not.toBeNull()
  })

  it('should not throw when print called with null container', async () => {
    const ref = createRef<PrintableRef>()
    
    const { unmount } = render(
      <PrintProvider>
        <Printable ref={ref}>
          <p>Content</p>
        </Printable>
      </PrintProvider>
    )
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    // Get the print function reference
    const printFn = ref.current?.print
    
    // Unmount to set container to null
    unmount()
    
    // Should not throw even if container is gone
    await act(async () => {
      await printFn?.()
    })
  })
})
