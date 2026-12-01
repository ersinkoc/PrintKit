import type React from 'react'
import { useState, useMemo, useCallback } from 'react'
import type { ReactNode } from 'react'
import type { PrintOptions } from '../../types'
import { PrintContext, type PrintContextValue } from './context'

/**
 * PrintProvider props
 */
export interface PrintProviderProps {
  /**
   * Default print options for all print operations
   */
  defaultOptions?: PrintOptions
  /**
   * Child components
   */
  children: ReactNode
}

/**
 * Provider component for print functionality
 */
export function PrintProvider({
  defaultOptions: initialOptions,
  children,
}: PrintProviderProps): React.JSX.Element {
  const [defaultOptions, setDefaultOptionsState] = useState<PrintOptions>(
    initialOptions ?? {}
  )

  const setDefaultOptions = useCallback((options: PrintOptions) => {
    setDefaultOptionsState((prev) => ({ ...prev, ...options }))
  }, [])

  const value = useMemo<PrintContextValue>(
    () => ({
      defaultOptions,
      setDefaultOptions,
    }),
    [defaultOptions, setDefaultOptions]
  )

  return (
    <PrintContext.Provider value={value}>
      {children}
    </PrintContext.Provider>
  )
}
