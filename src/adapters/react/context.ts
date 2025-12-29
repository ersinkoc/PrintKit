import { createContext, useContext } from 'react'
import type { PrintOptions } from '../../types'

/**
 * Print context value type
 */
export interface PrintContextValue {
  defaultOptions: PrintOptions
  setDefaultOptions: (options: PrintOptions) => void
}

/**
 * Print context
 */
export const PrintContext = createContext<PrintContextValue | null>(null)

/**
 * Hook to access print context
 */
export function usePrintContext(): PrintContextValue {
  const context = useContext(PrintContext)
  if (!context) {
    throw new Error('usePrintContext must be used within a PrintProvider')
  }
  return context
}

/**
 * Hook to optionally access print context (returns null if not in provider)
 */
export function usePrintContextOptional(): PrintContextValue | null {
  return useContext(PrintContext)
}
