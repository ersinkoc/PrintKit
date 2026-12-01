import type React from 'react'
import { BREAK_BEFORE_CLASS } from '../../../layout/page-break'

/**
 * PageBreak component props
 */
export interface PageBreakProps {
  /**
   * Additional class name
   */
  className?: string
}

/**
 * Component that creates a page break
 */
export function PageBreak({ className }: PageBreakProps): React.JSX.Element {
  return (
    <div
      className={`${BREAK_BEFORE_CLASS} ${className ?? ''}`.trim()}
      style={{
        height: 0,
        pageBreakBefore: 'always',
        breakBefore: 'page',
      }}
      aria-hidden="true"
    />
  )
}
