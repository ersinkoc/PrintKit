import { CodeBlock } from '../../components/CodeBlock'

export function APIReference() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">API Reference</h1>
      <p className="text-slate-400 mb-8">
        Complete reference for all PrintKit functions, types, and interfaces.
      </p>

      {/* Table of Contents */}
      <nav className="mb-12 p-4 bg-slate-800/50 rounded-lg">
        <h2 className="text-lg font-semibold text-white mb-3">Contents</h2>
        <ul className="space-y-2 text-slate-400">
          <li><a href="#factory-functions" className="hover:text-white">Factory Functions</a></li>
          <li><a href="#printer" className="hover:text-white">Printer Interface</a></li>
          <li><a href="#print-preview" className="hover:text-white">PrintPreview Interface</a></li>
          <li><a href="#pdf-exporter" className="hover:text-white">PDFExporter Interface</a></li>
          <li><a href="#print-queue" className="hover:text-white">PrintQueue Interface</a></li>
          <li><a href="#options" className="hover:text-white">Options & Types</a></li>
        </ul>
      </nav>

      {/* Factory Functions */}
      <section id="factory-functions" className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Factory Functions</h2>

        <div className="space-y-6">
          <div className="p-4 bg-slate-800/50 rounded-lg">
            <h3 className="text-lg font-medium text-white mb-2">createPrinter</h3>
            <p className="text-slate-400 mb-3">Creates a new Printer instance.</p>
            <CodeBlock 
              code={`function createPrinter(defaultOptions?: PrintOptions): Printer

// Example
const printer = createPrinter({
  pageSize: 'A4',
  copyStyles: true,
})`}
              language="typescript"
            />
          </div>

          <div className="p-4 bg-slate-800/50 rounded-lg">
            <h3 className="text-lg font-medium text-white mb-2">createPrintPreview</h3>
            <p className="text-slate-400 mb-3">Creates a print preview controller for a target element.</p>
            <CodeBlock 
              code={`function createPrintPreview(
  target: PrintTarget,
  options?: PreviewOptions
): PrintPreview

// Example
const preview = createPrintPreview('#invoice', {
  modal: { width: '80%', height: '90vh' },
  toolbar: { print: true, download: true },
})`}
              language="typescript"
            />
          </div>

          <div className="p-4 bg-slate-800/50 rounded-lg">
            <h3 className="text-lg font-medium text-white mb-2">createPDFExporter</h3>
            <p className="text-slate-400 mb-3">Creates a PDF exporter instance.</p>
            <CodeBlock 
              code={`function createPDFExporter(): PDFExporter

// Example
const exporter = createPDFExporter()
await exporter.download('#report', 'report.pdf')`}
              language="typescript"
            />
          </div>

          <div className="p-4 bg-slate-800/50 rounded-lg">
            <h3 className="text-lg font-medium text-white mb-2">createPrintQueue</h3>
            <p className="text-slate-400 mb-3">Creates a print queue for managing multiple print jobs.</p>
            <CodeBlock 
              code={`function createPrintQueue(options?: PrintOptions): PrintQueue

// Example
const queue = createPrintQueue({ pageSize: 'A4' })
queue.add({ content: '#doc1' })
queue.add({ content: '#doc2' })
await queue.printAll()`}
              language="typescript"
            />
          </div>
        </div>
      </section>

      {/* Printer Interface */}
      <section id="printer" className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Printer Interface</h2>
        <CodeBlock 
          code={`interface Printer {
  // Print an element or elements by selector or reference
  print(target: PrintTarget, options?: PrintOptions): Promise<void>
  
  // Print raw HTML string
  printHTML(html: string, options?: PrintOptions): Promise<void>
  
  // Print content from a URL
  printURL(url: string, options?: PrintOptions): Promise<void>
  
  // Print a single image
  printImage(src: string | HTMLImageElement, options?: PrintOptions): Promise<void>
  
  // Print multiple images
  printImages(sources: (string | HTMLImageElement)[], options?: PrintOptions): Promise<void>
  
  // Print JSON data with optional syntax highlighting
  printJSON(data: unknown, options?: PrintJSONOptions): Promise<void>
  
  // Print tabular data
  printTable(data: TableData, options?: PrintTableOptions): Promise<void>
  
  // Configuration
  setDefaultOptions(options: PrintOptions): void
  getDefaultOptions(): PrintOptions
  
  // Cleanup
  destroy(): void
}`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">PrintTarget</h3>
        <CodeBlock 
          code={`type PrintTarget = 
  | HTMLElement      // Direct element reference
  | string           // CSS selector
  | HTMLElement[]    // Multiple elements
  | string[]         // Multiple selectors`}
          language="typescript"
        />
      </section>

      {/* PrintPreview Interface */}
      <section id="print-preview" className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">PrintPreview Interface</h2>
        <CodeBlock 
          code={`interface PrintPreview {
  // Open/close the preview modal
  open(): void
  close(): void
  
  // Actions
  print(): Promise<void>
  download(filename?: string): Promise<void>
  
  // Zoom controls
  setZoom(level: number): void
  getZoom(): number
  zoomIn(): void
  zoomOut(): void
  resetZoom(): void
  
  // Page navigation
  nextPage(): void
  prevPage(): void
  goToPage(page: number): void
  getCurrentPage(): number
  getTotalPages(): number
  
  // State
  isOpen(): boolean
  
  // Cleanup
  destroy(): void
}`}
          language="typescript"
        />
      </section>

      {/* PDFExporter Interface */}
      <section id="pdf-exporter" className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">PDFExporter Interface</h2>
        <CodeBlock 
          code={`interface PDFExporter {
  // Export to Blob (for uploading, sharing)
  toBlob(target: PrintTarget, options?: PDFOptions): Promise<Blob>
  
  // Export to Base64 string
  toBase64(target: PrintTarget, options?: PDFOptions): Promise<string>
  
  // Export to Data URL
  toDataURL(target: PrintTarget, options?: PDFOptions): Promise<string>
  
  // Download PDF file from element
  download(target: PrintTarget, filename: string, options?: PDFOptions): Promise<void>
  
  // Download PDF file from HTML string
  downloadHTML(html: string, filename: string, options?: PDFOptions): Promise<void>
}`}
          language="typescript"
        />
      </section>

      {/* PrintQueue Interface */}
      <section id="print-queue" className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">PrintQueue Interface</h2>
        <CodeBlock 
          code={`interface PrintQueue {
  // Job management
  add(job: NewPrintJob): string        // Returns job ID
  remove(jobId: string): boolean
  clear(): void
  
  // Job queries
  getJob(jobId: string): PrintJob | undefined
  getJobs(): PrintJob[]
  getPendingJobs(): PrintJob[]
  
  // Execution
  printNext(): Promise<void>
  printAll(): Promise<void>
  pause(): void
  resume(): void
  
  // Events
  on<E extends QueueEvent>(event: E, handler: QueueEventHandler<E>): () => void
  off<E extends QueueEvent>(event: E, handler: QueueEventHandler<E>): void
  
  // Cleanup
  destroy(): void
}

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

type QueueEvent = 
  | 'jobStart' 
  | 'jobComplete' 
  | 'jobError' 
  | 'queueComplete' 
  | 'queuePause' 
  | 'queueResume'`}
          language="typescript"
        />
      </section>

      {/* Options & Types */}
      <section id="options" className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Options & Types</h2>

        <h3 className="text-xl font-medium text-white mb-3">PrintOptions</h3>
        <CodeBlock 
          code={`interface PrintOptions {
  // Document settings
  title?: string
  pageSize?: PageSize
  orientation?: 'portrait' | 'landscape'
  
  // Margins (number = mm, string = CSS unit)
  margin?: number | MarginOptions
  
  // Headers & footers
  header?: string | HeaderFooterFn
  footer?: string | HeaderFooterFn
  
  // Styling
  styles?: string | string[]
  styleSheets?: string[]
  copyStyles?: boolean
  
  // Page breaks
  pageBreakBefore?: string    // CSS selector
  pageBreakAfter?: string     // CSS selector
  avoidBreakInside?: string   // CSS selector
  
  // Behavior
  removeAfterPrint?: boolean
  printBackground?: boolean
  
  // Callbacks
  onBeforePrint?: () => void | Promise<void>
  onAfterPrint?: () => void
  onError?: (error: PrintError) => void
}`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">PageSize</h3>
        <CodeBlock 
          code={`type PageSizeName = 'A3' | 'A4' | 'A5' | 'Letter' | 'Legal' | 'Tabloid'

interface CustomSize {
  width: number | string
  height: number | string
}

type PageSize = PageSizeName | CustomSize`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">MarginOptions</h3>
        <CodeBlock 
          code={`interface MarginOptions {
  top?: number | string
  right?: number | string
  bottom?: number | string
  left?: number | string
}`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">HeaderFooterFn</h3>
        <CodeBlock 
          code={`interface PageInfo {
  pageNumber: number
  totalPages: number
  title: string
  date: Date
}

type HeaderFooterFn = (info: PageInfo) => string`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">PreviewOptions</h3>
        <CodeBlock 
          code={`interface PreviewOptions extends PrintOptions {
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
}`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">PDFOptions</h3>
        <CodeBlock 
          code={`interface PDFOptions extends PrintOptions {
  quality?: number           // 0-1, default 0.92
  scale?: number             // Render scale, default 2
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
}`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">TableData</h3>
        <CodeBlock 
          code={`interface TableData {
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
}`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">PrintJSONOptions</h3>
        <CodeBlock 
          code={`interface PrintJSONOptions extends PrintOptions {
  indent?: number           // Indentation spaces, default 2
  syntaxHighlight?: boolean // Colorize output, default true
  collapsible?: boolean     // Add collapsible sections
}`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">PrintError</h3>
        <CodeBlock 
          code={`interface PrintError extends Error {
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
  | 'UNKNOWN'`}
          language="typescript"
        />
      </section>

      {/* React API */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">React API</h2>

        <h3 className="text-xl font-medium text-white mb-3">Hooks</h3>
        <CodeBlock 
          code={`// Main printing hook
function usePrint(): {
  print: (target: HTMLElement | string, options?: PrintOptions) => Promise<void>
  printHTML: (html: string, options?: PrintOptions) => Promise<void>
  printURL: (url: string, options?: PrintOptions) => Promise<void>
  printImage: (src: string | HTMLImageElement, options?: PrintOptions) => Promise<void>
  printJSON: (data: unknown, options?: PrintJSONOptions) => Promise<void>
  printTable: (data: TableData, options?: PrintTableOptions) => Promise<void>
  isPrinting: boolean
  error: Error | null
}

// Print preview hook
function usePrintPreview(
  target: RefObject<HTMLElement>,
  options?: PreviewOptions
): {
  preview: PrintPreview | null
  isOpen: boolean
  open: () => void
  close: () => void
  print: () => Promise<void>
  download: (filename?: string) => Promise<void>
}

// PDF export hook
function usePDF(): {
  download: (target: HTMLElement, filename: string, options?: PDFOptions) => Promise<void>
  toBlob: (target: HTMLElement, options?: PDFOptions) => Promise<Blob>
  toBase64: (target: HTMLElement, options?: PDFOptions) => Promise<string>
  toDataURL: (target: HTMLElement, options?: PDFOptions) => Promise<string>
  isExporting: boolean
  progress: number
  error: Error | null
}`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">Components</h3>
        <CodeBlock 
          code={`// Provider for shared configuration
<PrintProvider defaultOptions?: PrintOptions>
  {children}
</PrintProvider>

// Marks content as printable
<Printable
  id?: string
  options?: PrintOptions
  ref?: RefObject<HTMLDivElement>
>
  {children}
</Printable>

// Print button (works inside Printable or with target)
<PrintButton
  target?: RefObject<HTMLElement> | string
  options?: PrintOptions
  onBeforePrint?: () => void
  onAfterPrint?: () => void
  className?: string
>
  {children}
</PrintButton>

// Print preview modal
<PrintPreview
  target: RefObject<HTMLElement>
  isOpen: boolean
  onClose: () => void
  options?: PreviewOptions
  toolbar?: ToolbarOptions
/>

// Page break marker
<PageBreak />

// Content only visible when printing
<PrintOnly>{children}</PrintOnly>

// Content hidden when printing
<NoPrint>{children}</NoPrint>`}
          language="tsx"
        />
      </section>
    </div>
  )
}
