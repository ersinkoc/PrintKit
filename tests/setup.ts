import { vi, afterEach } from 'vitest'
import type * as SnapshotModule from '../src/utils/snapshot'

// jsdom cannot rasterize HTML (SVG images never load), so PDF page rendering
// returns one blank page canvas everywhere except in snapshot.test.ts, which
// tests the real module with a stubbed Image.
vi.mock('../src/utils/snapshot', async (importOriginal) => {
  const actual = await importOriginal<typeof SnapshotModule>()
  const blankPages = vi.fn(async () => {
    const canvas = document.createElement('canvas')
    canvas.width = 10
    canvas.height = 10
    canvas.toDataURL = () => `data:image/jpeg;base64,${btoa('\xff\xd8test\xff\xd9')}`
    return [canvas]
  })
  return { ...actual, renderElementPages: blankPages, renderDocumentPages: blankPages }
})

// Everything below needs a DOM; tests that opt into the node environment
// (e.g. the SSR import test) skip it.
if (typeof window !== 'undefined') {
  // Mock window.print
  Object.defineProperty(window, 'print', {
    value: vi.fn(),
    writable: true,
  })

  // Mock URL.createObjectURL and URL.revokeObjectURL
  if (typeof URL.createObjectURL === 'undefined') {
    Object.defineProperty(URL, 'createObjectURL', {
      value: vi.fn().mockReturnValue('blob:mock-url'),
      writable: true,
    })
  }

  if (typeof URL.revokeObjectURL === 'undefined') {
    Object.defineProperty(URL, 'revokeObjectURL', {
      value: vi.fn(),
      writable: true,
    })
  }

  // Mock iframe print and load behavior
  const originalCreateElement = document.createElement.bind(document)
  // A plain wrapper, not a spy: since vitest 3, vi.spyOn on an existing spy
  // returns that same spy, so tests that spy on createElement themselves would
  // replace (and on restore, remove) this iframe mock instead of layering on it.
  document.createElement = ((tagName: string) => {
    const element = originalCreateElement(tagName)
  
    if (tagName.toLowerCase() === 'iframe') {
      const mockDoc = {
        open: vi.fn(),
        write: vi.fn(),
        close: vi.fn(),
        body: { textContent: '' },
      }
    
      // Mock contentWindow
      Object.defineProperty(element, 'contentWindow', {
        value: {
          print: vi.fn(),
          focus: vi.fn(),
          document: mockDoc,
          addEventListener: vi.fn((event: string, handler: () => void) => {
            // Immediately call afterprint handler
            if (event === 'afterprint') {
              setTimeout(handler, 10)
            }
          }),
          removeEventListener: vi.fn(),
        },
        writable: true,
      })
    
      // Mock contentDocument
      Object.defineProperty(element, 'contentDocument', {
        value: mockDoc,
        writable: true,
      })
    
      // Trigger onload immediately after appending to DOM
        setTimeout(() => {
        if (element.onload) {
          element.onload(new Event('load'))
        }
      }, 5)
    }
  
    return element
  })

  // Mock matchMedia
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })

  // Mock canvas context
  HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
    fillRect: vi.fn(),
    clearRect: vi.fn(),
    getImageData: vi.fn().mockReturnValue({ data: [] }),
    putImageData: vi.fn(),
    createImageData: vi.fn(),
    setTransform: vi.fn(),
    drawImage: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    translate: vi.fn(),
    transform: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    fillText: vi.fn(),
    measureText: vi.fn().mockReturnValue({ width: 0 }),
  })

  HTMLCanvasElement.prototype.toDataURL = vi.fn().mockReturnValue('data:image/png;base64,')
  HTMLCanvasElement.prototype.toBlob = vi.fn().mockImplementation((callback) => {
    callback(new Blob([''], { type: 'image/png' }))
  })

  // Clean up after each test
  afterEach(() => {
    vi.clearAllMocks()
    document.body.innerHTML = ''
    document.head.innerHTML = ''
  })
}
