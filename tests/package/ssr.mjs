// The package must import and render on the server (no window/document at import time).
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import {
  createPrinter,
  getPagePixelDimensions,
  isBrowser,
  isPrintSupported,
  renderHeaderFooter,
  createPageInfo,
  sanitizeHTML,
} from '@oxog/printkit'
import {
  PrintProvider,
  Printable,
  PrintButton,
  NoPrint,
  PrintOnly,
  PageBreak,
  usePrint,
} from '@oxog/printkit/react'

assert.equal(typeof window, 'undefined')
assert.equal(isBrowser(), false)
assert.equal(isPrintSupported(), false)
assert.deepEqual(getPagePixelDimensions('A4'), { width: 794, height: 1123 })

// Header/footer templates are HTML; the substituted title is escaped
const header = renderHeaderFooter(
  '<b>{title}</b> {page}/{pages}',
  createPageInfo(1, 2, '<script>x</script>')
)
assert.equal(header, '<b>&lt;script&gt;x&lt;/script&gt;</b> 1/2')

// Without a DOM, sanitizeHTML escapes everything
assert.equal(sanitizeHTML('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;')

// Printing outside a browser rejects with a PrintError instead of crashing
const originalWarn = console.warn
console.warn = () => {}
try {
  await assert.rejects(createPrinter().print('#x'), {
    name: 'PrintError',
    code: 'PRINT_NOT_SUPPORTED',
  })
} finally {
  console.warn = originalWarn
}

function Invoice() {
  const { isPrinting } = usePrint()
  return createElement(
    'div',
    null,
    createElement(
      NoPrint,
      null,
      createElement(PrintButton, { target: '#invoice' }, isPrinting ? 'Printing' : 'Print')
    ),
    createElement(
      Printable,
      { id: 'invoice' },
      createElement('h1', null, 'Invoice'),
      createElement(PageBreak),
      createElement(PrintOnly, null, 'printed')
    )
  )
}
const html = renderToString(
  createElement(PrintProvider, { defaultOptions: { pageSize: 'A4' } }, createElement(Invoice))
)
assert.match(html, /<h1>Invoice<\/h1>/)
assert.match(html, /print-hide/)
console.log('SSR ok')
