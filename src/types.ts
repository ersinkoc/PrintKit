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
  top?: number | string
  right?: number | string
  bottom?: number | string
  left?: number | string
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
    options?: PrintOptions
  ): Promise<void>
  printImages(
    sources: (string | HTMLImageElement)[],
    options?: PrintOptions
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
  modal?: ModalOptions
  toolbar?: ToolbarOptions
  onPrint?: () => void
  onDownload?: () => void
  onClose?: () => void
}

export interface ModalOptions {
  width?: string | number
  height?: string | number
  showToolbar?: boolean
  showPageNumbers?: boolean
  zoom?: number
  className?: string
}

export interface ToolbarOptions {
  print?: boolean
  download?: boolean
  zoom?: boolean
  navigation?: boolean
  close?: boolean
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
  quality?: number
  scale?: number
  metadata?: PDFMetadata
  onProgress?: (progress: number) => void
}

export interface PDFMetadata {
  title?: string
  author?: string
  subject?: string
  keywords?: string[]
  creator?: string
  creationDate?: Date
}

// ============ PDF EXPORTER INTERFACE ============

export interface PDFExporter {
  toBlob(target: PrintTarget, options?: PDFOptions): Promise<Blob>
  toBase64(target: PrintTarget, options?: PDFOptions): Promise<string>
  toDataURL(target: PrintTarget, options?: PDFOptions): Promise<string>
  download(
    target: PrintTarget,
    filename: string,
    options?: PDFOptions
  ): Promise<void>
  downloadHTML(
    html: string,
    filename: string,
    options?: PDFOptions
  ): Promise<void>
}

// ============ PRINT JOB ============

export type JobPriority = 'low' | 'normal' | 'high'
export type JobStatus = 'pending' | 'printing' | 'completed' | 'failed'

export interface PrintJob {
  id: string
  content: PrintTarget
  options?: PrintOptions
  priority?: JobPriority
  status: JobStatus
  error?: Error
  createdAt: Date
  completedAt?: Date
}

export type NewPrintJob = Omit<PrintJob, 'id' | 'status' | 'createdAt'>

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
  caption?: string
}

export interface PrintTableOptions extends PrintOptions {
  tableStyles?: string
  headerStyles?: string
  cellStyles?: string
  stripedRows?: boolean
  bordered?: boolean
}

// ============ JSON OPTIONS ============

export interface PrintJSONOptions extends PrintOptions {
  indent?: number
  syntaxHighlight?: boolean
  collapsible?: boolean
}

// ============ FORMAT OPTIONS ============

export interface FormatOptions {
  removeScripts?: boolean
  removeInputs?: boolean
  inlineStyles?: boolean
  removeHidden?: boolean
}

// ============ PAGE OPTIONS ============

export interface PageOptions {
  pageSize?: PageSize
  margin?: number | MarginOptions
  orientation?: Orientation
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
  header?: string
  footer?: string
  pageSize: Dimensions
  margins: Required<MarginOptions>
  title: string
}
