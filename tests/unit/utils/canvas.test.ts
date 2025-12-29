import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  createCanvas,
  getContext2D,
  renderElementToCanvas,
  canvasToJPEG,
  canvasToPNG,
  canvasToBlob,
  loadImage,
  drawImageToCanvas,
} from '../../../src/utils/canvas'

describe('Canvas utilities', () => {
  beforeEach(() => {
    // URL mocks are set up in setup.ts
  })

  afterEach(() => {
    // Cleanup handled by setup.ts
  })

  describe('createCanvas', () => {
    it('should create canvas with specified dimensions', () => {
      const canvas = createCanvas(800, 600)
      
      expect(canvas).toBeInstanceOf(HTMLCanvasElement)
      expect(canvas.width).toBe(800)
      expect(canvas.height).toBe(600)
    })

    it('should create canvas with zero dimensions', () => {
      const canvas = createCanvas(0, 0)
      
      expect(canvas.width).toBe(0)
      expect(canvas.height).toBe(0)
    })
  })

  describe('getContext2D', () => {
    it('should return 2D rendering context', () => {
      const canvas = createCanvas(100, 100)
      const ctx = getContext2D(canvas)
      
      expect(ctx).toBeDefined()
    })

    it('should throw if context is not available', () => {
      const canvas = createCanvas(100, 100)
      vi.spyOn(canvas, 'getContext').mockReturnValue(null)
      
      expect(() => getContext2D(canvas)).toThrow('Cannot get canvas 2D context')
    })
  })

  describe('canvasToJPEG', () => {
    it('should convert canvas to JPEG data URL', () => {
      const canvas = createCanvas(100, 100)
      const dataUrl = canvasToJPEG(canvas)
      
      expect(dataUrl).toContain('data:image')
    })

    it('should accept quality parameter', () => {
      const canvas = createCanvas(100, 100)
      const dataUrl = canvasToJPEG(canvas, 0.5)
      
      expect(dataUrl).toContain('data:image')
    })
  })

  describe('canvasToPNG', () => {
    it('should convert canvas to PNG data URL', () => {
      const canvas = createCanvas(100, 100)
      const dataUrl = canvasToPNG(canvas)
      
      expect(dataUrl).toContain('data:image')
    })
  })

  describe('canvasToBlob', () => {
    it('should convert canvas to Blob', async () => {
      const canvas = createCanvas(100, 100)
      const blob = await canvasToBlob(canvas)
      
      expect(blob).toBeInstanceOf(Blob)
    })

    it('should accept type and quality', async () => {
      const canvas = createCanvas(100, 100)
      const blob = await canvasToBlob(canvas, 'image/png', 0.8)
      
      expect(blob).toBeInstanceOf(Blob)
    })

    it('should reject if toBlob returns null', async () => {
      const canvas = createCanvas(100, 100)
      vi.spyOn(canvas, 'toBlob').mockImplementation((callback) => {
        callback(null)
      })
      
      await expect(canvasToBlob(canvas)).rejects.toThrow('Failed to convert canvas to blob')
    })
  })

  describe('loadImage', () => {
    it('should load image from URL', async () => {
      vi.spyOn(window, 'Image').mockImplementation(() => {
        const img = {
          src: '',
          onload: null as (() => void) | null,
          onerror: null as (() => void) | null,
          crossOrigin: '',
        }
        setTimeout(() => {
          if (img.onload) img.onload()
        }, 0)
        return img as unknown as HTMLImageElement
      })
      
      const img = await loadImage('/test.jpg')
      
      expect(img).toBeDefined()
    })

    it('should reject on image load error', async () => {
      vi.spyOn(window, 'Image').mockImplementation(() => {
        const img = {
          src: '',
          onload: null as (() => void) | null,
          onerror: null as (() => void) | null,
          crossOrigin: '',
        }
        setTimeout(() => {
          if (img.onerror) img.onerror()
        }, 0)
        return img as unknown as HTMLImageElement
      })
      
      await expect(loadImage('/invalid.jpg')).rejects.toThrow('Failed to load image')
    })

    it('should set crossOrigin attribute', async () => {
      let setCrossOrigin = ''
      vi.spyOn(window, 'Image').mockImplementation(() => {
        const img = {
          src: '',
          onload: null as (() => void) | null,
          onerror: null as (() => void) | null,
          set crossOrigin(value: string) {
            setCrossOrigin = value
          },
          get crossOrigin() {
            return setCrossOrigin
          },
        }
        setTimeout(() => {
          if (img.onload) img.onload()
        }, 0)
        return img as unknown as HTMLImageElement
      })
      
      await loadImage('/test.jpg')
      
      expect(setCrossOrigin).toBe('anonymous')
    })
  })

  describe('drawImageToCanvas', () => {
    let canvas: HTMLCanvasElement
    let mockImg: HTMLImageElement

    beforeEach(() => {
      canvas = createCanvas(400, 300)
      mockImg = {
        width: 200,
        height: 150,
      } as HTMLImageElement
    })

    it('should draw image with default options', () => {
      expect(() => drawImageToCanvas(canvas, mockImg)).not.toThrow()
    })

    it('should draw image with custom position', () => {
      expect(() => drawImageToCanvas(canvas, mockImg, { x: 50, y: 50 })).not.toThrow()
    })

    it('should draw image with custom size', () => {
      expect(() => drawImageToCanvas(canvas, mockImg, { 
        width: 100, 
        height: 100 
      })).not.toThrow()
    })

    it('should draw image with contain fit', () => {
      expect(() => drawImageToCanvas(canvas, mockImg, { 
        objectFit: 'contain' 
      })).not.toThrow()
    })

    it('should draw image with cover fit', () => {
      expect(() => drawImageToCanvas(canvas, mockImg, { 
        objectFit: 'cover' 
      })).not.toThrow()
    })

    it('should draw image with fill fit', () => {
      expect(() => drawImageToCanvas(canvas, mockImg, { 
        objectFit: 'fill' 
      })).not.toThrow()
    })
  })

  describe('renderElementToCanvas', () => {
    let element: HTMLDivElement

    beforeEach(() => {
      element = document.createElement('div')
      element.innerHTML = '<p>Test content</p>'
      element.style.width = '200px'
      element.style.height = '100px'
      document.body.appendChild(element)

      // Mock Image for SVG loading
      vi.spyOn(window, 'Image').mockImplementation(() => {
        const img = {
          src: '',
          onload: null as (() => void) | null,
          onerror: null as (() => void) | null,
        }
        setTimeout(() => {
          if (img.onload) img.onload()
        }, 0)
        return img as unknown as HTMLImageElement
      })
    })

    afterEach(() => {
      element.remove()
    })

    it('should render element to canvas', async () => {
      const canvas = await renderElementToCanvas(element)
      
      expect(canvas).toBeInstanceOf(HTMLCanvasElement)
    })

    it('should use custom scale', async () => {
      const canvas = await renderElementToCanvas(element, { scale: 3 })
      
      expect(canvas).toBeInstanceOf(HTMLCanvasElement)
    })

    it('should use custom background color', async () => {
      const canvas = await renderElementToCanvas(element, { 
        backgroundColor: '#f0f0f0' 
      })
      
      expect(canvas).toBeInstanceOf(HTMLCanvasElement)
    })

    it('should reject on SVG load error', async () => {
      vi.spyOn(window, 'Image').mockImplementation(() => {
        const img = {
          src: '',
          onload: null as (() => void) | null,
          onerror: null as (() => void) | null,
        }
        setTimeout(() => {
          if (img.onerror) img.onerror()
        }, 0)
        return img as unknown as HTMLImageElement
      })
      
      await expect(renderElementToCanvas(element)).rejects.toThrow('Failed to render element to canvas')
    })
  })
})
