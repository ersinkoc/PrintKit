// ============ PAGE SIZE ============

export type PageSizeName = 'A3' | 'A4' | 'A5' | 'Letter' | 'Legal' | 'Tabloid'

export interface CustomSize {
  width: number | string
  height: number | string
}

export type PageSize = PageSizeName | CustomSize

export type Orientation = 'portrait' | 'landscape'

// ============ MARGINS ============

export interface MarginOptions {
  top?: number | string | undefined
  right?: number | string | undefined
  bottom?: number | string | undefined
  left?: number | string | undefined
}

// ============ PAGE INFO ============

export interface PageInfo {
  pageNumber: number
  totalPages: number
  title: string
  date: Date
}

export type HeaderFooterFn = (info: PageInfo) => string

// ============ PRINT OPTIONS ============

export interface PrintOptions {
  // Document settings
  title?: string | undefined
  pageSize?: PageSize | undefined
  orientation?: Orientation | undefined

  // Margins
  margin?: number | string | MarginOptions | undefined

  // Headers & footers
  /**
   * Header template (HTML string with `{title}`, `{date}`, `{time}`, `{page}`
   * and `{pages}` placeholders) or a function returning HTML.
   *
   * When printing, a string with `{page}`/`{pages}` is shown on every page
   * with the real numbers through CSS `@page` margin boxes (as text) in
   * browsers that support them (Chromium 131+). In other browsers, and for
   * templates without those placeholders or function templates, the header
   * is printed once at the top of the document; `{page}`/`{pages}` are left
   * empty and function templates receive page 1 of 1.
   *
   * PDF export draws it on every page with the real page number and count.
   */
  header?: string | HeaderFooterFn | undefined
  /** Footer template, see `header`. */
  footer?: string | HeaderFooterFn | undefined

  // Styling
  styles?: string | string[] | undefined
  styleSheets?: string[] | undefined
  copyStyles?: boolean | undefined

  // Page breaks
  pageBreakBefore?: string | undefined
  pageBreakAfter?: string | undefined
  avoidBreakInside?: string | undefined

  // Behavior
  removeAfterPrint?: boolean | undefined
  /** Print background colours and images (default true); false removes them from every element */
  printBackground?: boolean | undefined

  // Callbacks
  onBeforePrint?: (() => void | Promise<void>) | undefined
  onAfterPrint?: (() => void) | undefined
  onError?: ((error: PrintError) => void) | undefined
}

// ============ PRINT TARGET ============

export type PrintTarget = HTMLElement | string | HTMLElement[] | string[]

// ============ PRINTER INTERFACE ============

export interface Printer {
  // Print methods
  print(target: PrintTarget, options?: PrintOptions): Promise<void>
  printHTML(html: string, options?: PrintOptions): Promise<void>
  printURL(url: string, options?: PrintOptions): Promise<void>
  printImage(
    src: string | HTMLImageElement,
    options?: PrintOptions | undefined
  ): Promise<void>
  printImages(
    sources: (string | HTMLImageElement)[],
    options?: PrintOptions | undefined
  ): Promise<void>
  printJSON(data: unknown, options?: PrintJSONOptions): Promise<void>
  printTable(data: TableData, options?: PrintTableOptions): Promise<void>

  // Configuration
  setDefaultOptions(options: PrintOptions): void
  getDefaultOptions(): PrintOptions

  // Cleanup
  destroy(): void
}

// ============ PREVIEW OPTIONS ============

export interface PreviewOptions extends PrintOptions {
  modal?: ModalOptions | undefined
  toolbar?: ToolbarOptions | undefined
  onPrint?: (() => void) | undefined
  onDownload?: (() => void) | undefined
  onClose?: (() => void) | undefined
}

export interface ModalOptions {
  width?: string | number | undefined
  height?: string | number | undefined
  showToolbar?: boolean | undefined
  showPageNumbers?: boolean | undefined
  zoom?: number | undefined
  className?: string | undefined
}

export interface ToolbarOptions {
  print?: boolean | undefined
  download?: boolean | undefined
  zoom?: boolean | undefined
  navigation?: boolean | undefined
  close?: boolean | undefined
}

// ============ PREVIEW INTERFACE ============

export interface PrintPreview {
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

export interface PDFOptions extends PrintOptions {
  quality?: number | undefined
  scale?: number | undefined
  metadata?: PDFMetadata | undefined
  onProgress?: ((progress: number) => void) | undefined
}

export interface PDFMetadata {
  title?: string | undefined
  author?: string | undefined
  subject?: string | undefined
  keywords?: string[] | undefined
  creator?: string | undefined
  creationDate?: Date | undefined
}

// ============ PDF EXPORTER INTERFACE ============

export interface PDFExporter {
  toBlob(target: PrintTarget, options?: PDFOptions): Promise<Blob>
  toBase64(target: PrintTarget, options?: PDFOptions): Promise<string>
  toDataURL(target: PrintTarget, options?: PDFOptions): Promise<string>
  download(
    target: PrintTarget,
    filename: string,
    options?: PDFOptions | undefined
  ): Promise<void>
  downloadHTML(
    html: string,
    filename: string,
    options?: PDFOptions | undefined
  ): Promise<void>
}

// ============ PRINT JOB ============

export type JobPriority = 'low' | 'normal' | 'high'
export type JobStatus = 'pending' | 'printing' | 'completed' | 'failed'

export interface PrintJob {
  id: string
  content: PrintTarget
  options?: PrintOptions | undefined
  priority?: JobPriority | undefined
  /** Number of automatic retries after a failed attempt (default 0) */
  retries?: number | undefined
  /** Number of attempts made so far */
  attempts?: number | undefined
  status: JobStatus
  error?: Error | undefined
  createdAt: Date
  completedAt?: Date | undefined
}

export type NewPrintJob = Omit<PrintJob, 'id' | 'status' | 'createdAt' | 'attempts'>

// ============ QUEUE EVENTS ============

export type QueueEvent =
  | 'jobStart'
  | 'jobComplete'
  | 'jobError'
  | 'queueComplete'
  | 'queuePause'
  | 'queueResume'

export type QueueEventHandler<E extends QueueEvent> = E extends 'jobError'
  ? (job: PrintJob, error: Error) => void
  : E extends 'jobStart' | 'jobComplete'
    ? (job: PrintJob) => void
    : () => void

// ============ PRINT QUEUE INTERFACE ============

export interface PrintQueue {
  add(job: NewPrintJob): string
  remove(jobId: string): boolean
  /** Puts a failed job back in the queue; returns false if it is not a failed job */
  retry(jobId: string): boolean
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

// ============ TABLE DATA ============

export interface TableData {
  headers: string[]
  rows: (string | number)[][]
  caption?: string | undefined
}

export interface PrintTableOptions extends PrintOptions {
  tableStyles?: string | undefined
  headerStyles?: string | undefined
  cellStyles?: string | undefined
  stripedRows?: boolean | undefined
  bordered?: boolean | undefined
}

// ============ JSON OPTIONS ============

export interface PrintJSONOptions extends PrintOptions {
  indent?: number | undefined
  syntaxHighlight?: boolean | undefined
  /**
   * @deprecated Has no effect: printed output cannot be collapsed. Accepted
   * for compatibility and will be removed in the next major version.
   */
  collapsible?: boolean | undefined
}

// ============ FORMAT OPTIONS ============

export interface FormatOptions {
  removeScripts?: boolean | undefined
  removeInputs?: boolean | undefined
  inlineStyles?: boolean | undefined
  removeHidden?: boolean | undefined
}

// ============ PAGE OPTIONS ============

export interface PageOptions {
  pageSize?: PageSize | undefined
  margin?: number | string | MarginOptions | undefined
  orientation?: Orientation | undefined
}

// ============ ERROR ============

export type PrintErrorCode =
  | 'PRINT_NOT_SUPPORTED'
  | 'ELEMENT_NOT_FOUND'
  | 'IFRAME_LOAD_FAILED'
  | 'PDF_EXPORT_FAILED'
  | 'STYLE_LOAD_FAILED'
  | 'CANCELLED'
  | 'UNKNOWN'

export interface PrintError extends Error {
  code: PrintErrorCode
  target?: PrintTarget | undefined
}

// ============ DIMENSIONS ============

export interface Dimensions {
  width: string
  height: string
}

// ============ INTERNAL TYPES ============

export interface PrintDocument {
  content: string
  styles: string
  header?: string | undefined
  footer?: string | undefined
  pageSize: Dimensions
  margins: Required<MarginOptions>
  title: string
}
