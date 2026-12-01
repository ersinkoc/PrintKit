import type React from 'react'
import type { ReactNode, CSSProperties } from 'react'
import { PRINT_HIDE_CLASS } from '../../../styles/default'

/**
 * NoPrint component props
 */
export interface NoPrintProps {
  /**
   * Content to hide when printing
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
   * HTML tag to use
   */
  as?: keyof React.JSX.IntrinsicElements
}

/**
 * Component that hides content when printing
 */
export function NoPrint({
  children,
  className,
  style,
  as: Component = 'div',
}: NoPrintProps): React.JSX.Element {
  return (
    <Component
      className={`${PRINT_HIDE_CLASS} ${className ?? ''}`.trim()}
      style={style}
    >
      {children}
    </Component>
  )
}
