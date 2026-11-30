import { useState, useCallback, useRef, useEffect } from 'react'
import type { PrintOptions, PrintTarget, Printer } from '../../../types'
import { createPrinter } from '../../../core/printer'
import { mergeOptions } from '../../../core/config'
import { PrintError } from '../../../errors'
import { usePrintContextOptional } from '../context'

/**
 * usePrint hook result
 */
export interface UsePrintResult {
  /**
   * Print function
   */
  print: (target: PrintTarget, options?: PrintOptions) => Promise<void>
  /**
   * Print HTML string
   */
  printHTML: (html: string, options?: PrintOptions) => Promise<void>
  /**
   * Print URL content
   */
  printURL: (url: string, options?: PrintOptions) => Promise<void>
  /**
   * Whether a print operation is in progress
   */
  isPrinting: boolean
  /**
   * Error from the last print operation
   */
  error: PrintError | null
  /**
   * Clear the error state
   */
  clearError: () => void
}

/**
 * Hook for printing
 */
export function usePrint(options?: PrintOptions): UsePrintResult {
  const context = usePrintContextOptional()
  const [isPrinting, setIsPrinting] = useState(false)
  const [error, setError] = useState<PrintError | null>(null)
  const printerRef = useRef<Printer | null>(null)

  // Latest context + hook options, read at call time. They are merged per call
  // instead of being pushed into the printer on every render (which appended
  // `styles`/`styleSheets` again on each render).
  const optionsRef = useRef<PrintOptions>({})
  optionsRef.current = mergeOptions(context?.defaultOptions ?? {}, options)

  // Initialize printer
  useEffect(() => {
    printerRef.current = createPrinter()
    return () => {
      printerRef.current?.destroy()
      printerRef.current = null
    }
  }, [])

  const print = useCallback(
    async (target: PrintTarget, printOptions?: PrintOptions) => {
      if (!printerRef.current) {
        setError(new PrintError('PRINT_NOT_SUPPORTED', 'Printer not initialized'))
        return
      }

      setIsPrinting(true)
      setError(null)

      try {
        await printerRef.current.print(target, mergeOptions(optionsRef.current, printOptions))
      } catch (e) {
        const printError =
          e instanceof PrintError
            ? e
            : new PrintError('UNKNOWN', e instanceof Error ? e.message : 'Unknown error')
        setError(printError)
        throw printError
      } finally {
        setIsPrinting(false)
      }
    },
    []
  )

  const printHTML = useCallback(
    async (html: string, printOptions?: PrintOptions) => {
      if (!printerRef.current) {
        setError(new PrintError('PRINT_NOT_SUPPORTED', 'Printer not initialized'))
        return
      }

      setIsPrinting(true)
      setError(null)

      try {
        await printerRef.current.printHTML(html, mergeOptions(optionsRef.current, printOptions))
      } catch (e) {
        const printError =
          e instanceof PrintError
            ? e
            : new PrintError('UNKNOWN', e instanceof Error ? e.message : 'Unknown error')
        setError(printError)
        throw printError
      } finally {
        setIsPrinting(false)
      }
    },
    []
  )

  const printURL = useCallback(
    async (url: string, printOptions?: PrintOptions) => {
      if (!printerRef.current) {
        setError(new PrintError('PRINT_NOT_SUPPORTED', 'Printer not initialized'))
        return
      }

      setIsPrinting(true)
      setError(null)

      try {
        await printerRef.current.printURL(url, mergeOptions(optionsRef.current, printOptions))
      } catch (e) {
        const printError =
          e instanceof PrintError
            ? e
            : new PrintError('UNKNOWN', e instanceof Error ? e.message : 'Unknown error')
        setError(printError)
        throw printError
      } finally {
        setIsPrinting(false)
      }
    },
    []
  )

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    print,
    printHTML,
    printURL,
    isPrinting,
    error,
    clearError,
  }
}
