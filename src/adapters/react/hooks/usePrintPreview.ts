import { useState, useCallback, useRef, useEffect } from 'react'
import type { RefObject } from 'react'
import type { PreviewOptions, PrintPreview as IPrintPreview } from '../../../types'
import { createPrintPreview } from '../../../core/preview'
import { usePrintContextOptional } from '../context'

/**
 * usePrintPreview hook result
 */
export interface UsePrintPreviewResult {
  /**
   * Open the preview modal
   */
  open: () => void
  /**
   * Close the preview modal
   */
  close: () => void
  /**
   * Whether the preview is open
   */
  isOpen: boolean
  /**
   * Print from the preview
   */
  print: () => Promise<void>
  /**
   * Download from the preview
   */
  download: (filename?: string) => Promise<void>
  /**
   * Current page number
   */
  currentPage: number
  /**
   * Total number of pages
   */
  totalPages: number
  /**
   * Current zoom level
   */
  zoom: number
  /**
   * Set the zoom level
   */
  setZoom: (level: number) => void
  /**
   * Zoom in
   */
  zoomIn: () => void
  /**
   * Zoom out
   */
  zoomOut: () => void
  /**
   * Reset zoom to 100%
   */
  resetZoom: () => void
  /**
   * Go to next page
   */
  nextPage: () => void
  /**
   * Go to previous page
   */
  prevPage: () => void
  /**
   * Go to a specific page
   */
  goToPage: (page: number) => void
}

/**
 * Hook for print preview functionality
 */
export function usePrintPreview(
  ref: RefObject<HTMLElement | null>,
  options?: PreviewOptions
): UsePrintPreviewResult {
  const context = usePrintContextOptional()
  const [isOpen, setIsOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [zoom, setZoomState] = useState(100)
  const previewRef = useRef<IPrintPreview | null>(null)

  // Latest context + hook options, read when the preview is opened
  const optionsRef = useRef<PreviewOptions>({})
  optionsRef.current = { ...context?.defaultOptions, ...options }

  // Create preview when needed
  const createPreviewInstance = useCallback(() => {
    if (!ref.current) return null

    if (previewRef.current) {
      previewRef.current.destroy()
    }

    const mergedOptions = optionsRef.current
    const preview = createPrintPreview(ref.current, {
      ...mergedOptions,
      onClose: () => {
        setIsOpen(false)
        mergedOptions.onClose?.()
      },
    })

    previewRef.current = preview
    return preview
  }, [ref])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      previewRef.current?.destroy()
      previewRef.current = null
    }
  }, [])

  const open = useCallback(() => {
    const preview = createPreviewInstance()
    if (preview) {
      preview.open()
      setIsOpen(true)
      setCurrentPage(preview.getCurrentPage())
      setTotalPages(preview.getTotalPages())
      setZoomState(preview.getZoom())
    }
  }, [createPreviewInstance])

  const close = useCallback(() => {
    previewRef.current?.close()
    setIsOpen(false)
  }, [])

  const print = useCallback(async () => {
    await previewRef.current?.print()
  }, [])

  const download = useCallback(async (filename?: string) => {
    await previewRef.current?.download(filename)
  }, [])

  const setZoom = useCallback((level: number) => {
    previewRef.current?.setZoom(level)
    setZoomState(level)
  }, [])

  const zoomIn = useCallback(() => {
    previewRef.current?.zoomIn()
    if (previewRef.current) {
      setZoomState(previewRef.current.getZoom())
    }
  }, [])

  const zoomOut = useCallback(() => {
    previewRef.current?.zoomOut()
    if (previewRef.current) {
      setZoomState(previewRef.current.getZoom())
    }
  }, [])

  const resetZoom = useCallback(() => {
    previewRef.current?.resetZoom()
    setZoomState(100)
  }, [])

  const nextPage = useCallback(() => {
    previewRef.current?.nextPage()
    if (previewRef.current) {
      setCurrentPage(previewRef.current.getCurrentPage())
    }
  }, [])

  const prevPage = useCallback(() => {
    previewRef.current?.prevPage()
    if (previewRef.current) {
      setCurrentPage(previewRef.current.getCurrentPage())
    }
  }, [])

  const goToPage = useCallback((page: number) => {
    previewRef.current?.goToPage(page)
    if (previewRef.current) {
      setCurrentPage(previewRef.current.getCurrentPage())
    }
  }, [])

  return {
    open,
    close,
    isOpen,
    print,
    download,
    currentPage,
    totalPages,
    zoom,
    setZoom,
    zoomIn,
    zoomOut,
    resetZoom,
    nextPage,
    prevPage,
    goToPage,
  }
}
