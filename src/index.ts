// ============ FACTORY FUNCTIONS ============
export { createPrinter, getDefaultPrinter } from './core/printer'
export { createPrintPreview } from './core/preview'
export { createPDFExporter } from './core/pdf-exporter'
export { createPrintQueue } from './core/queue'

// ============ UTILITY FUNCTIONS ============
// Detection
export { isPrintSupported, isPDFSupported, isBrowser } from './utils/detect'

// DOM utilities
export {
  resolveElement,
  resolveElements,
  cloneElement,
  sanitizeHTML,
  waitForImages,
} from './utils/dom'

// Style utilities
export {
  injectPrintStyles,
  removePrintStyles,
  removeAllPrintStyles,
  buildStyleTag,
  combineStyles,
} from './styles/inject'

export { copyPageStyles, getComputedStylesCSS } from './styles/copy'

export {
  getDefaultPrintStyles,
  getBaseDocumentStyles,
  getAllDefaultStyles,
} from './styles/default'

// Layout utilities
export { getPageDimensions, getPagePixelDimensions, PAGE_SIZES } from './layout/page-size'

export { normalizeMargins, getMarginsInPixels } from './layout/margins'

export {
  renderHeaderFooter,
  createPageInfo,
  replacePlaceholders,
} from './layout/header-footer'

export { calculatePages } from './layout/page-break'

// Page break helpers
export {
  pageBreak,
  avoidBreak,
  breakBefore,
  breakAfter,
} from './layout/page-break'

// ============ CONSTANTS ============
// CSS Classes
export {
  PRINT_HIDE_CLASS,
  PRINT_ONLY_CLASS,
} from './styles/default'

export {
  BREAK_BEFORE_CLASS,
  BREAK_AFTER_CLASS,
  AVOID_BREAK_CLASS,
} from './layout/page-break'

// ============ ERRORS ============
export { PrintError, createPrintError, isPrintError, wrapError } from './errors'

// ============ TYPES ============
export type {
  // Page types
  PageSize,
  PageSizeName,
  CustomSize,
  Orientation,
  Dimensions,
  
  // Margin types
  MarginOptions,
  
  // Page info types
  PageInfo,
  HeaderFooterFn,
  
  // Print options
  PrintOptions,
  PrintTarget,
  
  // Printer interface
  Printer,
  
  // Preview types
  PreviewOptions,
  ModalOptions,
  ToolbarOptions,
  PrintPreview,
  
  // PDF types
  PDFOptions,
  PDFMetadata,
  PDFExporter,
  
  // Queue types
  PrintJob,
  NewPrintJob,
  JobPriority,
  JobStatus,
  PrintQueue,
  QueueEvent,
  QueueEventHandler,
  
  // Table types
  TableData,
  PrintTableOptions,
  
  // JSON types
  PrintJSONOptions,
  
  // Format options
  FormatOptions,
  PageOptions,
  
  // Error types
  PrintErrorCode,
  PrintError as PrintErrorType,
  
  // Internal types
  PrintDocument,
} from './types'
