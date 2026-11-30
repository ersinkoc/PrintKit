// Type-checks the README examples (run by `npm run typecheck`, not executed).
import { useRef } from 'react'
import {
  createPrinter,
  createPrintPreview,
  createPDFExporter,
  createPrintQueue,
  isPrintSupported,
  isPDFSupported,
  isBrowser,
  pageBreak,
  avoidBreak,
  breakBefore,
  breakAfter,
  getPageDimensions,
  getPagePixelDimensions,
  injectPrintStyles,
  removePrintStyles,
  removeAllPrintStyles,
  PAGE_SIZES,
  PRINT_HIDE_CLASS,
  PRINT_ONLY_CLASS,
  type PrintOptions,
  type PDFOptions,
  type PreviewOptions,
  type PrintTarget,
  type PageSize,
  type Orientation,
  type Printer,
  type PDFExporter,
  type PrintQueue,
  type PrintJob,
} from '../../src/index'
import {
  PrintProvider,
  usePrint,
  usePDF,
  Printable,
  PageBreak,
  NoPrint,
  PrintOnly,
  type PrintableRef,
} from '../../src/adapters/react/index'

export async function quickStart(): Promise<void> {
  const printer = createPrinter()
  await printer.print('#invoice')
  await printer.print('#report', {
    title: 'Sales Report',
    pageSize: 'A4',
    orientation: 'landscape',
    header: 'Confidential',
    footer: 'Page {page} of {pages}',
  })

  const preview = createPrintPreview('#content', {
    pageSize: 'A4',
    modal: { zoom: 75 },
  })
  preview.open()
  preview.zoomIn()
  await preview.print()
  await preview.download()
  preview.close()

  const pdf = createPDFExporter()
  await pdf.download('#content', 'document.pdf')
  const blob: Blob = await pdf.toBlob('#content')
  const base64: string = await pdf.toBase64('#content')
  const dataUrl: string = await pdf.toDataURL('#content')
  await pdf.download('#content', 'report.pdf', {
    pageSize: 'A4',
    margin: '15mm',
    metadata: { title: 'Quarterly report', author: 'Finance' },
    onProgress: (percent) => console.log(percent),
  })
  console.log(blob, base64, dataUrl)
}

export async function printMethods(): Promise<void> {
  const printer = createPrinter()
  await printer.print('#content')
  const el = document.getElementById('content')
  if (el) await printer.print(el)
  await printer.printHTML('<h1>Hello World</h1>')
  await printer.printURL('/report.html')
  await printer.printImage('/chart.png')
  await printer.printImages(['/chart1.png', '/chart2.png'])
  await printer.printJSON({ user: 'John', age: 30 }, { syntaxHighlight: true })
  await printer.printTable({
    headers: ['Name', 'Email', 'Role'],
    rows: [
      ['John Doe', 'john@example.com', 'Admin'],
      ['Jane Smith', 'jane@example.com', 'User'],
    ],
  })
}

export async function queueExample(): Promise<void> {
  const queue = createPrintQueue({ pageSize: 'A4' })
  queue.add({ content: '#invoice1', priority: 'high', retries: 2 })
  const id = queue.add({ content: '#invoice2', priority: 'normal' })
  queue.add({ content: '#invoice3', priority: 'low' })
  queue.on('jobStart', (job) => console.log('Started:', job.id))
  queue.on('jobComplete', (job) => console.log('Done:', job.id))
  queue.on('jobError', (_job, error) => console.error('Failed:', error))
  await queue.printAll()
  await queue.printNext()
  if (queue.getJob(id)?.status === 'failed') queue.retry(id)
}

export function utilities(): unknown[] {
  const div = document.createElement('div')
  avoidBreak(div)
  breakBefore(div)
  breakAfter(div)
  const id = injectPrintStyles('.x{}')
  removePrintStyles(id)
  removeAllPrintStyles()
  return [
    isPrintSupported(),
    isPDFSupported(),
    isBrowser(),
    pageBreak(),
    getPageDimensions('A4'),
    getPagePixelDimensions('Letter', 'landscape'),
    PAGE_SIZES.A4,
    PRINT_HIDE_CLASS,
    PRINT_ONLY_CLASS,
  ]
}

// Plain interfaces and explicit undefined (exactOptionalPropertyTypes) are accepted
interface ReportSettings {
  title?: string | undefined
}
export function optionsFromSettings(settings: ReportSettings): PrintOptions {
  return { title: settings.title, margin: { top: '1in', bottom: 10 } }
}

export type ReadmeTypes = [
  PrintOptions,
  PDFOptions,
  PreviewOptions,
  PrintTarget,
  PageSize,
  Orientation,
  Printer,
  PDFExporter,
  PrintQueue,
  PrintJob,
]

export function App() {
  return (
    <PrintProvider defaultOptions={{ pageSize: 'A4' }}>
      <Invoice />
    </PrintProvider>
  )
}

function Invoice() {
  const { print, isPrinting } = usePrint()
  const { download, isExporting } = usePDF()
  const contentRef = useRef<PrintableRef>(null)

  const handlePrint = () => contentRef.current?.print()
  const handleDownload = () => {
    const element = contentRef.current?.getElement()
    if (element) void download(element, 'invoice.pdf')
  }

  return (
    <div>
      <NoPrint>
        <button onClick={handlePrint}>{isPrinting ? 'Printing...' : 'Print'}</button>
        <button onClick={handleDownload}>{isExporting ? 'Exporting...' : 'Download PDF'}</button>
        <button onClick={() => print('#invoice-summary')}>Print summary</button>
      </NoPrint>

      <Printable ref={contentRef}>
        <h1>Invoice #12345</h1>
        <p>Content here...</p>
        <PageBreak />
        <h2>Page 2</h2>
        <p>More content...</p>
        <PrintOnly>
          <p>Printed on: {new Date().toLocaleDateString()}</p>
        </PrintOnly>
      </Printable>

      <div id="invoice-summary">Total: $1,234</div>
    </div>
  )
}
