import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  resolveImageSource,
  validateImageSource,
  buildImageHTML,
  buildImagesHTML,
  getImagePrintStyles,
  printImage,
  printImages,
} from '../../../src/print/image'

// Mock the canvas loadImage function
vi.mock('../../../src/utils/canvas', () => ({
  loadImage: vi.fn().mockResolvedValue(document.createElement('img')),
  createCanvas: vi.fn().mockReturnValue(document.createElement('canvas')),
  getContext2D: vi.fn().mockReturnValue({
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    scale: vi.fn(),
    fillStyle: '',
  }),
  canvasToJPEG: vi.fn().mockReturnValue('data:image/jpeg;base64,'),
}))

describe('Image printing', () => {
  describe('resolveImageSource', () => {
    it('should return string source as-is', () => {
      expect(resolveImageSource('/images/test.jpg')).toBe('/images/test.jpg')
      expect(resolveImageSource('https://example.com/image.png')).toBe('https://example.com/image.png')
    })

    it('should extract src from HTMLImageElement', () => {
      const img = document.createElement('img')
      img.src = 'https://example.com/photo.jpg'
      
      expect(resolveImageSource(img)).toBe(img.src)
    })
  })

  describe('validateImageSource', () => {
    it('should not throw for valid string source', () => {
      expect(() => validateImageSource('/images/test.jpg')).not.toThrow()
    })

    it('should not throw for valid HTMLImageElement', () => {
      const img = document.createElement('img')
      img.src = 'https://example.com/photo.jpg'
      
      expect(() => validateImageSource(img)).not.toThrow()
    })

    it('should throw for empty string source', () => {
      expect(() => validateImageSource('')).toThrow('Image source is empty')
    })

    it('should throw for whitespace-only source', () => {
      expect(() => validateImageSource('   ')).toThrow('Image source is empty')
    })

    it('should throw for image element without src', () => {
      const img = document.createElement('img')
      
      expect(() => validateImageSource(img)).toThrow('Image source is empty')
    })
  })

  describe('buildImageHTML', () => {
    it('should build HTML for image with default options', () => {
      const html = buildImageHTML('/test.jpg')
      
      expect(html).toContain('<img')
      expect(html).toContain('src="/test.jpg"')
      expect(html).toContain('object-fit: contain')
    })

    it('should include alt text', () => {
      const html = buildImageHTML('/test.jpg', 'Test Image')
      
      expect(html).toContain('alt="Test Image"')
    })

    it('should apply contain fit style', () => {
      const html = buildImageHTML('/test.jpg', '', { fit: 'contain' })
      
      expect(html).toContain('object-fit: contain')
    })

    it('should apply cover fit style', () => {
      const html = buildImageHTML('/test.jpg', '', { fit: 'cover' })
      
      expect(html).toContain('object-fit: cover')
    })

    it('should apply fill fit style', () => {
      const html = buildImageHTML('/test.jpg', '', { fit: 'fill' })
      
      expect(html).toContain('object-fit: fill')
    })
  })

  describe('buildImagesHTML', () => {
    it('should build HTML for multiple images', () => {
      const sources = ['/img1.jpg', '/img2.jpg', '/img3.jpg']
      const html = buildImagesHTML(sources)
      
      expect(html).toContain('src="/img1.jpg"')
      expect(html).toContain('src="/img2.jpg"')
      expect(html).toContain('src="/img3.jpg"')
    })

    it('should add page breaks between images', () => {
      const sources = ['/img1.jpg', '/img2.jpg']
      const html = buildImagesHTML(sources)
      
      expect(html).toContain('page-break-after: always')
      expect(html).toContain('page-break-after: auto') // Last image
    })

    it('should generate image alt text with index', () => {
      const sources = ['/img1.jpg', '/img2.jpg']
      const html = buildImagesHTML(sources)
      
      expect(html).toContain('alt="Image 1"')
      expect(html).toContain('alt="Image 2"')
    })

    it('should apply fit option to all images', () => {
      const sources = ['/img1.jpg', '/img2.jpg']
      const html = buildImagesHTML(sources, { fit: 'cover' })
      
      expect(html.match(/object-fit: cover/g)?.length).toBe(2)
    })

    it('should handle single image', () => {
      const sources = ['/img1.jpg']
      const html = buildImagesHTML(sources)
      
      expect(html).toContain('src="/img1.jpg"')
      expect(html).toContain('page-break-after: auto')
    })
  })

  describe('getImagePrintStyles', () => {
    it('should return print-specific styles', () => {
      const styles = getImagePrintStyles()
      
      expect(styles).toContain('.print-image-container')
      expect(styles).toContain('page-break-inside: avoid')
      expect(styles).toContain('@media print')
    })

    it('should include break-inside: avoid', () => {
      const styles = getImagePrintStyles()
      
      expect(styles).toContain('break-inside: avoid')
    })
  })

  describe('printImage', () => {
    it('should print a single image', async () => {
      await printImage('/test-image.jpg')
      
      // Should complete without error
    })

    it('should print an HTMLImageElement', async () => {
      const img = document.createElement('img')
      img.src = '/test-image.jpg'
      
      await printImage(img)
    })

    it('should accept print options', async () => {
      await printImage('/test-image.jpg', {
        title: 'Test Image',
        pageSize: 'Letter',
        orientation: 'landscape',
      })
    })

    it('should throw for empty image source', async () => {
      await expect(printImage('')).rejects.toThrow('Image source is empty')
    })

    it('should throw for image without src', async () => {
      const img = document.createElement('img')
      
      await expect(printImage(img)).rejects.toThrow('Image source is empty')
    })

    it('should accept custom styles', async () => {
      await printImage('/test-image.jpg', {
        styles: ['body { background: blue; }'],
      })
    })

    it('should accept single style string', async () => {
      await printImage('/test-image.jpg', {
        styles: 'body { background: blue; }',
      })
    })

    it('should call onBeforePrint callback', async () => {
      const onBeforePrint = vi.fn()
      
      await printImage('/test-image.jpg', { onBeforePrint })
      
      expect(onBeforePrint).toHaveBeenCalled()
    })

    it('should call onAfterPrint callback', async () => {
      const onAfterPrint = vi.fn()
      
      await printImage('/test-image.jpg', { onAfterPrint })
      
      expect(onAfterPrint).toHaveBeenCalled()
    })
  })

  describe('printImages', () => {
    it('should print multiple images', async () => {
      const sources = ['/img1.jpg', '/img2.jpg', '/img3.jpg']
      
      await printImages(sources)
    })

    it('should print array of HTMLImageElements', async () => {
      const img1 = document.createElement('img')
      img1.src = '/img1.jpg'
      const img2 = document.createElement('img')
      img2.src = '/img2.jpg'
      
      await printImages([img1, img2])
    })

    it('should print mixed array of strings and HTMLImageElements', async () => {
      const img = document.createElement('img')
      img.src = '/img1.jpg'
      
      await printImages([img, '/img2.jpg'])
    })

    it('should throw for empty array', async () => {
      await expect(printImages([])).rejects.toThrow('No images provided')
    })

    it('should throw for null/undefined', async () => {
      await expect(printImages(null as unknown as string[])).rejects.toThrow('No images provided')
    })

    it('should throw if any source is invalid', async () => {
      const sources = ['/valid.jpg', '']
      
      await expect(printImages(sources)).rejects.toThrow('Image source is empty')
    })

    it('should accept print options', async () => {
      await printImages(['/img1.jpg', '/img2.jpg'], {
        title: 'Image Gallery',
        pageSize: 'A4',
        orientation: 'portrait',
      })
    })

    it('should accept custom styles as array', async () => {
      await printImages(['/img1.jpg'], {
        styles: ['body { margin: 0; }', '.image { border: none; }'],
      })
    })

    it('should accept single style string', async () => {
      await printImages(['/img1.jpg'], {
        styles: 'body { margin: 0; }',
      })
    })

    it('should call onBeforePrint callback', async () => {
      const onBeforePrint = vi.fn()
      
      await printImages(['/img1.jpg'], { onBeforePrint })
      
      expect(onBeforePrint).toHaveBeenCalled()
    })

    it('should call onAfterPrint callback', async () => {
      const onAfterPrint = vi.fn()
      
      await printImages(['/img1.jpg'], { onAfterPrint })
      
      expect(onAfterPrint).toHaveBeenCalled()
    })
  })
})
