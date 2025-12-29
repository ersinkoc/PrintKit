import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import React from 'react'
import { PageBreak } from '../../../../../src/adapters/react/components/PageBreak'

describe('PageBreak component', () => {
  it('should render a div element', () => {
    const { container } = render(<PageBreak />)
    
    const breakDiv = container.firstChild as HTMLElement
    expect(breakDiv).not.toBeNull()
    expect(breakDiv.tagName).toBe('DIV')
  })

  it('should have print-break-before class', () => {
    const { container } = render(<PageBreak />)
    
    const breakDiv = container.firstChild as HTMLElement
    expect(breakDiv.className).toContain('print-break-before')
  })

  it('should have zero height', () => {
    const { container } = render(<PageBreak />)
    
    const breakDiv = container.firstChild as HTMLElement
    expect(breakDiv.style.height).toBe('0px')
  })

  it('should have page-break-before style', () => {
    const { container } = render(<PageBreak />)
    
    const breakDiv = container.firstChild as HTMLElement
    expect(breakDiv.style.pageBreakBefore).toBe('always')
  })

  it('should have break-before style', () => {
    const { container } = render(<PageBreak />)
    
    const breakDiv = container.firstChild as HTMLElement
    expect(breakDiv.style.breakBefore).toBe('page')
  })

  it('should be aria-hidden', () => {
    const { container } = render(<PageBreak />)
    
    const breakDiv = container.firstChild as HTMLElement
    expect(breakDiv.getAttribute('aria-hidden')).toBe('true')
  })

  it('should accept custom className', () => {
    const { container } = render(<PageBreak className="custom-break" />)
    
    const breakDiv = container.firstChild as HTMLElement
    expect(breakDiv.className).toContain('custom-break')
    expect(breakDiv.className).toContain('print-break-before')
  })
})
