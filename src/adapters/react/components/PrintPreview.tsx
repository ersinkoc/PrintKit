import React, { useRef, useEffect } from 'react'
import type { ReactNode, RefObject } from 'react'
import type { PreviewOptions, PrintTarget } from '../../../types'
import { usePrintPreview } from '../hooks/usePrintPreview'

/**
 * PrintPreview component props
 */
export interface PrintPreviewProps extends PreviewOptions {
  /**
   * Target element or selector to preview
   */
  target?: PrintTarget
  /**
   * Reference to the target element
   */
  targetRef?: RefObject<HTMLElement>
  /**
   * Trigger element that opens the preview
   */
  trigger?: ReactNode
  /**
   * Whether the preview is controlled externally
   */
  isOpen?: boolean
  /**
   * Callback when preview closes
   */
  onClose?: () => void
  /**
   * Callback when print is triggered from preview
   */
  onPrint?: () => void
  /**
   * Callback when download is triggered from preview
   */
  onDownload?: () => void
}

/**
 * Component for print preview modal
 */
export function PrintPreview({
  target,
  targetRef,
  trigger,
  isOpen: controlledIsOpen,
  onClose: onCloseProp,
  onPrint: onPrintProp,
  onDownload: onDownloadProp,
  ...previewOptions
}: PrintPreviewProps): React.JSX.Element | null {
  // Create internal ref for target if string selector is provided
  const internalRef = useRef<HTMLElement>(null)
  
  // Use provided ref or internal ref
  const effectiveRef = targetRef ?? internalRef

  const previewHookOptions = {
    ...previewOptions,
    ...(onCloseProp ? { onClose: onCloseProp } : {}),
    ...(onPrintProp ? { onPrint: onPrintProp } : {}),
    ...(onDownloadProp ? { onDownload: onDownloadProp } : {}),
  }

  const {
    open,
    close,
    isOpen: internalIsOpen,
  } = usePrintPreview(effectiveRef as RefObject<HTMLElement>, previewHookOptions)

  // Handle controlled mode
  const isControlled = controlledIsOpen !== undefined

  // Sync controlled state
  useEffect(() => {
    if (isControlled) {
      if (controlledIsOpen && !internalIsOpen) {
        open()
      } else if (!controlledIsOpen && internalIsOpen) {
        close()
      }
    }
  }, [controlledIsOpen, isControlled, internalIsOpen, open, close])

  // Resolve string target to element
  useEffect(() => {
    if (typeof target === 'string' && !targetRef) {
      const element = document.querySelector(target)
      if (element instanceof HTMLElement) {
        (internalRef as React.MutableRefObject<HTMLElement | null>).current = element
      }
    }
  }, [target, targetRef])

  const handleTriggerClick = () => {
    open()
  }

  // Render trigger only
  if (trigger) {
    return (
      <span onClick={handleTriggerClick} style={{ cursor: 'pointer' }}>
        {trigger}
      </span>
    )
  }

  return null
}
