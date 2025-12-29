# PrintKit - Package Specification

## Overview

**Package Name:** `@oxog/printkit`
**Version:** 1.0.0
**Author:** Ersin KOC
**License:** MIT
**Repository:** https://github.com/ersinkoc/printkit
**Documentation:** https://printkit.oxog.dev

## Description

PrintKit is a zero-dependency, lightweight print management toolkit for web applications. It provides comprehensive print functionality including element/HTML/URL/image printing, print preview modal with zoom and pagination, PDF export capabilities, and full React integration.

---

## Core Requirements

### 1. Zero Dependencies
- No runtime dependencies allowed
- All functionality implemented from scratch
- Only devDependencies for development/testing/building

### 2. Bundle Size
- Core package: < 4KB minified + gzipped
- With React adapter: < 6KB minified + gzipped
- Fully tree-shakeable

### 3. TypeScript
- Strict mode enabled
- Full type definitions included
- No `any` types except where absolutely necessary

### 4. Test Coverage
- 100% code coverage required
- 100% test success rate
- Unit tests for all modules
- Integration tests for main features

### 5. Browser Support
- Modern browsers (Chrome, Firefox, Safari, Edge)
- ES2020+ target
- No IE11 support

---

## API Specification

### Factory Functions

#### `createPrinter(options?: PrintOptions): Printer`
Creates a new Printer instance with optional default options.

#### `createPrintPreview(target: PrintTarget, options?: PreviewOptions): PrintPreview`
Creates a print preview modal for the specified target.

#### `createPDFExporter(): PDFExporter`
Creates a PDF exporter instance.

#### `createPrintQueue(): PrintQueue`
Creates a print queue for batch printing operations.

---

## Type Definitions

### Page Size Types

```typescript
type PageSize = 'A3' | 'A4' | 'A5' | 'Letter' | 'Legal' | 'Tabloid' | CustomSize

interface CustomSize {
  width: number | string
  height: number | string
}

type Orientation = 'portrait' | 'landscape'
```

### Margin Types

```typescript
interface MarginOptions {
  top?: number | string
  right?: number | string
  bottom?: number | string
  left?: number | string
}
```

### Page Info Types

```typescript
interface PageInfo {
  pageNumber: number
  totalPages: number
  title: string
  date: Date
}

type HeaderFooterFn = (info: PageInfo) => string
```

### Print Options

```typescript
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
```

### Print Target

```typescript
type PrintTarget = HTMLElement | string | HTMLElement[] | string[]
```

### Printer Interface

```typescript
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
```

### Preview Types

```typescript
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
```

### PDF Types

```typescript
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

interface PDFExporter {
  toBlob(target: PrintTarget, options?: PDFOptions): Promise<Blob>
  toBase64(target: PrintTarget, options?: PDFOptions): Promise<string>
  toDataURL(target: PrintTarget, options?: PDFOptions): Promise<string>
  download(target: PrintTarget, filename: string, options?: PDFOptions): Promise<void>
  downloadHTML(html: string, filename: string, options?: PDFOptions): Promise<void>
}
```

### Queue Types

```typescript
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
```

### Table and JSON Types

```typescript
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

interface PrintJSONOptions extends PrintOptions {
  indent?: number
  syntaxHighlight?: boolean
  collapsible?: boolean
}
```

### Error Types

```typescript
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

## Utility Functions

### Detection
- `isPrintSupported(): boolean`
- `isPDFSupported(): boolean`

### Formatting
- `formatForPrint(element: HTMLElement, options?: FormatOptions): HTMLElement`
- `injectPrintStyles(styles: string): string`
- `removePrintStyles(styleId: string): void`

### Page Utilities
- `getPageDimensions(size: PageSize, orientation: Orientation): { width: string; height: string }`
- `calculatePages(element: HTMLElement, options?: PageOptions): number`

### Helpers
- `pageBreak(): HTMLElement`
- `avoidBreak(element: HTMLElement): void`

### Constants
- `PRINT_HIDE_CLASS: string` - 'print-hide'
- `PRINT_ONLY_CLASS: string` - 'print-only'
- `BREAK_BEFORE_CLASS: string` - 'print-break-before'
- `BREAK_AFTER_CLASS: string` - 'print-break-after'
- `AVOID_BREAK_CLASS: string` - 'print-avoid-break'

---

## React Integration

### Provider
```typescript
interface PrintProviderProps {
  defaultOptions?: PrintOptions
  children: React.ReactNode
}
```

### Hooks
- `usePrint(): { print, isPrinting, error }`
- `usePrintPreview(ref, options): { open, close, isOpen, zoom, PreviewModal, ... }`
- `usePDF(): { download, toBlob, toBase64, isExporting, progress, error }`

### Components
- `Printable` - Wrapper for printable content
- `PrintButton` - Button that triggers print
- `PrintPreview` - Preview modal component
- `PageBreak` - Page break element
- `PrintOnly` - Content visible only when printing
- `NoPrint` - Content hidden when printing

---

## Page Size Dimensions

| Size | Portrait (mm) | Landscape (mm) |
|------|--------------|----------------|
| A3 | 297 x 420 | 420 x 297 |
| A4 | 210 x 297 | 297 x 210 |
| A5 | 148 x 210 | 210 x 148 |
| Letter | 216 x 279 | 279 x 216 |
| Legal | 216 x 356 | 356 x 216 |
| Tabloid | 279 x 432 | 432 x 279 |

---

## Default Values

| Option | Default Value |
|--------|---------------|
| pageSize | 'A4' |
| orientation | 'portrait' |
| margin | 10mm |
| copyStyles | true |
| removeAfterPrint | true |
| printBackground | true |
| zoom (preview) | 100 |

---

## CSS Classes

### Print Visibility
```css
@media print {
  .print-hide { display: none !important; }
  .print-only { display: block !important; }
}

@media screen {
  .print-only { display: none !important; }
}
```

### Page Breaks
```css
@media print {
  .print-break-before { page-break-before: always; break-before: page; }
  .print-break-after { page-break-after: always; break-after: page; }
  .print-avoid-break { page-break-inside: avoid; break-inside: avoid; }
}
```

---

## Export Structure

### Main Entry (`@oxog/printkit`)
```typescript
export {
  // Factory functions
  createPrinter,
  createPrintPreview,
  createPDFExporter,
  createPrintQueue,
  
  // Utilities
  isPrintSupported,
  isPDFSupported,
  formatForPrint,
  injectPrintStyles,
  removePrintStyles,
  getPageDimensions,
  calculatePages,
  pageBreak,
  avoidBreak,
  
  // Constants
  PRINT_HIDE_CLASS,
  PRINT_ONLY_CLASS,
  BREAK_BEFORE_CLASS,
  BREAK_AFTER_CLASS,
  AVOID_BREAK_CLASS,
  
  // Types
  type PageSize,
  type Orientation,
  type PrintOptions,
  type PreviewOptions,
  type PDFOptions,
  type PrintTarget,
  type Printer,
  type PrintPreview,
  type PDFExporter,
  type PrintQueue,
  type PrintJob,
  type PrintError,
  // ... and more
}
```

### React Entry (`@oxog/printkit/react`)
```typescript
export {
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
}
```

---

## Build Configuration

### Output Formats
- ESM: `dist/index.mjs`
- CJS: `dist/index.cjs`
- Types: `dist/index.d.ts`
- React ESM: `dist/react.mjs`
- React CJS: `dist/react.cjs`
- React Types: `dist/react.d.ts`

### External Dependencies (React build only)
- `react`
- `react-dom`

---

## Testing Requirements

### Unit Tests
- All core classes and methods
- All utility functions
- Error handling
- Edge cases

### Integration Tests
- Full print workflow
- Preview modal functionality
- PDF export
- React hooks and components

### Test Environment
- Vitest with jsdom
- React Testing Library for React tests
- Canvas mock for PDF tests

---

## Documentation Requirements

### README.md
- Installation
- Quick start
- Basic examples
- API overview
- Links to full documentation

### API Documentation
- Full API reference
- Type definitions
- Examples for each function

### Website
- Getting started guide
- Feature documentation
- Interactive examples
- API reference

---

## Version History

### 1.0.0 (Initial Release)
- Core printing functionality
- Print preview modal
- PDF export
- Print queue
- React integration
- Full documentation
