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

  // Merge context options with provided options
  const mergedOptions: PDFOptions = {
    ...context?.defaultOptions,
    ...options,
  }

  // Initialize exporter
  useEffect(() => {
    exporterRef.current = createPDFExporter()
    return () => {
      exporterRef.current = null
    }
  }, [])

  const download = useCallback(
    async (target: PrintTarget, filename: string, pdfOptions?: PDFOptions) => {
      if (!exporterRef.current) {
        setError(new PrintError('PDF_EXPORT_FAILED', 'PDF exporter not initialized'))
        return
      }

      setIsExporting(true)
      setProgress(0)
      setError(null)

      const finalOptions: PDFOptions = {
        ...mergedOptions,
        ...pdfOptions,
        onProgress: (p) => {
          setProgress(p)
          pdfOptions?.onProgress?.(p)
          mergedOptions.onProgress?.(p)
        },
      }

      try {
        await exporterRef.current.download(target, filename, finalOptions)
        setProgress(100)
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
    [mergedOptions]
  )

  const toBlob = useCallback(
    async (target: PrintTarget, pdfOptions?: PDFOptions) => {
      if (!exporterRef.current) {
        throw new PrintError('PDF_EXPORT_FAILED', 'PDF exporter not initialized')
      }

      setIsExporting(true)
      setProgress(0)
      setError(null)

      const finalOptions: PDFOptions = {
        ...mergedOptions,
        ...pdfOptions,
        onProgress: (p) => {
          setProgress(p)
          pdfOptions?.onProgress?.(p)
          mergedOptions.onProgress?.(p)
        },
      }

      try {
        const blob = await exporterRef.current.toBlob(target, finalOptions)
        setProgress(100)
        return blob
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
    [mergedOptions]
  )

  const toBase64 = useCallback(
    async (target: PrintTarget, pdfOptions?: PDFOptions) => {
      if (!exporterRef.current) {
        throw new PrintError('PDF_EXPORT_FAILED', 'PDF exporter not initialized')
      }

      setIsExporting(true)
      setProgress(0)
      setError(null)

      const finalOptions: PDFOptions = {
        ...mergedOptions,
        ...pdfOptions,
        onProgress: (p) => {
          setProgress(p)
          pdfOptions?.onProgress?.(p)
          mergedOptions.onProgress?.(p)
        },
      }

      try {
        const base64 = await exporterRef.current.toBase64(target, finalOptions)
        setProgress(100)
        return base64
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
    [mergedOptions]
  )

  const toDataURL = useCallback(
    async (target: PrintTarget, pdfOptions?: PDFOptions) => {
      if (!exporterRef.current) {
        throw new PrintError('PDF_EXPORT_FAILED', 'PDF exporter not initialized')
      }

      setIsExporting(true)
      setProgress(0)
      setError(null)

      const finalOptions: PDFOptions = {
        ...mergedOptions,
        ...pdfOptions,
        onProgress: (p) => {
          setProgress(p)
          pdfOptions?.onProgress?.(p)
          mergedOptions.onProgress?.(p)
        },
      }

      try {
        const dataURL = await exporterRef.current.toDataURL(target, finalOptions)
        setProgress(100)
        return dataURL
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
    [mergedOptions]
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
