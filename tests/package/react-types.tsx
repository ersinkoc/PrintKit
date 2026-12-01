// Type-checked by scripts/check-package.mjs against the packed archive, under
// both React 18 and React 19 type definitions (not executed).
import { useRef } from 'react'
import { createPrinter, PrintError } from '@oxog/printkit'
import {
  NoPrint,
  PrintButton,
  PrintOnly,
  PrintPreview,
  Printable,
  usePrintPreview,
} from '@oxog/printkit/react'

// The exported PrintError class can annotate onError
createPrinter({ onError: (error: PrintError) => console.log(error.code, error.target) })

export function App() {
  const ref = useRef<HTMLDivElement>(null)
  const preview = usePrintPreview(ref)
  const element = document.createElement('div')
  return (
    <div>
      <div ref={ref}>Invoice</div>
      <PrintButton targetRef={ref} onPrintError={(error: PrintError) => console.log(error.code)}>
        Print
      </PrintButton>
      <PrintPreview targetRef={ref} trigger={<button>Preview</button>} />
      <PrintPreview target={element} trigger={<button>Preview element</button>} />
      <NoPrint as="span">x</NoPrint>
      <PrintOnly as="section">y</PrintOnly>
      <Printable>z</Printable>
      <button onClick={preview.open}>Open</button>
    </div>
  )
}
