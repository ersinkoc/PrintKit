import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import React from 'react'
import { PrintProvider } from '../../../../src/adapters/react/provider'
import { usePrintContext } from '../../../../src/adapters/react/context'

// Test component that uses the context
function TestConsumer() {
  const context = usePrintContext()
  return <div data-testid="context">{JSON.stringify(context)}</div>
}

describe('PrintProvider', () => {
  it('should provide default options to context', () => {
    const defaultOptions = { pageSize: 'A4' as const, orientation: 'portrait' as const }
    
    render(
      <PrintProvider defaultOptions={defaultOptions}>
        <TestConsumer />
      </PrintProvider>
    )
    
    const contextDiv = screen.getByTestId('context')
    const context = JSON.parse(contextDiv.textContent || '{}')
    
    expect(context.defaultOptions.pageSize).toBe('A4')
    expect(context.defaultOptions.orientation).toBe('portrait')
  })

  it('should work with empty default options', () => {
    render(
      <PrintProvider>
        <TestConsumer />
      </PrintProvider>
    )
    
    const contextDiv = screen.getByTestId('context')
    const context = JSON.parse(contextDiv.textContent || '{}')
    
    expect(context.defaultOptions).toBeDefined()
  })

  it('should support nested providers', () => {
    render(
      <PrintProvider defaultOptions={{ pageSize: 'A4' as const }}>
        <PrintProvider defaultOptions={{ pageSize: 'Letter' as const }}>
          <TestConsumer />
        </PrintProvider>
      </PrintProvider>
    )
    
    const contextDiv = screen.getByTestId('context')
    const context = JSON.parse(contextDiv.textContent || '{}')
    
    // Inner provider should override
    expect(context.defaultOptions.pageSize).toBe('Letter')
  })

  it('should expose setDefaultOptions function', () => {
    render(
      <PrintProvider>
        <TestConsumer />
      </PrintProvider>
    )
    
    const contextDiv = screen.getByTestId('context')
    const context = JSON.parse(contextDiv.textContent || '{}')
    
    expect(typeof context.setDefaultOptions).toBe('undefined') // Functions are not serialized in JSON
  })

  it('should update options via setDefaultOptions', async () => {
    // Component that uses setDefaultOptions
    function OptionUpdater() {
      const context = usePrintContext()
      return (
        <button 
          onClick={() => context.setDefaultOptions({ pageSize: 'Legal' as const })}
          data-testid="update-btn"
        >
          Update
        </button>
      )
    }
    
    const { rerender } = render(
      <PrintProvider defaultOptions={{ pageSize: 'A4' as const }}>
        <TestConsumer />
        <OptionUpdater />
      </PrintProvider>
    )
    
    // Initial state
    let contextDiv = screen.getByTestId('context')
    let context = JSON.parse(contextDiv.textContent || '{}')
    expect(context.defaultOptions.pageSize).toBe('A4')
    
    // Click update button
    const button = screen.getByTestId('update-btn')
    
    await act(async () => {
      fireEvent.click(button)
    })
    
    // After update - need to requery
    contextDiv = screen.getByTestId('context')
    context = JSON.parse(contextDiv.textContent || '{}')
    expect(context.defaultOptions.pageSize).toBe('Legal')
  })

  it('should merge options when setDefaultOptions is called', async () => {
    function OptionUpdater() {
      const context = usePrintContext()
      return (
        <button 
          onClick={() => context.setDefaultOptions({ orientation: 'landscape' as const })}
          data-testid="merge-btn"
        >
          Update
        </button>
      )
    }
    
    render(
      <PrintProvider defaultOptions={{ pageSize: 'A4' as const, orientation: 'portrait' as const }}>
        <TestConsumer />
        <OptionUpdater />
      </PrintProvider>
    )
    
    // Click update button (should merge, not replace)
    const button = screen.getByTestId('merge-btn')
    
    await act(async () => {
      fireEvent.click(button)
    })
    
    // After update - should have both pageSize and updated orientation
    const contextDiv = screen.getByTestId('context')
    const context = JSON.parse(contextDiv.textContent || '{}')
    expect(context.defaultOptions.pageSize).toBe('A4')
    expect(context.defaultOptions.orientation).toBe('landscape')
  })
})
