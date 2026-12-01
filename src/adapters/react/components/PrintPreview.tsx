import type React from 'react'
import { useRef, useEffect } from 'react'
import type { ReactNode, RefObject } from 'react'
import type { PreviewOptions, PrintTarget } from '../../../types'
import { usePrintPreview } from '../hooks/usePrintPreview'

/**
 * PrintPreview component props
 */
export interface PrintPreviewProps extends PreviewOptions {
  /**
   * Target element or selector to preview (`targetRef` takes precedence).
   * Arrays are not supported here; use `createPrintPreview` for several elements.
   */
  target?: PrintTarget
  /**
   * Reference to the target element
   */
  targetRef?: RefObject<HTMLElement | null>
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
  // Internal ref for a `target` element or selector
  const internalRef = useRef<HTMLElement | null>(null)
  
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
  } = usePrintPreview(effectiveRef, previewHookOptions)

  // Resolve the `target` element or selector (before the controlled-open
  // effect below, which may open the preview right away)
  useEffect(() => {
    if (targetRef) return
    if (typeof target === 'string') {
      const element = document.querySelector(target)
      internalRef.current = element instanceof HTMLElement ? element : null
    } else if (target instanceof HTMLElement) {
      internalRef.current = target
    }
  }, [target, targetRef])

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
