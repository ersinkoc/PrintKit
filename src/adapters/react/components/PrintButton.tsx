import type React from 'react'
import type { ReactNode, ButtonHTMLAttributes, RefObject } from 'react'
import type { PrintOptions, PrintTarget } from '../../../types'
import { usePrint } from '../hooks/usePrint'
import { PrintError } from '../../../errors'

/**
 * Render prop for PrintButton
 */
export interface PrintButtonRenderProps {
  print: () => Promise<void>
  isPrinting: boolean
  error: PrintError | null
}

/**
 * PrintButton component props
 */
export interface PrintButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children'
> {
  /**
   * Target element or selector to print
   */
  target?: PrintTarget
  /**
   * Reference to the target element
   */
  targetRef?: RefObject<HTMLElement | null>
  /**
   * Print options
   */
  options?: PrintOptions
  /**
   * Button content
   */
  children?: ReactNode
  /**
   * Render prop for custom rendering
   */
  render?: (props: PrintButtonRenderProps) => ReactNode
  /**
   * Callback when print starts
   */
  onPrintStart?: () => void
  /**
   * Callback when print completes
   */
  onPrintComplete?: () => void
  /**
   * Callback when print fails
   */
  onPrintError?: (error: PrintError) => void
}

/**
 * Button component that triggers print
 */
export function PrintButton({
  target,
  targetRef,
  options,
  children = 'Print',
  render,
  onPrintStart,
  onPrintComplete,
  onPrintError,
  disabled,
  onClick,
  ...buttonProps
}: PrintButtonProps): React.JSX.Element {
  const { print, isPrinting, error } = usePrint(options)

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    // Call original onClick if provided
    onClick?.(e)

    // Determine target
    const printTarget = targetRef?.current ?? target

    if (!printTarget) {
      console.error('PrintButton: No target specified')
      return
    }

    try {
      onPrintStart?.()
      await print(printTarget)
      onPrintComplete?.()
    } catch (err) {
      if (err instanceof PrintError) {
        onPrintError?.(err)
      }
    }
  }

  // Use render prop if provided
  if (render) {
    return (
      <>
        {render({
          print: async () => {
            const printTarget = targetRef?.current ?? target
            if (printTarget) {
              await print(printTarget)
            }
          },
          isPrinting,
          error,
        })}
      </>
    )
  }

  return (
    <button
      {...buttonProps}
      onClick={(e) => {
        void handleClick(e)
      }}
      disabled={disabled ?? isPrinting}
    >
      {children}
    </button>
  )
}
