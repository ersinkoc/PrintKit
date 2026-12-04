# PrintKit

<div align="center">
  <h3>Zero-dependency print management toolkit for web applications</h3>
  <p>Print preview, PDF export, and React integration - all in one tiny package</p>
</div>

<div align="center">

[![npm version](https://img.shields.io/npm/v/@oxog/printkit.svg)](https://www.npmjs.com/package/@oxog/printkit)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@oxog/printkit)](https://bundlephobia.com/package/@oxog/printkit)
[![license](https://img.shields.io/npm/l/@oxog/printkit.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org/)

</div>

---

## Features

| Feature | Description |
|---------|-------------|
| **Print Anything** | Elements, HTML strings, URLs, images, JSON, tables |
| **Print Preview** | Modal with zoom, navigation, and keyboard shortcuts |
| **PDF Export** | Download, Blob, Base64, Data URL - no external deps |
| **Page Layouts** | A3, A4, A5, Letter, Legal, Tabloid, custom sizes |
| **Headers/Footers** | Template strings with `{page}`, `{pages}`, `{title}`, `{date}` |
| **Page Breaks** | CSS classes and programmatic control |
| **Print Queue** | Batch printing with priority and retry |
| **React Integration** | Hooks (`usePrint`, `usePDF`) and Components |
| **Zero Dependencies** | No runtime dependencies |
| **Small Bundle** | ~46 KB minified (~14 KB gzipped), tree-shakeable |

## Installation

```bash
npm install @oxog/printkit
```

## Quick Start

### Basic Printing

```typescript
import { createPrinter } from '@oxog/printkit'

const printer = createPrinter()

// Print an element
await printer.print('#invoice')

// Print with options
await printer.print('#report', {
  title: 'Sales Report',
  pageSize: 'A4',
  orientation: 'landscape',
  header: 'Confidential',
  footer: 'Page {page} of {pages}'
})
```

### Print Preview

```typescript
import { createPrintPreview } from '@oxog/printkit'

const preview = createPrintPreview('#content', {
  pageSize: 'A4',
  modal: { zoom: 75 }
})

preview.open()            // Open preview modal
preview.zoomIn()          // Zoom controls
await preview.print()     // Print from preview
await preview.download()  // Download as PDF
preview.close()           // Close modal
```

### PDF Export

```typescript
import { createPDFExporter } from '@oxog/printkit'

const pdf = createPDFExporter()

// Download as PDF file
await pdf.download('#content', 'document.pdf')

// Get as Blob (for upload, etc.)
const blob = await pdf.toBlob('#content')

// Get as Base64
const base64 = await pdf.toBase64('#content')

// Get as Data URL
const dataUrl = await pdf.toDataURL('#content')

// Options: page layout, JPEG quality, render scale, metadata, progress
await pdf.download('#content', 'report.pdf', {
  pageSize: 'A4',
  margin: '15mm',
  metadata: { title: 'Quarterly report', author: 'Finance' },
  onProgress: (percent) => console.log(percent),
})
```

How it works: the element is laid out at the printable width of the page,
captured with its computed styles into an SVG `<foreignObject>`, rasterized
to a canvas and written as one JPEG image per page (content taller than a page
is split across pages). Text in the PDF is therefore not selectable. Same-origin
and data-URL images, canvases and form values are included; cross-origin images
without CORS headers, web fonts (the system fallback font is used), CSS
`::before`/`::after` content and CSS background images are not. Browsers that
refuse to read back such canvases reject with a `PDF_EXPORT_FAILED` error.

Several elements (`['#cover', '#report']`) are exported one after another, each
starting on a new page. The `styles` option is applied to the exported content
only (including its `@media print` rules), and `header`/`footer` are drawn on
every page with the real `{page}` and `{pages}`. `styleSheets` is not used for
PDF export.

## React Integration

```tsx
import { useRef } from 'react'
import {
  PrintProvider,
  usePrint,
  usePDF,
  Printable,
  PageBreak,
  NoPrint,
  PrintOnly,
  type PrintableRef,
} from '@oxog/printkit/react'

function App() {
  return (
    <PrintProvider defaultOptions={{ pageSize: 'A4' }}>
      <Invoice />
    </PrintProvider>
  )
}

function Invoice() {
  const { print, isPrinting } = usePrint()
  const { download, isExporting } = usePDF()
  // A Printable ref exposes print() and getElement()
  const contentRef = useRef<PrintableRef>(null)

  const handlePrint = () => void contentRef.current?.print()
  const handleDownload = () => {
    const element = contentRef.current?.getElement()
    if (element) void download(element, 'invoice.pdf')
  }

  return (
    <div>
      <NoPrint>
        <button onClick={handlePrint}>
          {isPrinting ? 'Printing...' : 'Print'}
        </button>
        <button onClick={handleDownload}>
          {isExporting ? 'Exporting...' : 'Download PDF'}
        </button>
        {/* usePrint().print takes an element or a selector */}
        <button onClick={() => void print('#invoice-summary')}>Print summary</button>
      </NoPrint>

      <Printable ref={contentRef}>
        <h1>Invoice #12345</h1>
        <p>Content here...</p>
        
        <PageBreak />
        
        <h2>Page 2</h2>
        <p>More content...</p>
        
        <PrintOnly>
          <p>Printed on: {new Date().toLocaleDateString()}</p>
        </PrintOnly>
      </Printable>

      <div id="invoice-summary">Total: $1,234</div>
    </div>
  )
}
```

### React Hooks

| Hook | Description |
|------|-------------|
| `usePrint()` | Print with loading/error states |
| `usePDF()` | PDF export with progress tracking |
| `usePrintPreview()` | Control preview modal |
| `usePrintContext()` | Access global print options |

### React Components

| Component | Description |
|-----------|-------------|
| `<PrintProvider>` | Context provider for global options |
| `<Printable>` | Wrapper with ref-based print control |
| `<PrintButton>` | Customizable print trigger |
| `<PrintPreview>` | Preview modal component |
| `<PageBreak>` | Insert page break |
| `<NoPrint>` | Hide content when printing |
| `<PrintOnly>` | Show only when printing |

## Print Methods

```typescript
const printer = createPrinter()

// Print element by selector or reference
await printer.print('#content')
await printer.print(document.getElementById('content')!)

// Print HTML string
await printer.printHTML('<h1>Hello World</h1>')

// Print from URL
await printer.printURL('/report.html')

// Print image
await printer.printImage('/chart.png')
await printer.printImages(['/chart1.png', '/chart2.png'])

// Print JSON with syntax highlighting
await printer.printJSON({ user: 'John', age: 30 }, { 
  syntaxHighlight: true 
})

// Print table
await printer.printTable({
  headers: ['Name', 'Email', 'Role'],
  rows: [
    ['John Doe', 'john@example.com', 'Admin'],
    ['Jane Smith', 'jane@example.com', 'User']
  ]
})
```

## Print Queue

```typescript
import { createPrintQueue } from '@oxog/printkit'

// Jobs run one at a time; the options are defaults for every job
const queue = createPrintQueue({ pageSize: 'A4' })

// Add jobs (retries: automatic extra attempts after a failure)
queue.add({ content: '#invoice1', priority: 'high', retries: 2 })
const id = queue.add({ content: '#invoice2', priority: 'normal' })
queue.add({ content: '#invoice3', priority: 'low' })

// Event listeners
queue.on('jobStart', (job) => console.log('Started:', job.id))
queue.on('jobComplete', (job) => console.log('Done:', job.id))
queue.on('jobError', (job, error) => console.error('Failed:', job.id, error))

// Process queue
await queue.printAll()

// Or process one by one
await queue.printNext()

// Put a failed job back in the queue
if (queue.getJob(id)?.status === 'failed') queue.retry(id)
```

## Configuration Options

```typescript
interface PrintOptions {
  // Document
  title?: string
  pageSize?: 'A3' | 'A4' | 'A5' | 'Letter' | 'Legal' | 'Tabloid' | { width, height }
  orientation?: 'portrait' | 'landscape'
  
  // Margins (number = mm, or a CSS length like '1in', '2cm'), all sides or per side
  margin?: number | string | { top, right, bottom, left }
  
  // Header/Footer (HTML template string or function returning HTML)
  header?: string | ((info: PageInfo) => string)
  footer?: string | ((info: PageInfo) => string)
  // Placeholders: {page}, {pages}, {title}, {date}, {time} ({title} is HTML-escaped)
  // Printing: a string using {page}/{pages} is shown on every page with the real
  // numbers via CSS @page margin boxes (as plain text) in Chromium 131+ (Chrome,
  // Edge). Firefox and Safari do not support margin boxes: there it prints once
  // and {page}/{pages} are left empty. Other templates print once, at the top or
  // bottom of the document; functions get page 1 of 1. PDF export draws header
  // and footer on every page with the real numbers.
  
  // Styling
  styles?: string | string[]      // Custom CSS
  styleSheets?: string[]          // External stylesheets
  copyStyles?: boolean            // Copy page styles (default: true)
  printBackground?: boolean       // Print backgrounds (default: true); false removes them
  
  // Page breaks (CSS selectors)
  pageBreakBefore?: string        // e.g., '.chapter'
  pageBreakAfter?: string         // e.g., '.section-end'
  avoidBreakInside?: string       // e.g., '.card, table'
  
  // Callbacks
  onBeforePrint?: () => void | Promise<void>
  onAfterPrint?: () => void
  onError?: (error: PrintError) => void
}

// PDF export takes PDFOptions: PrintOptions plus
interface PDFOptions extends PrintOptions {
  quality?: number                // JPEG quality, 0-1
  scale?: number                  // Render scale
  metadata?: { title, author, subject, keywords, creator, creationDate }
  onProgress?: (percent: number) => void
}
```

Errors thrown by your callbacks reject the call that ran them (on a print, a throwing `onBeforePrint` or
`onAfterPrint` is also passed to `onError`); an `onError` that throws is logged instead of replacing the failure.
Where nobody can catch them (`PrintButton` callbacks, the preview toolbar and Escape key, `queue.on()` listeners)
they are logged with `console.error` under a `[PrintKit]` prefix.

## Security

The print document is rendered in a hidden same-origin iframe, so anything that
runs there runs with your page's privileges. PrintKit therefore:

- sanitizes `printHTML()` / `printURL()` content and `PDFExporter.downloadHTML()`
  input with an allow-list of HTML and SVG elements and attributes (no scripts,
  frames, plugins, `<base>`, `<meta>`, MathML, SVG animation, `on*` handlers or
  `javascript:` URLs), re-parsing its own output until it is stable to defeat
  mutation XSS; `sanitizeHTML()` is exported for your own use. For untrusted
  HTML, a dedicated sanitizer such as [DOMPurify](https://github.com/cure53/DOMPurify)
  is still the better choice,
- gives the print document a Content-Security-Policy (`script-src 'none'`),
  so script cannot run in the print frame even if something slips through,
- HTML-escapes the `title`, image URLs/alt text, table cells and style options,
- strips `<script>` elements and inline handlers from printed page elements, so
  your page scripts do not run a second time inside the print frame,
- never copies the value of password or file inputs into the print document.

`header`/`footer` templates and functions are HTML that you control: escape any
user data you put into them yourself (the `{title}` placeholder is escaped for you).

## CSS Classes

PrintKit provides utility classes for print control:

```html
<!-- Hide when printing -->
<nav class="print-hide">Navigation</nav>

<!-- Show only when printing -->
<div class="print-only">Printed on: 2024-01-01</div>

<!-- Page breaks -->
<div class="print-break-before">Starts on new page</div>
<div class="print-break-after">Next content on new page</div>
<div class="print-avoid-break">Keep together on same page</div>
```

## Utility Functions

```typescript
import {
  // Detection
  isPrintSupported,
  isPDFSupported,
  isBrowser,
  
  // Page breaks
  pageBreak,           // Create page break element
  avoidBreak,          // Mark element to avoid breaks
  breakBefore,         // Mark element to break before
  breakAfter,          // Mark element to break after
  
  // Page dimensions
  getPageDimensions,
  getPagePixelDimensions,
  
  // Style injection
  injectPrintStyles,
  removePrintStyles,
  removeAllPrintStyles,
  
  // Constants
  PAGE_SIZES,          // { A4: {...}, Letter: {...}, ... }
  PRINT_HIDE_CLASS,    // 'print-hide'
  PRINT_ONLY_CLASS,    // 'print-only'
} from '@oxog/printkit'
```

## Browser Support

| Browser | Version |
|---------|---------|
| Chrome | 80+ |
| Firefox | 75+ |
| Safari | 13.1+ |
| Edge | 80+ |

## TypeScript

PrintKit is written in TypeScript and provides full type definitions:

```typescript
import type {
  PrintOptions,
  PDFOptions,
  PreviewOptions,
  PrintTarget,
  PageSize,
  Orientation,
  Printer,
  PDFExporter,
  PrintQueue,
  PrintJob,
} from '@oxog/printkit'
```

## Documentation

For detailed documentation, visit [printkit.oxog.dev](https://printkit.oxog.dev)

- [Getting Started](https://printkit.oxog.dev/docs/getting-started)
- [API Reference](https://printkit.oxog.dev/docs/api)
- [Examples](https://printkit.oxog.dev/examples)
- [React Guide](https://printkit.oxog.dev/docs/react)

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

MIT - see [LICENSE](LICENSE) for details.

---

<div align="center">
  Made with care by <a href="https://github.com/ersinkoc">Ersin KOC</a>
</div>
