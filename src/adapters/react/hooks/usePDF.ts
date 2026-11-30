import { useState, useCallback, useRef, useEffect } from 'react'
import type { PDFOptions, PrintTarget, PDFExporter } from '../../../types'
import { createPDFExporter } from '../../../core/pdf-exporter'
import { PrintError } from '../../../errors'
import { usePrintContextOptional } from '../context'

/**
 * usePDF hook result
 */
export interface UsePDFResult {
  /**
   * Download target as PDF
   */
  download: (target: PrintTarget, filename: string, options?: PDFOptions) => Promise<void>
  /**
   * Convert target to Blob
   */
  toBlob: (target: PrintTarget, options?: PDFOptions) => Promise<Blob>
  /**
   * Convert target to base64 string
   */
  toBase64: (target: PrintTarget, options?: PDFOptions) => Promise<string>
  /**
   * Convert target to data URL
   */
  toDataURL: (target: PrintTarget, options?: PDFOptions) => Promise<string>
  /**
   * Whether an export operation is in progress
   */
  isExporting: boolean
  /**
   * Progress percentage (0-100)
   */
  progress: number
  /**
   * Error from the last export operation
   */
  error: PrintError | null
  /**
   * Clear the error state
   */
  clearError: () => void
}

/**
 * Hook for PDF export functionality
 */
export function usePDF(options?: PDFOptions): UsePDFResult {
  const context = usePrintContextOptional()
  const [isExporting, setIsExporting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<PrintError | null>(null)
  const exporterRef = useRef<PDFExporter | null>(null)

  // Latest context + hook options, read when an export starts
  const optionsRef = useRef<PDFOptions>({})
  optionsRef.current = { ...context?.defaultOptions, ...options }

  // Initialize exporter
  useEffect(() => {
    exporterRef.current = createPDFExporter()
    return () => {
      exporterRef.current = null
    }
  }, [])

  const run = useCallback(
    async <T,>(
      exportFn: (exporter: PDFExporter, options: PDFOptions) => Promise<T>,
      callOptions?: PDFOptions
    ): Promise<T> => {
      const exporter = exporterRef.current
      if (!exporter) {
        const notReady = new PrintError('PDF_EXPORT_FAILED', 'PDF exporter not initialized')
        setError(notReady)
        throw notReady
      }

      setIsExporting(true)
      setProgress(0)
      setError(null)

      const hookOptions = optionsRef.current
      const finalOptions: PDFOptions = {
        ...hookOptions,
        ...callOptions,
        onProgress: (p) => {
          setProgress(p)
          hookOptions.onProgress?.(p)
          if (callOptions?.onProgress !== hookOptions.onProgress) {
            callOptions?.onProgress?.(p)
          }
        },
      }

      try {
        const result = await exportFn(exporter, finalOptions)
        setProgress(100)
        return result
      } catch (e) {
        const exportError =
          e instanceof PrintError
            ? e
            : new PrintError('PDF_EXPORT_FAILED', e instanceof Error ? e.message : 'Unknown error')
        setError(exportError)
        throw exportError
      } finally {
        setIsExporting(false)
      }
    },
    []
  )

  const download = useCallback(
    (target: PrintTarget, filename: string, pdfOptions?: PDFOptions) =>
      run((exporter, opts) => exporter.download(target, filename, opts), pdfOptions),
    [run]
  )

  const toBlob = useCallback(
    (target: PrintTarget, pdfOptions?: PDFOptions) =>
      run((exporter, opts) => exporter.toBlob(target, opts), pdfOptions),
    [run]
  )

  const toBase64 = useCallback(
    (target: PrintTarget, pdfOptions?: PDFOptions) =>
      run((exporter, opts) => exporter.toBase64(target, opts), pdfOptions),
    [run]
  )

  const toDataURL = useCallback(
    (target: PrintTarget, pdfOptions?: PDFOptions) =>
      run((exporter, opts) => exporter.toDataURL(target, opts), pdfOptions),
    [run]
  )

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    download,
    toBlob,
    toBase64,
    toDataURL,
    isExporting,
    progress,
    error,
    clearError,
  }
}
