# PrintKit - Implementation Guide

## Architecture Overview

PrintKit follows a modular architecture with clear separation of concerns. The package is divided into core functionality, print methods, layout utilities, styling, and React integration.

```
┌─────────────────────────────────────────────────────────────────┐
│                         @oxog/printkit                          │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │   Printer   │  │ PrintPreview│  │ PDFExporter │             │
│  │   (Core)    │  │   (Core)    │  │   (Core)    │             │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘             │
│         │                │                │                     │
│  ┌──────┴────────────────┴────────────────┴──────┐             │
│  │                 Print Methods                  │             │
│  │  (element, html, url, image, json, table)     │             │
│  └──────────────────────┬────────────────────────┘             │
│                         │                                       │
│  ┌──────────────────────┴────────────────────────┐             │
│  │                    Layout                      │             │
│  │  (page-size, margins, header-footer, breaks)  │             │
│  └──────────────────────┬────────────────────────┘             │
│                         │                                       │
│  ┌──────────────────────┴────────────────────────┐             │
│  │                    Styles                      │             │
│  │       (inject, copy, default styles)          │             │
│  └──────────────────────┬────────────────────────┘             │
│                         │                                       │
│  ┌──────────────────────┴────────────────────────┐             │
│  │                   Utilities                    │             │
│  │      (dom, iframe, canvas, detection)         │             │
│  └───────────────────────────────────────────────┘             │
├─────────────────────────────────────────────────────────────────┤
│                    @oxog/printkit/react                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │  Provider   │  │    Hooks    │  │ Components  │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
└─────────────────────────────────────────────────────────────────┘
```

---

## Design Decisions

### 1. Factory Pattern for Core Classes

Instead of exposing classes directly, we use factory functions:

```typescript
// Good: Factory pattern
const printer = createPrinter(options)

// Bad: Direct class instantiation
const printer = new Printer(options)
```

**Rationale:**
- Allows internal implementation changes without breaking API
- Enables better tree-shaking
- Provides cleaner API for users
- Allows for singleton patterns if needed in future

### 2. Iframe-based Printing

All printing operations use an invisible iframe:

```typescript
// Create invisible iframe
const iframe = document.createElement('iframe')
iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;'
document.body.appendChild(iframe)

// Write content to iframe
iframe.contentDocument.write(content)

// Print from iframe
iframe.contentWindow.print()

// Cleanup
document.body.removeChild(iframe)
```

**Rationale:**
- Isolated print context (doesn't affect main page)
- Can inject custom styles without polluting main document
- Reliable cross-browser support
- Easy cleanup after printing

### 3. Canvas-based PDF Export

PDF export uses HTML5 Canvas API:

```typescript
// Render element to canvas
const canvas = document.createElement('canvas')
const ctx = canvas.getContext('2d')

// Use html2canvas approach (implemented from scratch)
await renderToCanvas(element, canvas, options)

// Convert to PDF format
const imageData = canvas.toDataURL('image/jpeg', quality)
const pdf = createPDFDocument(imageData, options)
```

**Rationale:**
- No external dependencies required
- Works with any HTML content
- Supports custom styling
- Good quality with scale option

### 4. Event-based Queue System

Print queue uses an event emitter pattern:

```typescript
const queue = createPrintQueue()

queue.on('jobStart', (job) => { /* ... */ })
queue.on('jobComplete', (job) => { /* ... */ })
queue.on('jobError', (job, error) => { /* ... */ })
```

**Rationale:**
- Decoupled event handling
- Easy to extend
- Familiar pattern for developers
- Supports async operations

### 5. React Integration as Separate Entry Point

React components are in a separate entry point:

```typescript
// Core package
import { createPrinter } from '@oxog/printkit'

// React integration
import { usePrint, PrintButton } from '@oxog/printkit/react'
```

**Rationale:**
- React is optional
- Better tree-shaking for non-React users
- Clear separation of concerns
- Smaller bundle for core functionality

---

## Implementation Details

### Core Module: Printer

The Printer class is the main entry point for all print operations.

```typescript
class PrinterImpl implements Printer {
  private defaultOptions: PrintOptions
  private iframe: HTMLIFrameElement | null = null
  
  constructor(options?: PrintOptions) {
    this.defaultOptions = { ...DEFAULT_OPTIONS, ...options }
  }
  
  async print(target: PrintTarget, options?: PrintOptions): Promise<void> {
    const mergedOptions = this.mergeOptions(options)
    const elements = this.resolveTarget(target)
    const content = this.buildContent(elements, mergedOptions)
    
    await this.executePrint(content, mergedOptions)
  }
  
  // ... other methods
}
```

**Key Implementation Points:**
1. Merge user options with defaults
2. Resolve target (selector string to element)
3. Build HTML content with styles
4. Create iframe and execute print
5. Handle callbacks (onBeforePrint, onAfterPrint)
6. Cleanup iframe after print

### Core Module: PrintPreview

PrintPreview creates a modal overlay with zoom and navigation.

```typescript
class PrintPreviewImpl implements PrintPreview {
  private modal: HTMLElement | null = null
  private currentPage: number = 1
  private totalPages: number = 1
  private zoomLevel: number = 100
  
  open(): void {
    this.createModal()
    this.renderContent()
    this.attachEventListeners()
    this.calculatePages()
  }
  
  // ... other methods
}
```

**Key Implementation Points:**
1. Create modal overlay with backdrop
2. Render content in scrollable container
3. Add toolbar with zoom/navigation controls
4. Calculate page count based on content height
5. Handle keyboard shortcuts (Esc to close)
6. Support touch gestures for mobile

### Core Module: PDFExporter

PDFExporter converts HTML to PDF using canvas.

```typescript
class PDFExporterImpl implements PDFExporter {
  async toBlob(target: PrintTarget, options?: PDFOptions): Promise<Blob> {
    const element = this.resolveTarget(target)
    const canvas = await this.renderToCanvas(element, options)
    const pdf = this.createPDF(canvas, options)
    
    return new Blob([pdf], { type: 'application/pdf' })
  }
  
  private async renderToCanvas(
    element: HTMLElement,
    options?: PDFOptions
  ): Promise<HTMLCanvasElement> {
    // Clone element
    // Apply styles
    // Render to canvas using 2D context
    // Return canvas
  }
  
  private createPDF(canvas: HTMLCanvasElement, options?: PDFOptions): Uint8Array {
    // Generate PDF structure
    // Include metadata
    // Compress image data
    // Return PDF bytes
  }
}
```

**Key Implementation Points:**
1. Clone and prepare element for rendering
2. Use OffscreenCanvas for better performance
3. Implement minimal PDF spec (header, objects, xref, trailer)
4. Support JPEG compression for smaller files
5. Add metadata support

### Print Methods

Each print method follows a similar pattern:

```typescript
// Generic print method structure
async printX(input: InputType, options?: PrintOptions): Promise<void> {
  // 1. Validate input
  this.validateInput(input)
  
  // 2. Transform input to HTML
  const html = this.transformToHTML(input)
  
  // 3. Apply layout (margins, page size)
  const styledHTML = this.applyLayout(html, options)
  
  // 4. Execute print
  await this.executePrint(styledHTML, options)
}
```

**printHTML:**
- Directly use provided HTML
- Validate it's not empty
- Apply styles and layout

**printURL:**
- Fetch URL content via fetch()
- Handle CORS issues
- Fallback to iframe if fetch fails

**printImage:**
- Create img element
- Wait for load
- Center on page
- Handle orientation

**printJSON:**
- Stringify with formatting
- Apply syntax highlighting
- Wrap in pre element

**printTable:**
- Generate table HTML
- Apply table styles
- Support striped/bordered

### Layout Module

#### Page Size

```typescript
const PAGE_SIZES: Record<string, { width: string; height: string }> = {
  A3: { width: '297mm', height: '420mm' },
  A4: { width: '210mm', height: '297mm' },
  A5: { width: '148mm', height: '210mm' },
  Letter: { width: '8.5in', height: '11in' },
  Legal: { width: '8.5in', height: '14in' },
  Tabloid: { width: '11in', height: '17in' },
}

function getPageDimensions(
  size: PageSize,
  orientation: Orientation
): { width: string; height: string } {
  let dimensions: { width: string; height: string }
  
  if (typeof size === 'object') {
    dimensions = {
      width: normalizeUnit(size.width),
      height: normalizeUnit(size.height),
    }
  } else {
    dimensions = PAGE_SIZES[size]
  }
  
  if (orientation === 'landscape') {
    return { width: dimensions.height, height: dimensions.width }
  }
  
  return dimensions
}
```

#### Margins

```typescript
function normalizeMargins(margin?: number | MarginOptions): MarginOptions {
  if (margin === undefined) {
    return { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' }
  }
  
  if (typeof margin === 'number') {
    const value = `${margin}mm`
    return { top: value, right: value, bottom: value, left: value }
  }
  
  return {
    top: normalizeUnit(margin.top ?? 10),
    right: normalizeUnit(margin.right ?? 10),
    bottom: normalizeUnit(margin.bottom ?? 10),
    left: normalizeUnit(margin.left ?? 10),
  }
}
```

#### Header/Footer

```typescript
function renderHeaderFooter(
  template: string | HeaderFooterFn | undefined,
  pageInfo: PageInfo
): string {
  if (!template) return ''
  
  if (typeof template === 'function') {
    return template(pageInfo)
  }
  
  // Replace placeholders
  return template
    .replace(/\{page\}/g, String(pageInfo.pageNumber))
    .replace(/\{pages\}/g, String(pageInfo.totalPages))
    .replace(/\{title\}/g, pageInfo.title)
    .replace(/\{date\}/g, pageInfo.date.toLocaleDateString())
    .replace(/\{time\}/g, pageInfo.date.toLocaleTimeString())
}
```

### Styles Module

#### Style Injection

```typescript
function injectPrintStyles(styles: string): string {
  const id = `printkit-styles-${Date.now()}`
  const style = document.createElement('style')
  style.id = id
  style.textContent = styles
  document.head.appendChild(style)
  return id
}

function removePrintStyles(styleId: string): void {
  const style = document.getElementById(styleId)
  if (style) {
    style.remove()
  }
}
```

#### Copy Styles

```typescript
function copyPageStyles(): string[] {
  const styles: string[] = []
  
  // Copy linked stylesheets
  document.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
    const href = (link as HTMLLinkElement).href
    if (href) {
      styles.push(`<link rel="stylesheet" href="${href}">`)
    }
  })
  
  // Copy inline styles
  document.querySelectorAll('style').forEach((style) => {
    styles.push(`<style>${style.textContent}</style>`)
  })
  
  return styles
}
```

### Utilities Module

#### DOM Utilities

```typescript
function resolveElement(target: string | HTMLElement): HTMLElement | null {
  if (typeof target === 'string') {
    return document.querySelector(target)
  }
  return target
}

function cloneElement(element: HTMLElement): HTMLElement {
  const clone = element.cloneNode(true) as HTMLElement
  // Copy canvas content if present
  // Copy form values if present
  return clone
}
```

#### Iframe Utilities

```typescript
function createPrintIframe(): HTMLIFrameElement {
  const iframe = document.createElement('iframe')
  iframe.style.cssText = `
    position: fixed;
    right: 0;
    bottom: 0;
    width: 0;
    height: 0;
    border: 0;
    visibility: hidden;
  `
  return iframe
}

async function waitForIframeLoad(iframe: HTMLIFrameElement): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new PrintError('IFRAME_LOAD_FAILED', 'Iframe load timeout'))
    }, 30000)
    
    iframe.onload = () => {
      clearTimeout(timeout)
      resolve()
    }
  })
}
```

#### Feature Detection

```typescript
function isPrintSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.print === 'function'
}

function isPDFSupported(): boolean {
  return (
    typeof document !== 'undefined' &&
    typeof document.createElement === 'function' &&
    typeof HTMLCanvasElement !== 'undefined'
  )
}
```

---

## React Integration

### Context

```typescript
interface PrintContextValue {
  defaultOptions: PrintOptions
  setDefaultOptions: (options: PrintOptions) => void
}

const PrintContext = createContext<PrintContextValue | null>(null)

function usePrintContext(): PrintContextValue {
  const context = useContext(PrintContext)
  if (!context) {
    throw new Error('usePrintContext must be used within PrintProvider')
  }
  return context
}
```

### Provider

```typescript
function PrintProvider({ children, defaultOptions }: PrintProviderProps) {
  const [options, setOptions] = useState<PrintOptions>(defaultOptions ?? {})
  
  const value = useMemo(
    () => ({
      defaultOptions: options,
      setDefaultOptions: setOptions,
    }),
    [options]
  )
  
  return (
    <PrintContext.Provider value={value}>
      {children}
    </PrintContext.Provider>
  )
}
```

### usePrint Hook

```typescript
function usePrint() {
  const [isPrinting, setIsPrinting] = useState(false)
  const [error, setError] = useState<PrintError | null>(null)
  const printerRef = useRef<Printer | null>(null)
  const context = usePrintContext()
  
  useEffect(() => {
    printerRef.current = createPrinter(context.defaultOptions)
    return () => printerRef.current?.destroy()
  }, [context.defaultOptions])
  
  const print = useCallback(async (
    target: PrintTarget,
    options?: PrintOptions
  ) => {
    if (!printerRef.current) return
    
    setIsPrinting(true)
    setError(null)
    
    try {
      await printerRef.current.print(target, options)
    } catch (e) {
      setError(e as PrintError)
    } finally {
      setIsPrinting(false)
    }
  }, [])
  
  return { print, isPrinting, error }
}
```

### Components

Components wrap the core functionality with React-friendly APIs:

```typescript
function PrintButton({
  target,
  targetRef,
  options,
  children,
  render,
  ...buttonProps
}: PrintButtonProps) {
  const { print, isPrinting, error } = usePrint()
  
  const handleClick = async () => {
    const printTarget = targetRef?.current ?? target
    if (printTarget) {
      await print(printTarget, options)
    }
  }
  
  if (render) {
    return render({ print: handleClick, isPrinting, error })
  }
  
  return (
    <button onClick={handleClick} disabled={isPrinting} {...buttonProps}>
      {children}
    </button>
  )
}
```

---

## Error Handling

All errors extend PrintError:

```typescript
class PrintError extends Error {
  code: PrintErrorCode
  target?: PrintTarget
  
  constructor(code: PrintErrorCode, message: string, target?: PrintTarget) {
    super(message)
    this.name = 'PrintError'
    this.code = code
    this.target = target
  }
}

// Error factory functions
function createPrintError(code: PrintErrorCode, details?: string): PrintError {
  const messages: Record<PrintErrorCode, string> = {
    PRINT_NOT_SUPPORTED: 'Printing is not supported in this environment',
    ELEMENT_NOT_FOUND: `Element not found${details ? `: ${details}` : ''}`,
    IFRAME_LOAD_FAILED: 'Failed to load print iframe',
    PDF_EXPORT_FAILED: 'Failed to export PDF',
    STYLE_LOAD_FAILED: 'Failed to load stylesheet',
    CANCELLED: 'Print operation was cancelled',
    UNKNOWN: 'An unknown error occurred',
  }
  
  return new PrintError(code, messages[code])
}
```

---

## Testing Strategy

### Unit Tests

Each module has corresponding unit tests:

```typescript
// tests/unit/core/printer.test.ts
describe('Printer', () => {
  describe('print', () => {
    it('should print element by reference', async () => { /* ... */ })
    it('should print element by selector', async () => { /* ... */ })
    it('should throw if element not found', async () => { /* ... */ })
    it('should call onBeforePrint before printing', async () => { /* ... */ })
    it('should call onAfterPrint after printing', async () => { /* ... */ })
  })
  
  describe('printHTML', () => { /* ... */ })
  describe('printURL', () => { /* ... */ })
  // ... etc
})
```

### Integration Tests

```typescript
// tests/integration/printer.test.ts
describe('Printer Integration', () => {
  it('should print full document with headers and footers', async () => {
    // Setup
    const printer = createPrinter({
      header: 'Header',
      footer: 'Page {page}',
    })
    
    // Execute
    await printer.print('#content', { title: 'Test' })
    
    // Verify iframe content includes header/footer
    // ...
  })
})
```

### Mocking

```typescript
// Mock window.print
const mockPrint = vi.fn()
vi.spyOn(window, 'print').mockImplementation(mockPrint)

// Mock iframe
const mockIframe = {
  contentWindow: { print: vi.fn() },
  contentDocument: { write: vi.fn(), close: vi.fn() },
}
vi.spyOn(document, 'createElement').mockReturnValue(mockIframe)
```

---

## Bundle Optimization

### Tree Shaking

All exports are properly marked for tree shaking:

```typescript
// Use named exports
export { createPrinter }
export { createPrintPreview }

// Avoid default exports
// Avoid side effects at module level
```

### Code Splitting

React adapter is in separate entry point:

```json
{
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.cjs"
    },
    "./react": {
      "import": "./dist/react.mjs",
      "require": "./dist/react.cjs"
    }
  }
}
```

### Minification

Use tsup with terser for optimal minification:

```typescript
// tsup.config.ts
export default defineConfig({
  entry: ['src/index.ts', 'src/adapters/react/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  minify: true,
  treeshake: true,
})
```

---

## Performance Considerations

1. **Lazy iframe creation:** Create iframe only when printing
2. **Clone cleanup:** Remove cloned elements after printing
3. **Style caching:** Cache copied styles when copyStyles is true
4. **Canvas optimization:** Use OffscreenCanvas when available
5. **Event cleanup:** Remove all event listeners on destroy
6. **Memory management:** Null references after cleanup

---

## Browser Compatibility

### Supported Browsers
- Chrome 80+
- Firefox 75+
- Safari 13.1+
- Edge 80+

### Polyfills Required
- None (ES2020 features only)

### Known Limitations
- `@page` CSS rules have limited support
- Some CSS properties don't apply in print
- Cross-origin stylesheets may not copy

---

## Security Considerations

1. **XSS Prevention:** Sanitize HTML in printHTML
2. **CORS:** Handle cross-origin URL printing
3. **CSP:** Respect Content Security Policy
4. **No eval:** Never use eval or Function constructor
