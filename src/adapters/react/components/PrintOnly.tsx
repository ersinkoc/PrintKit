import type React from 'react'
import type { ReactNode, CSSProperties } from 'react'
import { PRINT_ONLY_CLASS } from '../../../styles/default'

/**
 * PrintOnly component props
 */
export interface PrintOnlyProps {
  /**
   * Content to show only when printing
   */
  children: ReactNode
  /**
   * Additional class name
   */
  className?: string
  /**
   * Inline styles (will be applied during print)
   */
  style?: CSSProperties
  /**
   * HTML tag to use
   */
  as?: keyof React.JSX.IntrinsicElements
}

/**
 * Component that shows content only when printing
 */
export function PrintOnly({
  children,
  className,
  style,
  as: Component = 'div',
}: PrintOnlyProps): React.JSX.Element {
  return (
    <Component
      className={`${PRINT_ONLY_CLASS} ${className ?? ''}`.trim()}
      style={{
        display: 'none',
        ...style,
      }}
    >
      {children}
    </Component>
  )
}
