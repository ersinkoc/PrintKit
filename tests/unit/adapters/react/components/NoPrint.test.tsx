import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import React from 'react'
import { NoPrint } from '../../../../../src/adapters/react/components/NoPrint'

describe('NoPrint component', () => {
  it('should render children', () => {
    render(
      <NoPrint>
        <p>Screen only content</p>
      </NoPrint>
    )
    
    expect(screen.getByText('Screen only content')).toBeDefined()
  })

  it('should have print-hide class', () => {
    const { container } = render(
      <NoPrint>
        <p>Content</p>
      </NoPrint>
    )
    
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.className).toContain('print-hide')
  })

  it('should apply custom className', () => {
    const { container } = render(
      <NoPrint className="custom">
        <p>Content</p>
      </NoPrint>
    )
    
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.className).toContain('custom')
    expect(wrapper.className).toContain('print-hide')
  })

  it('should render as div by default', () => {
    const { container } = render(
      <NoPrint>
        <p>Content</p>
      </NoPrint>
    )
    
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.tagName).toBe('DIV')
  })

  it('should render as custom element', () => {
    const { container } = render(
      <NoPrint as="nav">
        <p>Content</p>
      </NoPrint>
    )
    
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.tagName).toBe('NAV')
  })

  it('should apply custom style', () => {
    const { container } = render(
      <NoPrint style={{ color: 'blue' }}>
        <p>Content</p>
      </NoPrint>
    )
    
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.style.color).toBe('blue')
  })

  it('should render multiple children', () => {
    render(
      <NoPrint>
        <p>First</p>
        <p>Second</p>
      </NoPrint>
    )
    
    expect(screen.getByText('First')).toBeDefined()
    expect(screen.getByText('Second')).toBeDefined()
  })

  it('should be visible on screen', () => {
    const { container } = render(
      <NoPrint>
        <p>Content</p>
      </NoPrint>
    )
    
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper).not.toBeNull()
    expect(wrapper.textContent).toBe('Content')
  })
})
