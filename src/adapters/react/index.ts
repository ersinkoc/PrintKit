// ============ PROVIDER ============
export { PrintProvider, type PrintProviderProps } from './provider'

// ============ CONTEXT ============
export { PrintContext, usePrintContext, type PrintContextValue } from './context'

// ============ HOOKS ============
export { usePrint, type UsePrintResult } from './hooks/usePrint'
export { usePrintPreview, type UsePrintPreviewResult } from './hooks/usePrintPreview'
export { usePDF, type UsePDFResult } from './hooks/usePDF'

// ============ COMPONENTS ============
export {
  Printable,
  type PrintableProps,
  type PrintableRef,
} from './components/Printable'

export {
  PrintButton,
  type PrintButtonProps,
  type PrintButtonRenderProps,
} from './components/PrintButton'

export {
  PrintPreview,
  type PrintPreviewProps,
} from './components/PrintPreview'

export {
  PageBreak,
  type PageBreakProps,
} from './components/PageBreak'

export {
  PrintOnly,
  type PrintOnlyProps,
} from './components/PrintOnly'

export {
  NoPrint,
  type NoPrintProps,
} from './components/NoPrint'

// ============ RE-EXPORTS FROM MAIN ============
// Re-export commonly used types and utilities
export type {
  PrintOptions,
  PreviewOptions,
  PDFOptions,
  PrintTarget,
  PageSize,
  Orientation,
  TableData,
} from '../../types'

export {
  PRINT_HIDE_CLASS,
  PRINT_ONLY_CLASS,
} from '../../styles/default'

// The same class as `PrintError` from '@oxog/printkit' (shared chunk), so
// `instanceof` works on errors from the hooks whichever entry it is imported from
export { PrintError, isPrintError } from '../../errors'

export {
  BREAK_BEFORE_CLASS,
  BREAK_AFTER_CLASS,
  AVOID_BREAK_CLASS,
} from '../../layout/page-break'
