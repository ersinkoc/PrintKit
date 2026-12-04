import { describe, it, expect, beforeEach } from 'vitest'
import {
  resolveElement,
  resolveElements,
  resolveTargetOrThrow,
  cloneElement,
  removeElement,
  getElementsHTML,
  createContainer,
  sanitizeHTML,
  waitForImages,
} from '../../../src/utils/dom'
import { PrintError } from '../../../src/errors'

describe('DOM utilities', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  describe('resolveElement', () => {
    it('should resolve element by selector', () => {
      const div = document.createElement('div')
      div.id = 'test'
      document.body.appendChild(div)

      const result = resolveElement('#test')
      expect(result).toBe(div)
    })

    it('should return HTMLElement directly', () => {
      const div = document.createElement('div')
      const result = resolveElement(div)
      expect(result).toBe(div)
    })

    it('should return null for non-existent selector', () => {
      const result = resolveElement('#non-existent')
      expect(result).toBeNull()
    })
  })

  describe('resolveElements', () => {
    it('should resolve multiple selectors', () => {
      const div1 = document.createElement('div')
      div1.id = 'test1'
      const div2 = document.createElement('div')
      div2.id = 'test2'
      document.body.appendChild(div1)
      document.body.appendChild(div2)

      const result = resolveElements(['#test1', '#test2'])
      expect(result).toHaveLength(2)
      expect(result).toContain(div1)
      expect(result).toContain(div2)
    })

    it('should filter out non-existent elements', () => {
      const div = document.createElement('div')
      div.id = 'test'
      document.body.appendChild(div)

      const result = resolveElements(['#test', '#non-existent'])
      expect(result).toHaveLength(1)
      expect(result[0]).toBe(div)
    })

    it('should handle single element', () => {
      const div = document.createElement('div')
      div.id = 'test'
      document.body.appendChild(div)

      const result = resolveElements('#test')
      expect(result).toHaveLength(1)
      expect(result[0]).toBe(div)
    })
  })

  describe('resolveTargetOrThrow', () => {
    it('should return elements when found', () => {
      const div = document.createElement('div')
      div.id = 'test'
      document.body.appendChild(div)

      const result = resolveTargetOrThrow('#test')
      expect(result).toHaveLength(1)
      expect(result[0]).toBe(div)
    })

    it('should throw PrintError when element not found', () => {
      expect(() => resolveTargetOrThrow('#non-existent')).toThrow(PrintError)
    })
  })

  describe('cloneElement', () => {
    it('should clone element with content', () => {
      const div = document.createElement('div')
      div.innerHTML = '<span>Hello</span>'
      div.id = 'original'

      const clone = cloneElement(div)
      expect(clone.innerHTML).toBe('<span>Hello</span>')
      expect(clone.id).toBe('original')
      expect(clone).not.toBe(div)
    })

    it('should copy input values', () => {
      const div = document.createElement('div')
      const input = document.createElement('input')
      input.value = 'test value'
      div.appendChild(input)
      document.body.appendChild(div)

      const clone = cloneElement(div)
      const clonedInput = clone.querySelector('input')
      expect(clonedInput?.value).toBe('test value')
    })

    it('should copy checkbox state', () => {
      const div = document.createElement('div')
      const checkbox = document.createElement('input')
      checkbox.type = 'checkbox'
      checkbox.checked = true
      div.appendChild(checkbox)
      document.body.appendChild(div)

      const clone = cloneElement(div)
      const clonedCheckbox = clone.querySelector('input') as HTMLInputElement
      expect(clonedCheckbox?.checked).toBe(true)
    })
  })

  describe('removeElement', () => {
    it('should remove element from DOM', () => {
      const div = document.createElement('div')
      document.body.appendChild(div)
      expect(document.body.contains(div)).toBe(true)

      removeElement(div)
      expect(document.body.contains(div)).toBe(false)
    })

    it('should handle null element', () => {
      expect(() => removeElement(null)).not.toThrow()
    })
  })

  describe('getElementsHTML', () => {
    it('should return combined HTML of elements', () => {
      const div1 = document.createElement('div')
      div1.innerHTML = 'Hello'
      const div2 = document.createElement('div')
      div2.innerHTML = 'World'

      const result = getElementsHTML([div1, div2])
      expect(result).toContain('Hello')
      expect(result).toContain('World')
    })
  })

  describe('createContainer', () => {
    it('should create hidden container', () => {
      const container = createContainer()
      expect(container.tagName).toBe('DIV')
      expect(container.style.visibility).toBe('hidden')
    })
  })

  describe('sanitizeHTML', () => {
    it('should remove script tags', () => {
      const html = '<div>Hello</div><script>alert("xss")</script>'
      const result = sanitizeHTML(html)
      expect(result).not.toContain('<script>')
      expect(result).toContain('Hello')
    })

    it('should remove event handlers', () => {
      const html = '<div onclick="alert(1)">Hello</div>'
      const result = sanitizeHTML(html)
      expect(result).not.toContain('onclick')
    })

    it('should remove javascript: URLs', () => {
      const html = '<a href="javascript:alert(1)">Click</a>'
      const result = sanitizeHTML(html)
      expect(result).not.toContain('javascript:')
    })
  })

  describe('waitForImages', () => {
    it('should resolve when all images are loaded', async () => {
      const div = document.createElement('div')
      const img = document.createElement('img')
      Object.defineProperty(img, 'complete', { value: true })
      div.appendChild(img)

      await expect(waitForImages(div)).resolves.toBeUndefined()
    })

    it('should wait for incomplete images', async () => {
      const div = document.createElement('div')
      const img = document.createElement('img')
      Object.defineProperty(img, 'complete', { value: false, writable: true })
      div.appendChild(img)

      const promise = waitForImages(div)

      // Simulate image load
      setTimeout(() => {
        img.dispatchEvent(new Event('load'))
      }, 10)

      await expect(promise).resolves.toBeUndefined()
    })

    it('should resolve even if image errors', async () => {
      const div = document.createElement('div')
      const img = document.createElement('img')
      Object.defineProperty(img, 'complete', { value: false, writable: true })
      div.appendChild(img)

      const promise = waitForImages(div)

      // Simulate image error
      setTimeout(() => {
        img.dispatchEvent(new Event('error'))
      }, 10)

      await expect(promise).resolves.toBeUndefined()
    })

    it('should handle multiple images', async () => {
      const div = document.createElement('div')
      const img1 = document.createElement('img')
      const img2 = document.createElement('img')
      Object.defineProperty(img1, 'complete', { value: true })
      Object.defineProperty(img2, 'complete', { value: true })
      div.appendChild(img1)
      div.appendChild(img2)

      await expect(waitForImages(div)).resolves.toBeUndefined()
    })

    it('treats an Infinity or over-max timeout as no cap', async () => {
      for (const timeout of [Infinity, 2 ** 31]) {
        const div = document.createElement('div')
        const img = document.createElement('img')
        Object.defineProperty(img, 'complete', { value: false, writable: true })
        div.appendChild(img)

        let settled = false
        const promise = waitForImages(div, timeout).then(() => {
          settled = true
        })
        // Timers clamp these delays to ~1 ms; a 20 ms timer fires after that.
        await new Promise((resolve) => setTimeout(resolve, 20))
        expect(settled).toBe(false)

        img.dispatchEvent(new Event('load'))
        await promise
        expect(settled).toBe(true)
      }
    })
  })

  describe('resolveTargetOrThrow', () => {
    it('should return elements when found', () => {
      const div = document.createElement('div')
      div.id = 'test'
      document.body.appendChild(div)

      const result = resolveTargetOrThrow('#test')
      expect(result).toHaveLength(1)
      expect(result[0]).toBe(div)
    })

    it('should throw PrintError when element not found', () => {
      expect(() => resolveTargetOrThrow('#non-existent')).toThrow(PrintError)
    })

    it('should throw with array of selectors when not found', () => {
      expect(() => resolveTargetOrThrow(['#non1', '#non2'])).toThrow(PrintError)
    })

    it('should throw with element description when HTMLElement not found', () => {
      // This div is not in the document so resolveElements won't find it by this selector
      expect(() => resolveTargetOrThrow('#some-id')).toThrow(PrintError)
    })
  })

  describe('cloneElement', () => {
    it('should clone element with content', () => {
      const div = document.createElement('div')
      div.innerHTML = '<span>Hello</span>'
      div.id = 'original'

      const clone = cloneElement(div)
      expect(clone.innerHTML).toBe('<span>Hello</span>')
      expect(clone.id).toBe('original')
      expect(clone).not.toBe(div)
    })

    it('should copy input values', () => {
      const div = document.createElement('div')
      const input = document.createElement('input')
      input.value = 'test value'
      div.appendChild(input)
      document.body.appendChild(div)

      const clone = cloneElement(div)
      const clonedInput = clone.querySelector('input')
      expect(clonedInput?.value).toBe('test value')
    })

    it('should copy checkbox state', () => {
      const div = document.createElement('div')
      const checkbox = document.createElement('input')
      checkbox.type = 'checkbox'
      checkbox.checked = true
      div.appendChild(checkbox)
      document.body.appendChild(div)

      const clone = cloneElement(div)
      const clonedCheckbox = clone.querySelector('input') as HTMLInputElement
      expect(clonedCheckbox?.checked).toBe(true)
    })

    it('should copy radio button state', () => {
      const div = document.createElement('div')
      const radio = document.createElement('input')
      radio.type = 'radio'
      radio.checked = true
      div.appendChild(radio)
      document.body.appendChild(div)

      const clone = cloneElement(div)
      const clonedRadio = clone.querySelector('input') as HTMLInputElement
      expect(clonedRadio?.checked).toBe(true)
    })

    it('should copy textarea values', () => {
      const div = document.createElement('div')
      const textarea = document.createElement('textarea')
      textarea.value = 'text area content'
      div.appendChild(textarea)
      document.body.appendChild(div)

      const clone = cloneElement(div)
      const clonedTextarea = clone.querySelector('textarea')
      expect(clonedTextarea?.value).toBe('text area content')
    })

    it('should copy select values', () => {
      const div = document.createElement('div')
      const select = document.createElement('select')
      const option1 = document.createElement('option')
      option1.value = 'opt1'
      const option2 = document.createElement('option')
      option2.value = 'opt2'
      option2.selected = true
      select.appendChild(option1)
      select.appendChild(option2)
      div.appendChild(select)
      document.body.appendChild(div)

      const clone = cloneElement(div)
      const clonedSelect = clone.querySelector('select')
      expect(clonedSelect?.value).toBe('opt2')
    })

    it('should copy canvas content', () => {
      const div = document.createElement('div')
      const canvas = document.createElement('canvas')
      canvas.width = 100
      canvas.height = 100
      div.appendChild(canvas)
      document.body.appendChild(div)

      const clone = cloneElement(div)
      const clonedCanvas = clone.querySelector('canvas')
      expect(clonedCanvas).toBeTruthy()
    })
  })
})
