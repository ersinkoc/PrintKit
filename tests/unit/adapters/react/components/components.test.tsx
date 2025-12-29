import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import React from 'react'
import { PrintProvider } from '../../../../../src/adapters/react/provider'

describe('React Components', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.querySelectorAll('.printkit-preview-modal').forEach(el => el.remove())
  })

  describe('PrintProvider', () => {
    it('should render children', () => {
      render(
        <PrintProvider>
          <div data-testid="child">Child content</div>
        </PrintProvider>
      )
      
      expect(screen.getByTestId('child').textContent).toBe('Child content')
    })
  })
})
