import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, fireEvent, act } from '@testing-library/react'
import { PrintPreview } from '../../../../../src/adapters/react/components/PrintPreview'

describe('PrintPreview component', () => {
  afterEach(() => {
    // Clean up any modals
    document.querySelectorAll('.printkit-preview-modal').forEach(el => el.remove())
  })

  it('should not render anything without trigger prop', () => {
    const container = document.createElement('div')
    container.innerHTML = '<p>Content</p>'
    document.body.appendChild(container)
    
    const ref = { current: container }
    
    const { container: renderContainer } = render(
      <PrintPreview targetRef={ref} isOpen={false} onClose={() => {}} />
    )
    
    // Component returns null when no trigger
    expect(renderContainer.innerHTML).toBe('')
    container.remove()
  })

  it('should render trigger when provided', () => {
    const container = document.createElement('div')
    container.innerHTML = '<p>Content</p>'
    document.body.appendChild(container)
    
    const ref = { current: container }
    
    const { getByText } = render(
      <PrintPreview 
        targetRef={ref} 
        isOpen={false} 
        onClose={() => {}} 
        trigger={<button>Preview</button>}
      />
    )
    
    expect(getByText('Preview')).toBeDefined()
    container.remove()
  })

  it('should open modal when trigger is clicked', async () => {
    const container = document.createElement('div')
    container.innerHTML = '<p>Content</p>'
    document.body.appendChild(container)
    
    const ref = { current: container }
    
    const { getByText } = render(
      <PrintPreview 
        targetRef={ref} 
        trigger={<button>Preview</button>}
      />
    )
    
    await act(async () => {
      fireEvent.click(getByText('Preview'))
      await new Promise(resolve => setTimeout(resolve, 100))
    })
    
    expect(document.querySelector('.printkit-preview-modal')).not.toBeNull()
    container.remove()
  })

  it('should handle null ref gracefully', () => {
    const ref = { current: null }
    
    const { container: renderContainer } = render(
      <PrintPreview targetRef={ref} isOpen={true} onClose={() => {}} />
    )
    
    // Should not throw, even with null ref - returns null
    expect(renderContainer.innerHTML).toBe('')
  })

  it('should accept pageSize option', () => {
    const container = document.createElement('div')
    container.innerHTML = '<p>Content</p>'
    document.body.appendChild(container)
    
    const ref = { current: container }
    
    // Just ensure it accepts the prop without error
    const { container: renderContainer } = render(
      <PrintPreview
        targetRef={ref}
        isOpen={false}
        onClose={() => {}}
        pageSize="Letter"
      />
    )
    
    expect(renderContainer).toBeDefined()
    container.remove()
  })

  it('should accept onPrint and onDownload callbacks', () => {
    const onPrint = vi.fn()
    const onDownload = vi.fn()
    const container = document.createElement('div')
    container.innerHTML = '<p>Content</p>'
    document.body.appendChild(container)
    
    const ref = { current: container }
    
    const { container: renderContainer } = render(
      <PrintPreview
        targetRef={ref}
        isOpen={false}
        onClose={() => {}}
        onPrint={onPrint}
        onDownload={onDownload}
      />
    )
    
    expect(renderContainer).toBeDefined()
    container.remove()
  })

  it('should handle controlled mode opening', async () => {
    const container = document.createElement('div')
    container.innerHTML = '<p>Content</p>'
    document.body.appendChild(container)
    
    const ref = { current: container }
    const onClose = vi.fn()
    
    const { rerender } = render(
      <PrintPreview 
        targetRef={ref} 
        isOpen={false} 
        onClose={onClose}
        trigger={<button>Preview</button>}
      />
    )
    
    // Open via controlled prop
    rerender(
      <PrintPreview 
        targetRef={ref} 
        isOpen={true} 
        onClose={onClose}
        trigger={<button>Preview</button>}
      />
    )
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100))
    })
    
    // Modal should be open
    expect(document.querySelector('.printkit-preview-modal')).not.toBeNull()
    
    container.remove()
  })

  it('should handle controlled mode closing', async () => {
    const container = document.createElement('div')
    container.innerHTML = '<p>Content</p>'
    document.body.appendChild(container)
    
    const ref = { current: container }
    const onClose = vi.fn()
    
    const { rerender } = render(
      <PrintPreview 
        targetRef={ref} 
        isOpen={true} 
        onClose={onClose}
        trigger={<button>Preview</button>}
      />
    )
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100))
    })
    
    // Close via controlled prop
    rerender(
      <PrintPreview 
        targetRef={ref} 
        isOpen={false} 
        onClose={onClose}
        trigger={<button>Preview</button>}
      />
    )
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100))
    })
    
    container.remove()
  })

  it('should resolve string target to element', async () => {
    const container = document.createElement('div')
    container.id = 'string-target'
    container.innerHTML = '<p>Content</p>'
    document.body.appendChild(container)
    
    const { getByText } = render(
      <PrintPreview 
        target="#string-target"
        trigger={<button>Preview</button>}
      />
    )
    
    await act(async () => {
      fireEvent.click(getByText('Preview'))
      await new Promise(resolve => setTimeout(resolve, 100))
    })
    
    // Should resolve the string target
    expect(document.querySelector('.printkit-preview-modal')).not.toBeNull()
    
    container.remove()
  })

  it('should handle string target that does not exist', async () => {
    const { getByText } = render(
      <PrintPreview 
        target="#non-existent-target"
        trigger={<button>Preview</button>}
      />
    )
    
    // Should not throw
    await act(async () => {
      fireEvent.click(getByText('Preview'))
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    
    expect(getByText('Preview')).toBeDefined()
  })

  it('previews an HTMLElement passed as target', async () => {
    const element = document.createElement('div')
    element.innerHTML = '<p>Element target</p>'
    document.body.appendChild(element)

    const { getByText } = render(<PrintPreview target={element} trigger={<button>Preview</button>} />)
    await act(async () => {
      fireEvent.click(getByText('Preview'))
      await new Promise((resolve) => setTimeout(resolve, 50))
    })

    expect(document.querySelector('.printkit-preview-modal')).not.toBeNull()
    expect(document.querySelector('.printkit-page')?.textContent).toContain('Element target')
    element.remove()
  })

  it('opens a controlled preview of an HTMLElement target on first render', async () => {
    const element = document.createElement('div')
    element.innerHTML = '<p>Controlled</p>'
    document.body.appendChild(element)

    await act(async () => {
      render(<PrintPreview target={element} isOpen={true} />)
      await new Promise((resolve) => setTimeout(resolve, 50))
    })

    expect(document.querySelector('.printkit-page')?.textContent).toContain('Controlled')
    element.remove()
  })
})
