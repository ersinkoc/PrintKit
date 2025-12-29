import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import React from 'react'
import { PrintOnly } from '../../../../../src/adapters/react/components/PrintOnly'

describe('PrintOnly component', () => {
  it('should render children', () => {
    render(
      <PrintOnly>
        <p>Print only content</p>
      </PrintOnly>
    )
    
    expect(screen.getByText('Print only content')).toBeDefined()
  })

  it('should have print-only class', () => {
    const { container } = render(
      <PrintOnly>
        <p>Content</p>
      </PrintOnly>
    )
    
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.className).toContain('print-only')
  })

  it('should apply custom className', () => {
    const { container } = render(
      <PrintOnly className="custom">
        <p>Content</p>
      </PrintOnly>
    )
    
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.className).toContain('custom')
    expect(wrapper.className).toContain('print-only')
  })

  it('should be hidden on screen by default', () => {
    const { container } = render(
      <PrintOnly>
        <p>Content</p>
      </PrintOnly>
    )
    
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.style.display).toBe('none')
  })

  it('should render as div by default', () => {
    const { container } = render(
      <PrintOnly>
        <p>Content</p>
      </PrintOnly>
    )
    
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.tagName).toBe('DIV')
  })

  it('should render as custom element', () => {
    const { container } = render(
      <PrintOnly as="section">
        <p>Content</p>
      </PrintOnly>
    )
    
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.tagName).toBe('SECTION')
  })

  it('should apply custom style', () => {
    const { container } = render(
      <PrintOnly style={{ color: 'red' }}>
        <p>Content</p>
      </PrintOnly>
    )
    
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.style.color).toBe('red')
  })

  it('should render multiple children', () => {
    render(
      <PrintOnly>
        <p>First</p>
        <p>Second</p>
      </PrintOnly>
    )
    
    expect(screen.getByText('First')).toBeDefined()
    expect(screen.getByText('Second')).toBeDefined()
  })
})
