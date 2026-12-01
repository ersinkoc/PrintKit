// Type regressions fixed in 1.1.1 (run by `npm run typecheck`, not executed).
import { useRef } from 'react'
import { createPrinter, PrintError, type PrintError as PrintErrorShape } from '../../src/index'
import { PrintButton, PrintPreview, usePrintPreview } from '../../src/adapters/react/index'

// The exported PrintError class can annotate onError (its `target` is optional like the interface's)
createPrinter({ onError: (error: PrintError) => console.log(error.code) })
const _shape: PrintErrorShape = new PrintError('UNKNOWN', 'x')
export const _asClass: PrintError = _shape as PrintErrorShape

export function RefConsumer() {
  // React 19's useRef(null) returns RefObject<T | null>; the props accept it
  const ref = useRef<HTMLDivElement | null>(null)
  usePrintPreview(ref)
  return (
    <>
      <div ref={ref} />
      <PrintButton targetRef={ref}>Print</PrintButton>
      <PrintPreview targetRef={ref} target={document.body} />
    </>
  )
}
