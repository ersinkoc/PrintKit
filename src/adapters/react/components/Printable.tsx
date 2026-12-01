import type React from 'react'
import { useRef, forwardRef, useImperativeHandle } from 'react'
import type { ReactNode, CSSProperties, Ref } from 'react'
import type { PrintOptions } from '../../../types'
import { usePrint } from '../hooks/usePrint'

/**
 * Printable component props
 */
export interface PrintableProps extends PrintOptions {
  /**
   * Content to be printed
   */
  children: ReactNode
  /**
   * Additional class name
   */
  className?: string
  /**
   * Inline styles
   */
  style?: CSSProperties
  /**
   * ID for the printable container
   */
  id?: string
}

/**
 * Printable component ref methods
 */
export interface PrintableRef {
  /**
   * Print the content
   */
  print: (options?: PrintOptions) => Promise<void>
  /**
   * Get the container element
   */
  getElement: () => HTMLDivElement | null
}

/**
 * Component that wraps content and makes it printable
 */
export const Printable = forwardRef<PrintableRef, PrintableProps>(
  function Printable(
    {
      children,
      className,
      style,
      id,
      ...printOptions
    }: PrintableProps,
    ref: Ref<PrintableRef>
  ): React.JSX.Element {
    const containerRef = useRef<HTMLDivElement>(null)
    const { print } = usePrint(printOptions)

    useImperativeHandle(
      ref,
      () => ({
        print: async (options?: PrintOptions) => {
          if (containerRef.current) {
            await print(containerRef.current, options)
          }
        },
        getElement: () => containerRef.current,
      }),
      [print]
    )

    return (
      <div
        ref={containerRef}
        id={id}
        className={className}
        style={style}
      >
        {children}
      </div>
    )
  }
)
