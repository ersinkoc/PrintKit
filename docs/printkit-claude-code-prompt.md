# PrintKit - Zero-Dependency Print Management with Preview and PDF Export

## Package Identity

- **NPM Package**: `@oxog/printkit`
- **GitHub Repository**: `https://github.com/ersinkoc/printkit`
- **Documentation Site**: `https://printkit.oxog.dev`
- **License**: MIT
- **Author**: Ersin KOÇ
- **Created**: 2025-12-29

**NO social media, Discord, email, or external links.**

## Package Description

Zero-dependency print management toolkit with preview modal and PDF export capabilities.

PrintKit is a lightweight library for managing print operations in web applications. Features printing elements, HTML strings, URLs, and images, print preview modal with zoom and pagination, PDF export to blob/download/base64, page size support (A4, A3, A5, Letter, Legal, custom), orientation control, custom margins, headers and footers with placeholders, page break control, custom print styles injection, print queue for multiple documents, print-only and no-print utility classes, JSON and table printing helpers, and comprehensive React integration with usePrint, usePrintPreview, usePDF hooks and Printable, PrintButton, PrintPreview, PageBreak components—all under 4KB with zero runtime dependencies.

---

## NON-NEGOTIABLE RULES

These rules are ABSOLUTE and must be followed without exception:

### 1. ZERO DEPENDENCIES
```json
{
  "dependencies": {}  // MUST BE EMPTY - NO EXCEPTIONS
}
```
Implement EVERYTHING from scratch. No runtime dependencies allowed.

### 2. 100% TEST COVERAGE & 100% SUCCESS RATE
- Every line of code must be tested
- Every branch must be tested
- All tests must pass (100% success rate)
- Use Vitest for testing
- Coverage report must show 100%

### 3. DEVELOPMENT WORKFLOW
Create these documents FIRST, before any code:
1. **SPECIFICATION.md** - Complete package specification
2. **IMPLEMENTATION.md** - Architecture and design decisions
3. **TASKS.md** - Ordered task list with dependencies

Only after these documents are complete, implement the code following TASKS.md sequentially.

### 4. TYPESCRIPT STRICT MODE
```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true
  }
}
```

### 5. NO EXTERNAL LINKS
- ❌ No social media (Twitter, LinkedIn, etc.)
- ❌ No Discord/Slack links
- ❌ No email addresses
- ❌ No donation/sponsor links
- ✅ Only GitHub repo and documentation site allowed

### 6. BUNDLE SIZE TARGET
- Core package: < 4KB minified + gzipped
- With React adapter: < 6KB
- Tree-shakeable

---

## CORE TYPES

```typescript
// ============ PAGE SIZE ============

type PageSize =
  | 'A3'
  | 'A4'
  | 'A5'
  | 'Letter'
  | 'Legal'
  | 'Tabloid'
  | CustomSize

interface CustomSize {
  width: number | string
  height: number | string
}

type Orientation = 'portrait' | 'landscape'

// ============ MARGINS ============

interface MarginOptions {
  top?: number | string
  right?: number | string
  bottom?: number | string
  left?: number | string
}

// ============ PAGE INFO ============

interface PageInfo {
  pageNumber: number
  totalPages: number
  title: string
  date: Date
}

type HeaderFooterFn = (info: PageInfo) => string

// ============ PRINT OPTIONS ============

interface PrintOptions {
  // Document settings
  title?: string
  pageSize?: PageSize
  orientation?: Orientation
  
  // Margins
  margin?: number | MarginOptions
  
  // Headers & footers
  header?: string | HeaderFooterFn
  footer?: string | HeaderFooterFn
  
  // Styling
  styles?: string | string[]
  styleSheets?: string[]
  copyStyles?: boolean
  
  // Page breaks
  pageBreakBefore?: string
  pageBreakAfter?: string
  avoidBreakInside?: string
  
  // Behavior
  removeAfterPrint?: boolean
  printBackground?: boolean
  
  // Callbacks
  onBeforePrint?: () => void | Promise<void>
  onAfterPrint?: () => void
  onError?: (error: PrintError) => void
}

// ============ PRINTER INSTANCE ============

interface Printer {
  // Print methods
  print(target: PrintTarget, options?: PrintOptions): Promise<void>
  printHTML(html: string, options?: PrintOptions): Promise<void>
  printURL(url: string, options?: PrintOptions): Promise<void>
  printImage(src: string | HTMLImageElement, options?: PrintOptions): Promise<void>
  printImages(sources: (string | HTMLImageElement)[], options?: PrintOptions): Promise<void>
  printJSON(data: unknown, options?: PrintJSONOptions): Promise<void>
  printTable(data: TableData, options?: PrintTableOptions): Promise<void>
  
  // Configuration
  setDefaultOptions(options: PrintOptions): void
  getDefaultOptions(): PrintOptions
  
  // Cleanup
  destroy(): void
}

type PrintTarget = 
  | HTMLElement 
  | string 
  | HTMLElement[] 
  | string[]

// ============ PREVIEW OPTIONS ============

interface PreviewOptions extends PrintOptions {
  modal?: ModalOptions
  toolbar?: ToolbarOptions
  onPrint?: () => void
  onDownload?: () => void
  onClose?: () => void
}

interface ModalOptions {
  width?: string | number
  height?: string | number
  showToolbar?: boolean
  showPageNumbers?: boolean
  zoom?: number
  className?: string
}

interface ToolbarOptions {
  print?: boolean
  download?: boolean
  zoom?: boolean
  navigation?: boolean
  close?: boolean
}

// ============ PREVIEW INSTANCE ============

interface PrintPreview {
  open(): void
  close(): void
  print(): Promise<void>
  download(filename?: string): Promise<void>
  
  // Zoom
  setZoom(level: number): void
  getZoom(): number
  zoomIn(): void
  zoomOut(): void
  resetZoom(): void
  
  // Navigation
  nextPage(): void
  prevPage(): void
  goToPage(page: number): void
  getCurrentPage(): number
  getTotalPages(): number
  
  // State
  isOpen(): boolean
  
  // Cleanup
  destroy(): void
}

// ============ PDF OPTIONS ============

interface PDFOptions extends PrintOptions {
  quality?: number
  scale?: number
  
  metadata?: PDFMetadata
  
  onProgress?: (progress: number) => void
}

interface PDFMetadata {
  title?: string
  author?: string
  subject?: string
  keywords?: string[]
  creator?: string
  creationDate?: Date
}

// ============ PDF EXPORTER ============

interface PDFExporter {
  toBlob(target: PrintTarget, options?: PDFOptions): Promise<Blob>
  toBase64(target: PrintTarget, options?: PDFOptions): Promise<string>
  toDataURL(target: PrintTarget, options?: PDFOptions): Promise<string>
  download(target: PrintTarget, filename: string, options?: PDFOptions): Promise<void>
  downloadHTML(html: string, filename: string, options?: PDFOptions): Promise<void>
}

// ============ PRINT QUEUE ============

interface PrintJob {
  id: string
  content: PrintTarget
  options?: PrintOptions
  priority?: 'low' | 'normal' | 'high'
  status: 'pending' | 'printing' | 'completed' | 'failed'
  error?: Error
  createdAt: Date
  completedAt?: Date
}

interface PrintQueue {
  add(job: Omit<PrintJob, 'id' | 'status' | 'createdAt'>): string
  remove(jobId: string): boolean
  clear(): void
  
  getJob(jobId: string): PrintJob | undefined
  getJobs(): PrintJob[]
  getPendingJobs(): PrintJob[]
  
  printNext(): Promise<void>
  printAll(): Promise<void>
  pause(): void
  resume(): void
  
  on<E extends QueueEvent>(event: E, handler: QueueEventHandler<E>): () => void
  off<E extends QueueEvent>(event: E, handler: QueueEventHandler<E>): void
  
  destroy(): void
}

type QueueEvent = 
  | 'jobStart' 
  | 'jobComplete' 
  | 'jobError' 
  | 'queueComplete'
  | 'queuePause'
  | 'queueResume'

// ============ TABLE DATA ============

interface TableData {
  headers: string[]
  rows: (string | number)[][]
  caption?: string
}

interface PrintTableOptions extends PrintOptions {
  tableStyles?: string
  headerStyles?: string
  cellStyles?: string
  stripedRows?: boolean
  bordered?: boolean
}

// ============ JSON OPTIONS ============

interface PrintJSONOptions extends PrintOptions {
  indent?: number
  syntaxHighlight?: boolean
  collapsible?: boolean
}

// ============ ERROR ============

interface PrintError extends Error {
  code: PrintErrorCode
  target?: PrintTarget
}

type PrintErrorCode =
  | 'PRINT_NOT_SUPPORTED'
  | 'ELEMENT_NOT_FOUND'
  | 'IFRAME_LOAD_FAILED'
  | 'PDF_EXPORT_FAILED'
  | 'STYLE_LOAD_FAILED'
  | 'CANCELLED'
  | 'UNKNOWN'
```

---

## FACTORY FUNCTION

```typescript
import { createPrinter } from '@oxog/printkit'

// ===== BASIC USAGE =====

const printer = createPrinter()

// Print element
await printer.print(document.getElementById('content'))

// Print by selector
await printer.print('#invoice')


// ===== WITH DEFAULT OPTIONS =====

const printer = createPrinter({
  pageSize: 'A4',
  orientation: 'portrait',
  margin: { top: 20, right: 20, bottom: 20, left: 20 },
  copyStyles: true,
  
  header: 'My Company',
  footer: 'Page {page} of {pages}',
  
  onBeforePrint: () => console.log('Preparing...'),
  onAfterPrint: () => console.log('Done!'),
})


// ===== PRINT WITH OPTIONS ===== 

await printer.print('#invoice', {
  title: 'Invoice #12345',
  pageSize: 'A4',
  orientation: 'portrait',
  
  margin: {
    top: '25mm',
    right: '15mm',
    bottom: '25mm',
    left: '15mm',
  },
  
  header: ({ pageNumber, totalPages, date }) => `
    <div style="display: flex; justify-content: space-between; padding: 10px;">
      <span>Invoice #12345</span>
      <span>${date.toLocaleDateString()}</span>
    </div>
  `,
  
  footer: ({ pageNumber, totalPages }) => `
    <div style="text-align: center; padding: 10px;">
      Page ${pageNumber} of ${totalPages}
    </div>
  `,
  
  styles: `
    body { font-family: Arial, sans-serif; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #ddd; padding: 8px; }
  `,
  
  pageBreakBefore: '.section-title',
  avoidBreakInside: '.invoice-item',
  
  onBeforePrint: async () => {
    // Wait for images to load
    await loadAllImages()
  },
})
```

---

## PRINT METHODS

```typescript
const printer = createPrinter()


// ============ PRINT ELEMENT ============

// By reference
const element = document.getElementById('content')
await printer.print(element)

// By selector
await printer.print('#content')
await printer.print('.printable')

// Multiple elements
await printer.print(['#header', '#content', '#footer'])

// Multiple selectors
await printer.print(['.invoice-header', '.invoice-body', '.invoice-footer'])


// ============ PRINT HTML STRING ============

await printer.printHTML(`
  <!DOCTYPE html>
  <html>
    <head>
      <style>
        body { font-family: Arial; }
        h1 { color: #333; }
      </style>
    </head>
    <body>
      <h1>Hello World</h1>
      <p>This is printed content.</p>
    </body>
  </html>
`)

// With options
await printer.printHTML(htmlContent, {
  title: 'My Document',
  pageSize: 'A4',
})


// ============ PRINT URL ============

// External page
await printer.printURL('https://example.com/report.html')

// With options
await printer.printURL('/api/report/123', {
  title: 'Report #123',
  onError: (error) => console.error('Failed to load:', error),
})


// ============ PRINT IMAGE ============

// By URL
await printer.printImage('/images/photo.jpg')

// By element
const img = document.querySelector('img')
await printer.printImage(img)

// With options
await printer.printImage('/chart.png', {
  title: 'Sales Chart',
  orientation: 'landscape',
})


// ============ PRINT MULTIPLE IMAGES ============

await printer.printImages([
  '/images/page1.jpg',
  '/images/page2.jpg',
  '/images/page3.jpg',
])

// Mix of URLs and elements
await printer.printImages([
  '/images/cover.jpg',
  document.getElementById('chart'),
  '/images/appendix.jpg',
])


// ============ PRINT JSON ============

const data = {
  name: 'John Doe',
  email: 'john@example.com',
  orders: [
    { id: 1, product: 'Widget', price: 10 },
    { id: 2, product: 'Gadget', price: 20 },
  ],
}

await printer.printJSON(data)

// With options
await printer.printJSON(data, {
  title: 'User Data',
  indent: 2,
  syntaxHighlight: true,
})


// ============ PRINT TABLE ============

await printer.printTable({
  headers: ['Name', 'Email', 'Role', 'Status'],
  rows: [
    ['John Doe', 'john@example.com', 'Admin', 'Active'],
    ['Jane Smith', 'jane@example.com', 'User', 'Active'],
    ['Bob Wilson', 'bob@example.com', 'User', 'Inactive'],
  ],
  caption: 'User List',
})

// With styling options
await printer.printTable(tableData, {
  title: 'Employee Directory',
  stripedRows: true,
  bordered: true,
  headerStyles: 'background: #333; color: white;',
  cellStyles: 'padding: 12px;',
})
```

---

## PRINT PREVIEW

```typescript
import { createPrintPreview } from '@oxog/printkit'


// ============ BASIC PREVIEW ============

const element = document.getElementById('content')
const preview = createPrintPreview(element)

// Open preview modal
preview.open()

// User can interact with preview
// Or programmatically control:
preview.print()   // Print from preview
preview.close()   // Close preview


// ============ WITH OPTIONS ============

const preview = createPrintPreview(element, {
  title: 'Invoice Preview',
  pageSize: 'A4',
  orientation: 'portrait',
  
  header: 'Company Name',
  footer: 'Page {page} of {pages}',
  
  // Modal settings
  modal: {
    width: '90%',
    height: '85%',
    showToolbar: true,
    showPageNumbers: true,
    zoom: 100,
    className: 'custom-preview-modal',
  },
  
  // Toolbar buttons
  toolbar: {
    print: true,
    download: true,
    zoom: true,
    navigation: true,
    close: true,
  },
  
  // Callbacks
  onPrint: () => console.log('Printed from preview'),
  onDownload: () => console.log('Downloaded from preview'),
  onClose: () => console.log('Preview closed'),
})

preview.open()


// ============ ZOOM CONTROLS ============

preview.setZoom(150)  // Set to 150%
preview.getZoom()     // Get current zoom level

preview.zoomIn()      // Increase zoom
preview.zoomOut()     // Decrease zoom
preview.resetZoom()   // Reset to 100%


// ============ PAGE NAVIGATION ============

preview.nextPage()
preview.prevPage()
preview.goToPage(3)

const current = preview.getCurrentPage()  // 3
const total = preview.getTotalPages()     // 10


// ============ STATE ============

if (preview.isOpen()) {
  // Preview is currently shown
}


// ============ CLEANUP ============

preview.destroy()
```

---

## PAGE BREAKS

```typescript
import { 
  pageBreak, 
  avoidBreak,
  BREAK_BEFORE_CLASS,
  BREAK_AFTER_CLASS,
  AVOID_BREAK_CLASS,
} from '@oxog/printkit'


// ============ CSS CLASSES ============

// Add classes to elements in your HTML
<div class="print-break-before">
  New page starts before this element
</div>

<div class="print-break-after">
  Page break after this element
</div>

<div class="print-avoid-break">
  This element won't be split across pages
</div>


// ============ PRINT WITH BREAK SELECTORS ============

await printer.print('#content', {
  // Add page break before these elements
  pageBreakBefore: '.chapter-title, .section-start',
  
  // Add page break after these elements
  pageBreakAfter: '.chapter-end, .section-end',
  
  // Prevent breaks inside these elements
  avoidBreakInside: '.card, .table-row, .figure',
})


// ============ HELPER FUNCTIONS ============

// Create a page break element
const breakElement = pageBreak()
container.appendChild(breakElement)

// Mark element to avoid break
avoidBreak(cardElement)
// Adds 'print-avoid-break' class


// ============ CLASS CONSTANTS ============

console.log(BREAK_BEFORE_CLASS)  // 'print-break-before'
console.log(BREAK_AFTER_CLASS)   // 'print-break-after'
console.log(AVOID_BREAK_CLASS)   // 'print-avoid-break'


// ============ AUTO-INJECTED STYLES ============

// These styles are automatically added:
/*
@media print {
  .print-break-before { page-break-before: always; }
  .print-break-after { page-break-after: always; }
  .print-avoid-break { page-break-inside: avoid; }
}
*/
```

---

## HEADERS & FOOTERS

```typescript
const printer = createPrinter()


// ============ STRING TEMPLATES ============

await printer.print(element, {
  header: '<div style="text-align: center; font-weight: bold;">My Company Inc.</div>',
  footer: '<div style="text-align: center;">Page {page} of {pages}</div>',
})

// Available placeholders:
// {page}  - Current page number
// {pages} - Total page count
// {title} - Document title
// {date}  - Current date (localized)
// {time}  - Current time (localized)


// ============ FUNCTION TEMPLATES ============

await printer.print(element, {
  header: ({ pageNumber, totalPages, title, date }) => `
    <div style="
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 0;
      border-bottom: 1px solid #ccc;
    ">
      <div style="font-weight: bold;">${title}</div>
      <div>${date.toLocaleDateString()}</div>
    </div>
  `,
  
  footer: ({ pageNumber, totalPages }) => `
    <div style="
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 0;
      border-top: 1px solid #ccc;
      font-size: 12px;
      color: #666;
    ">
      <div>Confidential</div>
      <div>Page ${pageNumber} of ${totalPages}</div>
    </div>
  `,
})


// ============ CONDITIONAL HEADERS ============

await printer.print(element, {
  header: ({ pageNumber }) => {
    // Different header for first page
    if (pageNumber === 1) {
      return `
        <div style="text-align: center;">
          <img src="/logo.png" height="50" />
          <h1>Annual Report 2024</h1>
        </div>
      `
    }
    return `
      <div style="text-align: right; font-size: 12px;">
        Annual Report 2024
      </div>
    `
  },
  
  footer: ({ pageNumber, totalPages }) => {
    // No footer on first page
    if (pageNumber === 1) return ''
    
    return `
      <div style="text-align: center;">
        Page ${pageNumber} of ${totalPages}
      </div>
    `
  },
})


// ============ STYLED HEADERS ============

await printer.print(element, {
  header: `
    <table style="width: 100%; border-collapse: collapse;">
      <tr>
        <td style="width: 33%;"><img src="/logo.png" height="30" /></td>
        <td style="width: 34%; text-align: center; font-weight: bold;">
          INVOICE
        </td>
        <td style="width: 33%; text-align: right;">
          {date}
        </td>
      </tr>
    </table>
  `,
})
```

---

## CUSTOM STYLES

```typescript
const printer = createPrinter()


// ============ INLINE STYLES ============

await printer.print(element, {
  styles: `
    /* Reset */
    * { margin: 0; padding: 0; box-sizing: border-box; }
    
    /* Typography */
    body {
      font-family: 'Times New Roman', serif;
      font-size: 12pt;
      line-height: 1.6;
      color: #000;
    }
    
    h1 { font-size: 24pt; margin-bottom: 12pt; }
    h2 { font-size: 18pt; margin-bottom: 10pt; }
    
    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 12pt 0;
    }
    
    th, td {
      border: 1px solid #000;
      padding: 6pt;
      text-align: left;
    }
    
    th {
      background-color: #f0f0f0;
      font-weight: bold;
    }
    
    /* Print utilities */
    .no-print { display: none !important; }
    .print-only { display: block !important; }
  `,
})


// ============ MULTIPLE STYLE BLOCKS ============

await printer.print(element, {
  styles: [
    // Base styles
    'body { font-family: Arial, sans-serif; }',
    
    // Table styles
    'table { border-collapse: collapse; width: 100%; }',
    'td, th { border: 1px solid #ddd; padding: 8px; }',
    
    // Print-specific
    '@media print { .screen-only { display: none; } }',
  ],
})


// ============ EXTERNAL STYLESHEETS ============

await printer.print(element, {
  styleSheets: [
    '/css/print.css',
    '/css/invoice.css',
    'https://fonts.googleapis.com/css2?family=Roboto',
  ],
})


// ============ COPY PAGE STYLES ============

// Copy all stylesheets from current page
await printer.print(element, {
  copyStyles: true,
})


// ============ COMBINE ALL ============

await printer.print(element, {
  copyStyles: true,
  
  styleSheets: [
    '/css/print-overrides.css',
  ],
  
  styles: `
    /* Additional inline overrides */
    @media print {
      body { font-size: 11pt; }
      .no-print { display: none !important; }
    }
  `,
})
```

---

## PDF EXPORT

```typescript
import { createPDFExporter } from '@oxog/printkit'


// ============ BASIC EXPORT ============

const exporter = createPDFExporter()

// Export to Blob
const blob = await exporter.toBlob(element)

// Export to base64
const base64 = await exporter.toBase64(element)

// Export to data URL
const dataUrl = await exporter.toDataURL(element)

// Download
await exporter.download(element, 'document.pdf')


// ============ WITH OPTIONS ============

await exporter.download(element, 'invoice.pdf', {
  pageSize: 'A4',
  orientation: 'portrait',
  
  margin: {
    top: 20,
    right: 15,
    bottom: 20,
    left: 15,
  },
  
  header: 'Invoice #12345',
  footer: 'Page {page} of {pages}',
  
  // Quality settings
  quality: 0.95,   // JPEG quality (0-1)
  scale: 2,        // Resolution scale
  
  // PDF metadata
  metadata: {
    title: 'Invoice #12345',
    author: 'John Doe',
    subject: 'Monthly Invoice',
    keywords: ['invoice', 'payment', 'billing'],
    creator: 'PrintKit',
    creationDate: new Date(),
  },
  
  // Progress callback
  onProgress: (progress) => {
    console.log(`Export progress: ${progress}%`)
    updateProgressBar(progress)
  },
})


// ============ MULTIPLE PAGES ============

// Array of elements = multiple pages
await exporter.download(
  [coverPage, contentPage, appendixPage],
  'multi-page-document.pdf'
)

// Array of selectors
await exporter.download(
  ['#page1', '#page2', '#page3'],
  'report.pdf'
)


// ============ FROM HTML STRING ============

const htmlContent = `
  <html>
    <body>
      <h1>Hello World</h1>
      <p>This is a PDF generated from HTML.</p>
    </body>
  </html>
`

await exporter.downloadHTML(htmlContent, 'hello.pdf', {
  pageSize: 'A4',
})


// ============ USE BLOB ============

const blob = await exporter.toBlob(element, {
  pageSize: 'A4',
  quality: 0.9,
})

// Upload to server
const formData = new FormData()
formData.append('pdf', blob, 'document.pdf')
await fetch('/api/upload', { method: 'POST', body: formData })


// ============ USE DATA URL ============

const dataUrl = await exporter.toDataURL(element)

// Display in iframe
iframe.src = dataUrl

// Or open in new tab
window.open(dataUrl, '_blank')
```

---

## PRINT QUEUE

```typescript
import { createPrintQueue } from '@oxog/printkit'


// ============ CREATE QUEUE ============

const queue = createPrintQueue()


// ============ ADD JOBS ============

// Add print job
const jobId1 = queue.add({
  content: document.getElementById('invoice1'),
  options: { title: 'Invoice #001' },
})

const jobId2 = queue.add({
  content: '#invoice2',
  options: { title: 'Invoice #002' },
})

const jobId3 = queue.add({
  content: '#invoice3',
  options: { title: 'Invoice #003' },
  priority: 'high',  // Will be printed first
})


// ============ MANAGE QUEUE ============

// Get job
const job = queue.getJob(jobId1)

// Get all jobs
const allJobs = queue.getJobs()

// Get pending jobs only
const pending = queue.getPendingJobs()

// Remove job
queue.remove(jobId2)

// Clear all jobs
queue.clear()


// ============ PRINT ============

// Print next job in queue
await queue.printNext()

// Print all jobs in queue
await queue.printAll()


// ============ PAUSE / RESUME ============

queue.pause()   // Pause processing
queue.resume()  // Resume processing


// ============ EVENTS ============

// Job started
queue.on('jobStart', (job) => {
  console.log('Started printing:', job.options?.title)
  showNotification(`Printing ${job.options?.title}...`)
})

// Job completed
queue.on('jobComplete', (job) => {
  console.log('Completed:', job.options?.title)
  showNotification(`Finished ${job.options?.title}`)
})

// Job failed
queue.on('jobError', (job, error) => {
  console.error('Failed:', job.options?.title, error)
  showError(`Failed to print ${job.options?.title}`)
})

// All jobs complete
queue.on('queueComplete', () => {
  console.log('All print jobs completed!')
  showNotification('All documents printed!')
})

// Queue paused
queue.on('queuePause', () => {
  console.log('Print queue paused')
})

// Queue resumed
queue.on('queueResume', () => {
  console.log('Print queue resumed')
})

// Unsubscribe
const unsubscribe = queue.on('jobComplete', handler)
unsubscribe()


// ============ CLEANUP ============

queue.destroy()
```

---

## REACT INTEGRATION

```tsx
import {
  // Provider
  PrintProvider,
  
  // Hooks
  usePrint,
  usePrintPreview,
  usePDF,
  
  // Components
  Printable,
  PrintButton,
  PrintPreview,
  PageBreak,
  PrintOnly,
  NoPrint,
} from '@oxog/printkit/react'


// ============ PROVIDER ============

function App() {
  return (
    <PrintProvider
      defaultOptions={{
        pageSize: 'A4',
        orientation: 'portrait',
        copyStyles: true,
        header: 'My Company',
        footer: 'Page {page} of {pages}',
      }}
    >
      <MyApp />
    </PrintProvider>
  )
}


// ============ usePrint HOOK ============

function Invoice({ invoice }) {
  const contentRef = useRef<HTMLDivElement>(null)
  const { print, isPrinting, error } = usePrint()
  
  const handlePrint = async () => {
    await print(contentRef.current, {
      title: `Invoice #${invoice.id}`,
    })
  }
  
  return (
    <div>
      <button onClick={handlePrint} disabled={isPrinting}>
        {isPrinting ? 'Printing...' : 'Print Invoice'}
      </button>
      
      {error && <div className="error">{error.message}</div>}
      
      <div ref={contentRef} className="invoice">
        <h1>Invoice #{invoice.id}</h1>
        <table>
          {/* Invoice content */}
        </table>
      </div>
    </div>
  )
}


// ============ usePrintPreview HOOK ============

function Report({ report }) {
  const contentRef = useRef<HTMLDivElement>(null)
  
  const {
    open,
    close,
    isOpen,
    currentPage,
    totalPages,
    zoom,
    setZoom,
    PreviewModal,
  } = usePrintPreview(contentRef, {
    title: report.title,
    pageSize: 'A4',
  })
  
  return (
    <div>
      <button onClick={open}>Preview Report</button>
      
      <div ref={contentRef}>
        <h1>{report.title}</h1>
        {/* Report content */}
      </div>
      
      {isOpen && (
        <PreviewModal
          onPrint={() => console.log('Printed!')}
          onClose={close}
        />
      )}
    </div>
  )
}


// ============ usePDF HOOK ============

function DownloadableDocument({ data }) {
  const contentRef = useRef<HTMLDivElement>(null)
  
  const {
    download,
    toBlob,
    toBase64,
    isExporting,
    progress,
    error,
  } = usePDF()
  
  const handleDownload = async () => {
    await download(contentRef.current, 'document.pdf', {
      metadata: {
        title: 'My Document',
        author: 'John Doe',
      },
    })
  }
  
  const handleUpload = async () => {
    const blob = await toBlob(contentRef.current)
    
    const formData = new FormData()
    formData.append('file', blob, 'document.pdf')
    
    await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    })
  }
  
  return (
    <div>
      <button onClick={handleDownload} disabled={isExporting}>
        {isExporting ? `Exporting ${progress}%...` : 'Download PDF'}
      </button>
      
      <button onClick={handleUpload} disabled={isExporting}>
        Upload PDF
      </button>
      
      {error && <div className="error">{error.message}</div>}
      
      <div ref={contentRef}>
        {/* Document content */}
      </div>
    </div>
  )
}


// ============ Printable COMPONENT ============

<Printable
  title="Invoice #12345"
  pageSize="A4"
  orientation="portrait"
  header="My Company Inc."
  footer="Page {page} of {pages}"
  styles={`
    body { font-family: Arial; }
    table { width: 100%; }
  `}
  onBeforePrint={() => console.log('Preparing...')}
  onAfterPrint={() => console.log('Done!')}
>
  <div className="invoice">
    <h1>Invoice #12345</h1>
    <table>{/* content */}</table>
  </div>
</Printable>


// ============ PrintButton COMPONENT ============

// With selector
<PrintButton
  target="#invoice"
  title="Invoice #12345"
  className="btn btn-primary"
>
  Print Invoice
</PrintButton>

// With ref
<PrintButton
  targetRef={invoiceRef}
  options={{ pageSize: 'A4' }}
>
  <PrinterIcon /> Print
</PrintButton>

// With render prop
<PrintButton
  target="#content"
  render={({ print, isPrinting }) => (
    <button onClick={print} disabled={isPrinting}>
      {isPrinting ? <Spinner /> : 'Print'}
    </button>
  )}
/>


// ============ PrintPreview COMPONENT ============

<PrintPreview
  target="#report"
  trigger={<button>Preview Report</button>}
  title="Report Preview"
  pageSize="A4"
  onPrint={() => console.log('Printed')}
  onDownload={() => console.log('Downloaded')}
/>

// Controlled
const [isOpen, setIsOpen] = useState(false)

<PrintPreview
  target="#content"
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
/>


// ============ PageBreak COMPONENT ============

<div className="document">
  <section className="chapter">
    <h2>Chapter 1</h2>
    <p>Content...</p>
  </section>
  
  <PageBreak />
  
  <section className="chapter">
    <h2>Chapter 2</h2>
    <p>Content...</p>
  </section>
  
  <PageBreak />
  
  <section className="chapter">
    <h2>Chapter 3</h2>
    <p>Content...</p>
  </section>
</div>


// ============ PrintOnly COMPONENT ============

// Only visible when printing
<PrintOnly>
  <div className="print-header">
    <img src="/logo.png" alt="Logo" />
    <p>Printed on: {new Date().toLocaleDateString()}</p>
  </div>
</PrintOnly>


// ============ NoPrint COMPONENT ============

// Hidden when printing
<NoPrint>
  <nav className="sidebar">
    <button>Edit</button>
    <button>Delete</button>
    <button>Share</button>
  </nav>
</NoPrint>
```

---

## UTILITY FUNCTIONS

```typescript
import {
  // Detection
  isPrintSupported,
  isPDFSupported,
  
  // Formatting
  formatForPrint,
  injectPrintStyles,
  removePrintStyles,
  
  // Page utilities
  getPageDimensions,
  calculatePages,
  
  // Helpers
  pageBreak,
  avoidBreak,
  
  // Class constants
  PRINT_HIDE_CLASS,
  PRINT_ONLY_CLASS,
  BREAK_BEFORE_CLASS,
  BREAK_AFTER_CLASS,
  AVOID_BREAK_CLASS,
} from '@oxog/printkit'


// ============ DETECTION ============

if (isPrintSupported()) {
  // window.print() is available
}

if (isPDFSupported()) {
  // Canvas-based PDF export is available
}


// ============ FORMAT FOR PRINT ============

// Clone and prepare element for printing
const printableElement = formatForPrint(element, {
  removeScripts: true,    // Remove <script> tags
  removeInputs: false,    // Keep form inputs
  inlineStyles: true,     // Inline computed styles
  removeHidden: true,     // Remove hidden elements
})


// ============ INJECT STYLES ============

// Add print styles to document
const styleId = injectPrintStyles(`
  @media print {
    .no-print { display: none; }
    body { font-size: 12pt; }
  }
`)

// Remove later
removePrintStyles(styleId)


// ============ PAGE DIMENSIONS ============

const a4Portrait = getPageDimensions('A4', 'portrait')
// { width: '210mm', height: '297mm' }

const letterLandscape = getPageDimensions('Letter', 'landscape')
// { width: '11in', height: '8.5in' }

const custom = getPageDimensions({ width: 200, height: 300 }, 'portrait')
// { width: '200mm', height: '300mm' }


// ============ CALCULATE PAGES ============

const pageCount = calculatePages(element, {
  pageSize: 'A4',
  margin: 20,
  orientation: 'portrait',
})
// Estimated number of pages


// ============ HELPER ELEMENTS ============

// Create page break element
const breakEl = pageBreak()
document.getElementById('content').appendChild(breakEl)

// Mark element to avoid breaking
avoidBreak(document.getElementById('card'))


// ============ CLASS CONSTANTS ============

console.log(PRINT_HIDE_CLASS)    // 'print-hide'
console.log(PRINT_ONLY_CLASS)    // 'print-only'
console.log(BREAK_BEFORE_CLASS)  // 'print-break-before'
console.log(BREAK_AFTER_CLASS)   // 'print-break-after'
console.log(AVOID_BREAK_CLASS)   // 'print-avoid-break'
```

---

## TECHNICAL REQUIREMENTS

| Requirement | Value |
|-------------|-------|
| Runtime | Browser |
| Module | ESM + CJS |
| TypeScript | Strict mode |
| Dependencies | ZERO |
| Test Coverage | 100% |
| Bundle Size | < 4KB core |

---

## PROJECT STRUCTURE

```
printkit/
├── src/
│   ├── index.ts                    # Main exports
│   ├── types.ts                    # Type definitions
│   │
│   ├── core/
│   │   ├── printer.ts              # Main Printer class
│   │   ├── preview.ts              # PrintPreview class
│   │   ├── pdf-exporter.ts         # PDF export functionality
│   │   ├── queue.ts                # Print queue
│   │   └── config.ts               # Configuration
│   │
│   ├── print/
│   │   ├── element.ts              # Print element
│   │   ├── html.ts                 # Print HTML string
│   │   ├── url.ts                  # Print URL
│   │   ├── image.ts                # Print images
│   │   ├── json.ts                 # Print JSON
│   │   └── table.ts                # Print tables
│   │
│   ├── layout/
│   │   ├── page-size.ts            # Page size definitions
│   │   ├── margins.ts              # Margin handling
│   │   ├── header-footer.ts        # Headers & footers
│   │   └── page-break.ts           # Page break utilities
│   │
│   ├── styles/
│   │   ├── inject.ts               # Style injection
│   │   ├── copy.ts                 # Copy page styles
│   │   └── default.ts              # Default print styles
│   │
│   ├── utils/
│   │   ├── dom.ts                  # DOM utilities
│   │   ├── iframe.ts               # Iframe handling
│   │   ├── canvas.ts               # Canvas utilities (PDF)
│   │   └── detect.ts               # Feature detection
│   │
│   ├── adapters/
│   │   └── react/
│   │       ├── index.ts
│   │       ├── provider.tsx
│   │       ├── context.ts
│   │       ├── hooks/
│   │       │   ├── usePrint.ts
│   │       │   ├── usePrintPreview.ts
│   │       │   └── usePDF.ts
│   │       └── components/
│   │           ├── Printable.tsx
│   │           ├── PrintButton.tsx
│   │           ├── PrintPreview.tsx
│   │           ├── PageBreak.tsx
│   │           ├── PrintOnly.tsx
│   │           └── NoPrint.tsx
│   │
│   └── errors.ts                   # Error definitions
│
├── tests/
│   ├── unit/
│   │   ├── core/
│   │   ├── print/
│   │   ├── layout/
│   │   └── utils/
│   ├── integration/
│   │   ├── printer.test.ts
│   │   ├── preview.test.ts
│   │   ├── pdf.test.ts
│   │   └── react.test.tsx
│   └── fixtures/
│
├── examples/
│   ├── basic/
│   ├── invoice/
│   ├── report/
│   ├── preview/
│   ├── pdf-export/
│   └── react/
│
├── website/
│   └── [See WEBSITE section]
│
├── .github/
│   └── workflows/
│       └── deploy-website.yml
│
├── SPECIFICATION.md
├── IMPLEMENTATION.md
├── TASKS.md
├── README.md
├── CHANGELOG.md
├── LICENSE
├── package.json
├── tsconfig.json
├── tsup.config.ts
└── vitest.config.ts
```

---

## DOCUMENTATION WEBSITE

Build a modern documentation site using React + Vite.

### Technology Stack (MANDATORY)

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18+ | UI framework |
| **Vite** | 5+ | Build tool |
| **TypeScript** | 5+ | Type safety |
| **Tailwind CSS** | 3+ | Styling (npm, NOT CDN) |
| **shadcn/ui** | Latest | UI components |
| **React Router** | 6+ | Routing |
| **Lucide React** | Latest | Icons |
| **Framer Motion** | Latest | Animations |
| **Prism.js** | Latest | Syntax highlighting |

### Fonts (MANDATORY)

- **JetBrains Mono** - ALL code
- **Inter** - Body text

### Required Pages

1. **Home** (`/`)
   - Hero with print demo
   - Feature highlights
   - Install command
   - Quick examples

2. **Getting Started** (`/docs/getting-started`)
   - Installation
   - Quick start
   - Basic usage

3. **Printing** (`/docs/printing/*`)
   - Print elements
   - Print HTML
   - Print URL
   - Print images
   - Print JSON/Tables

4. **Preview** (`/docs/preview`)
   - Preview modal
   - Zoom & navigation
   - Customization

5. **PDF Export** (`/docs/pdf`)
   - Export options
   - Quality settings
   - Metadata

6. **Layout** (`/docs/layout/*`)
   - Page sizes
   - Margins
   - Headers & footers
   - Page breaks

7. **Styling** (`/docs/styling`)
   - Custom styles
   - Print classes
   - Copy styles

8. **API Reference** (`/docs/api/*`)
   - createPrinter
   - createPrintPreview
   - createPDFExporter
   - Types

9. **React Guide** (`/docs/react/*`)
   - Provider
   - Hooks
   - Components

10. **Examples** (`/examples`)
    - Invoice
    - Report
    - Multi-page document
    - PDF generation

### Design Theme

- Gray/slate accent (#64748b) - Print theme
- Dark mode default
- Light mode support

### GitHub Actions

```yaml
# .github/workflows/deploy-website.yml
name: Deploy Website

on:
  push:
    branches: [main]
    paths:
      - 'website/**'
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: website/package-lock.json
      - run: cd website && npm ci
      - run: cd website && npm run build
      - run: echo "printkit.oxog.dev" > website/dist/CNAME
      - uses: actions/configure-pages@v4
      - uses: actions/upload-pages-artifact@v3
        with:
          path: website/dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - uses: actions/deploy-pages@v4
        id: deployment
```

---

## README.md

````markdown
# PrintKit

<div align="center">
  <img src="website/public/logo.svg" alt="PrintKit" width="120" />
  <h3>Zero-dependency print management with preview and PDF export</h3>
  <p>
    <a href="https://printkit.oxog.dev">Documentation</a> •
    <a href="https://printkit.oxog.dev/docs/getting-started">Getting Started</a> •
    <a href="https://printkit.oxog.dev/examples">Examples</a>
  </p>
</div>

<div align="center">

[![npm version](https://img.shields.io/npm/v/@oxog/printkit.svg)](https://www.npmjs.com/package/@oxog/printkit)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@oxog/printkit)](https://bundlephobia.com/package/@oxog/printkit)
[![license](https://img.shields.io/npm/l/@oxog/printkit.svg)](LICENSE)

</div>

---

## Features

- 🖨️ **Print Anything** - Elements, HTML, URLs, images
- 👁️ **Print Preview** - Modal with zoom & navigation
- 📄 **PDF Export** - Download, blob, base64
- 📐 **Page Sizes** - A4, Letter, custom
- 📏 **Margins** - Flexible margin control
- 🔖 **Headers/Footers** - With placeholders
- 📑 **Page Breaks** - Fine-grained control
- 🎨 **Custom Styles** - Inject or copy
- 📋 **Print Queue** - Batch printing
- 🔧 **Utilities** - JSON, tables, helpers
- ⚛️ **React** - Hooks & components
- 📦 **Zero Dependencies**
- ⚡ **< 4KB** - Tiny bundle

## Installation

```bash
npm install @oxog/printkit
```

## Quick Start

```typescript
import { createPrinter } from '@oxog/printkit'

const printer = createPrinter()

await printer.print('#invoice', {
  title: 'Invoice #12345',
  pageSize: 'A4',
  header: 'My Company',
  footer: 'Page {page} of {pages}',
})
```

## React

```tsx
import { usePrint, PrintButton } from '@oxog/printkit/react'

function Invoice() {
  const ref = useRef(null)
  const { print } = usePrint()
  
  return (
    <>
      <button onClick={() => print(ref.current)}>Print</button>
      <div ref={ref}>{/* content */}</div>
    </>
  )
}
```

## Documentation

Visit [printkit.oxog.dev](https://printkit.oxog.dev) for full documentation.

## License

MIT © [Ersin KOÇ](https://github.com/ersinkoc)
````

---

## IMPLEMENTATION CHECKLIST

### Before Implementation
- [ ] Create SPECIFICATION.md
- [ ] Create IMPLEMENTATION.md
- [ ] Create TASKS.md

### Core
- [ ] Printer class
- [ ] PrintPreview class
- [ ] PDFExporter class
- [ ] PrintQueue class

### Print Methods
- [ ] Print element
- [ ] Print HTML
- [ ] Print URL
- [ ] Print image(s)
- [ ] Print JSON
- [ ] Print table

### Layout
- [ ] Page sizes
- [ ] Margins
- [ ] Headers & footers
- [ ] Page breaks

### Styling
- [ ] Style injection
- [ ] Copy page styles
- [ ] Print classes

### React Adapter
- [ ] PrintProvider
- [ ] usePrint
- [ ] usePrintPreview
- [ ] usePDF
- [ ] Printable
- [ ] PrintButton
- [ ] PrintPreview
- [ ] PageBreak
- [ ] PrintOnly / NoPrint

### Testing
- [ ] 100% coverage
- [ ] All tests passing

### Website
- [ ] React + Vite setup
- [ ] All pages
- [ ] Interactive examples
- [ ] GitHub Actions

---

## BEGIN IMPLEMENTATION

Start by creating SPECIFICATION.md with the complete package specification. Then proceed with IMPLEMENTATION.md and TASKS.md before writing any actual code.

Remember: This package will be published to NPM. It must be production-ready, zero-dependency, fully tested, and professionally documented.

**Date: 2025-12-29**
**Author: Ersin KOÇ**
**Repository: github.com/ersinkoc/printkit**
**Website: printkit.oxog.dev**
