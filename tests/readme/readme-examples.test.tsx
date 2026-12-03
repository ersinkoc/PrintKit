/**
 * README examples, verbatim. Every ```typescript / ```tsx block of README.md is
 * reproduced below between `README` markers (imports omitted: they are hoisted
 * to the top of this file and point at the package source) and run in jsdom.
 *
 * Nothing is really printed: tests/setup.ts replaces the print iframe's window
 * (its `print()` and `afterprint`) and the page rasterizer used for PDF export,
 * `fetch` (printURL) and image loading (printImage) are faked below, and PDF
 * downloads are caught at the `<a download>` click. The drift guard at the bottom
 * fails when the README changes without this file, and checks that every name a
 * README block imports is exported by the entry it is imported from.
 */
import { describe, it, expect, vi, beforeEach, afterEach, type Mock } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { act, fireEvent, render } from '@testing-library/react'
import { useRef } from 'react'
import {
  createPrinter,
  createPrintPreview,
  createPDFExporter,
  createPrintQueue,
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
import type * as CanvasModule from '../../src/utils/canvas'

// jsdom never loads images: printImage()/printImages() wait for them
vi.mock('../../src/utils/canvas', async (importOriginal) => {
  const actual = await importOriginal<typeof CanvasModule>()
  return { ...actual, loadImage: vi.fn(async () => document.createElement('img')) }
})

/** The HTML written into every print iframe created while this is active. */
let printed: string[][] = []
const setupCreateElement = document.createElement
beforeEach(() => {
  printed = []
  const create = setupCreateElement
  document.createElement = (tagName: string, options?: ElementCreationOptions) => {
    const element = create.call(document, tagName, options)
    if (tagName.toLowerCase() === 'iframe') {
      const calls: string[] = []
      printed.push(calls)
      const write = (element as HTMLIFrameElement).contentDocument as unknown as { write: Mock }
      write.write.mockImplementation((html: string) => calls.push(html))
    }
    return element
  }
})
afterEach(() => {
  document.createElement = setupCreateElement
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

/** The documents printed so far, one HTML string each. */
const printedDocuments = () => printed.map((calls) => calls.join(''))

/** Catches `<a download>` clicks (PDF downloads) instead of navigating. */
function catchDownloads(): string[] {
  const names: string[] = []
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement
  ) {
    names.push(this.download)
  })
  return names
}

function mount(html: string): void {
  document.body.innerHTML = html
}

/** Reads a blob as a binary string (jsdom's Blob has no arrayBuffer()) */
function blobText(blob: Blob): Promise<string> {
  return new Promise((done, fail) => {
    const reader = new FileReader()
    reader.onload = () => done(reader.result as string)
    reader.onerror = () => fail(reader.error ?? new Error('FileReader failed'))
    reader.readAsBinaryString(blob)
  })
}

describe('README examples', () => {
  it('Quick Start: Basic Printing', async () => {
    mount('<div id="invoice">Invoice 1</div><div id="report">Q3 numbers</div>')
    // README:begin
    const printer = createPrinter()

    // Print an element
    await printer.print('#invoice')

    // Print with options
    await printer.print('#report', {
      title: 'Sales Report',
      pageSize: 'A4',
      orientation: 'landscape',
      header: 'Confidential',
      footer: 'Page {page} of {pages}'
    })
    // README:end
    const [invoice, report] = printedDocuments()
    expect(printedDocuments()).toHaveLength(2)
    expect(invoice).toContain('Invoice 1')
    expect(report).toContain('Q3 numbers')
    expect(report).toContain('<title>Sales Report</title>')
    expect(report).toContain('size: 297mm 210mm;') // A4 landscape
    expect(report).toContain('Confidential')
    // The print iframes are removed afterwards
    expect(document.querySelectorAll('iframe')).toHaveLength(0)
  })

  it('Quick Start: Print Preview', async () => {
    mount('<div id="content"><h1>Preview me</h1></div>')
    const downloads = catchDownloads()
    // README:begin
    const preview = createPrintPreview('#content', {
      pageSize: 'A4',
      modal: { zoom: 75 }
    })

    preview.open()            // Open preview modal
    preview.zoomIn()          // Zoom controls
    await preview.print()     // Print from preview
    await preview.download()  // Download as PDF
    preview.close()           // Close modal
    // README:end
    expect(downloads).toHaveLength(1)
    expect(printedDocuments()).toHaveLength(1)
    expect(printedDocuments()[0]).toContain('Preview me')
    expect(downloads[0]).toMatch(/\.pdf$/)
    expect(preview.isOpen()).toBe(false)
    expect(preview.getZoom()).toBeGreaterThan(75)
    expect(document.querySelector('.printkit-preview-modal')).toBeNull()
  })

  it('Quick Start: PDF Export', async () => {
    mount('<div id="content"><p>Report body</p></div>')
    // Each export stamps /CreationDate with the current second: hold the clock still so the
    // separately generated Base64 and Data URL are the same document
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-01-15T10:00:00Z'))
    const downloads = catchDownloads()
    const logs: unknown[] = []
    vi.spyOn(console, 'log').mockImplementation((value: unknown) => {
      logs.push(value)
    })
    // README:begin
    const pdf = createPDFExporter()

    // Download as PDF file
    await pdf.download('#content', 'document.pdf')

    // Get as Blob (for upload, etc.)
    const blob = await pdf.toBlob('#content')

    // Get as Base64
    const base64 = await pdf.toBase64('#content')

    // Get as Data URL
    const dataUrl = await pdf.toDataURL('#content')

    // Options: page layout, JPEG quality, render scale, metadata, progress
    await pdf.download('#content', 'report.pdf', {
      pageSize: 'A4',
      margin: '15mm',
      metadata: { title: 'Quarterly report', author: 'Finance' },
      onProgress: (percent) => console.log(percent),
    })
    // README:end
    expect(downloads).toEqual(['document.pdf', 'report.pdf'])
    expect(blob.type).toBe('application/pdf')
    expect((await blobText(blob)).startsWith('%PDF-')).toBe(true)
    expect(atob(base64).startsWith('%PDF-')).toBe(true)
    expect(dataUrl).toBe(`data:application/pdf;base64,${base64}`)
    expect(logs.length).toBeGreaterThan(0)
    expect(logs.every((p) => typeof p === 'number')).toBe(true)
    expect(logs[logs.length - 1]).toBe(100)
  })

  it('React Integration', async () => {
    const downloads = catchDownloads()
    // README:begin
    function App() {
      return (
        <PrintProvider defaultOptions={{ pageSize: 'A4' }}>
          <Invoice />
        </PrintProvider>
      )
    }

    function Invoice() {
      const { print, isPrinting } = usePrint()
      const { download, isExporting } = usePDF()
      // A Printable ref exposes print() and getElement()
      const contentRef = useRef<PrintableRef>(null)

      const handlePrint = () => void contentRef.current?.print()
      const handleDownload = () => {
        const element = contentRef.current?.getElement()
        if (element) void download(element, 'invoice.pdf')
      }

      return (
        <div>
          <NoPrint>
            <button onClick={handlePrint}>
              {isPrinting ? 'Printing...' : 'Print'}
            </button>
            <button onClick={handleDownload}>
              {isExporting ? 'Exporting...' : 'Download PDF'}
            </button>
            {/* usePrint().print takes an element or a selector */}
            <button onClick={() => void print('#invoice-summary')}>Print summary</button>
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
    // README:end
    const { getByText } = render(<App />)

    fireEvent.click(getByText('Print'))
    await vi.waitFor(() => expect(printedDocuments()).toHaveLength(1))
    const invoice = printedDocuments()[0]!
    expect(invoice).toContain('Invoice #12345')
    expect(invoice).toContain('More content...')
    expect(invoice).not.toContain('Download PDF')
    expect(invoice).toContain('size: 210mm 297mm;') // A4

    fireEvent.click(getByText('Print summary'))
    await vi.waitFor(() => expect(printedDocuments()).toHaveLength(2))
    expect(printedDocuments()[1]).toContain('Total: $1,234')

    fireEvent.click(getByText('Download PDF'))
    await vi.waitFor(() => expect(downloads).toEqual(['invoice.pdf']))
    // Let the hooks settle (isPrinting / isExporting back to false)
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20))
    })
    expect(getByText('Print')).toBeDefined()
    expect(getByText('Download PDF')).toBeDefined()
  })

  it('Print Methods', async () => {
    mount('<div id="content">Content block</div>')
    const fetchMock = vi.fn(async (_url: string) => new Response('<h2>Fetched report</h2>'))
    vi.stubGlobal('fetch', fetchMock)
    // README:begin
    const printer = createPrinter()

    // Print element by selector or reference
    await printer.print('#content')
    await printer.print(document.getElementById('content')!)

    // Print HTML string
    await printer.printHTML('<h1>Hello World</h1>')

    // Print from URL
    await printer.printURL('/report.html')

    // Print image
    await printer.printImage('/chart.png')
    await printer.printImages(['/chart1.png', '/chart2.png'])

    // Print JSON with syntax highlighting
    await printer.printJSON({ user: 'John', age: 30 }, {
      syntaxHighlight: true
    })

    // Print table
    await printer.printTable({
      headers: ['Name', 'Email', 'Role'],
      rows: [
        ['John Doe', 'john@example.com', 'Admin'],
        ['Jane Smith', 'jane@example.com', 'User']
      ]
    })
    // README:end
    const docs = printedDocuments()
    expect(docs).toHaveLength(8)
    expect(docs[0]).toContain('Content block')
    expect(docs[1]).toContain('Content block')
    expect(docs[2]).toContain('<h1>Hello World</h1>')
    expect(fetchMock).toHaveBeenCalledWith(`${window.location.origin}/report.html`, expect.anything())
    expect(docs[3]).toContain('<h2>Fetched report</h2>')
    expect(docs[4]).toContain('/chart.png')
    expect(docs[5]).toContain('/chart1.png')
    expect(docs[5]).toContain('/chart2.png')
    expect(docs[6]).toContain('John')
    expect(docs[6]).toContain('30')
    for (const cell of ['Name', 'Email', 'Role', 'john@example.com', 'Jane Smith', 'User']) {
      expect(docs[7]).toContain(cell)
    }
  })

  it('Print Queue', async () => {
    mount('<div id="invoice1">one</div><div id="invoice2">two</div><div id="invoice3">three</div>')
    const logs: unknown[][] = []
    vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
      logs.push(args)
    })
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    // README:begin
    // Jobs run one at a time; the options are defaults for every job
    const queue = createPrintQueue({ pageSize: 'A4' })

    // Add jobs (retries: automatic extra attempts after a failure)
    queue.add({ content: '#invoice1', priority: 'high', retries: 2 })
    const id = queue.add({ content: '#invoice2', priority: 'normal' })
    queue.add({ content: '#invoice3', priority: 'low' })

    // Event listeners
    queue.on('jobStart', (job) => console.log('Started:', job.id))
    queue.on('jobComplete', (job) => console.log('Done:', job.id))
    queue.on('jobError', (job, error) => console.error('Failed:', job.id, error))

    // Process queue
    await queue.printAll()

    // Or process one by one
    await queue.printNext()

    // Put a failed job back in the queue
    if (queue.getJob(id)?.status === 'failed') queue.retry(id)
    // README:end
    const ids = queue.getJobs().map((job) => job.id)
    // One at a time, in priority order
    expect(logs).toEqual(ids.flatMap((jobId) => [['Started:', jobId], ['Done:', jobId]]))
    expect(printedDocuments().map((html) => /<body[^>]*>([\s\S]*)<\/body>/.exec(html)?.[1])).toEqual([
      expect.stringContaining('one'),
      expect.stringContaining('two'),
      expect.stringContaining('three'),
    ])
    expect(printedDocuments().every((html) => html.includes('size: 210mm 297mm;'))).toBe(true)
    expect(queue.getJob(id)?.status).toBe('completed')
    expect(errors).not.toHaveBeenCalled()
  })

  it('Print Queue: a failed job reports jobError and can be retried', async () => {
    const errors: unknown[][] = []
    vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      errors.push(args)
    })
    const queue = createPrintQueue()
    const id = queue.add({ content: '#missing' })
    queue.on('jobError', (job, error) => console.error('Failed:', job.id, error))
    await queue.printAll()
    expect(errors).toEqual([['Failed:', id, expect.any(Error)]])
    expect(queue.getJob(id)?.status).toBe('failed')
    expect(queue.retry(id)).toBe(true)
    expect(queue.getJob(id)?.status).toBe('pending')
  })

  it('Configuration Options (README fragment: every option it lists exists)', () => {
    // The README block is pseudo-TypeScript (`{ width, height }`); its option names
    // are checked against PrintOptions and PDFOptions here and by the drift guard below.
    const printOptions = {
      title: true,
      pageSize: true,
      orientation: true,
      margin: true,
      header: true,
      footer: true,
      styles: true,
      styleSheets: true,
      copyStyles: true,
      printBackground: true,
      pageBreakBefore: true,
      pageBreakAfter: true,
      avoidBreakInside: true,
      onBeforePrint: true,
      onAfterPrint: true,
      onError: true,
    } satisfies Partial<Record<keyof PrintOptions, true>>
    const pdfOnlyOptions = {
      quality: true,
      scale: true,
      metadata: true,
      onProgress: true,
    } satisfies Record<Exclude<keyof PDFOptions, keyof PrintOptions>, true>
    const metadata = {
      title: true,
      author: true,
      subject: true,
      keywords: true,
      creator: true,
      creationDate: true,
    } satisfies Record<keyof NonNullable<PDFOptions['metadata']>, true>
    const valid: PDFOptions = {
      pageSize: { width: 100, height: 200 },
      margin: { top: '1in', right: 10, bottom: '2cm', left: 10 },
      header: (info) => `<b>${info.pageNumber}/${info.totalPages}</b>`,
      styles: ['a { color: red }'],
      quality: 0.8,
      onProgress: (percent: number) => percent,
    }
    expect([...Object.keys(printOptions), ...Object.keys(pdfOnlyOptions)]).toEqual(
      README_OPTION_NAMES
    )
    expect(Object.keys(metadata).join(', ')).toBe(README_METADATA)
    expect(valid.pageSize).toEqual({ width: 100, height: 200 })
  })
})

/** The option names the README's `interface PrintOptions`/`PDFOptions` block lists, in order. */
const README_OPTION_NAMES = [
  'title',
  'pageSize',
  'orientation',
  'margin',
  'header',
  'footer',
  'styles',
  'styleSheets',
  'copyStyles',
  'printBackground',
  'pageBreakBefore',
  'pageBreakAfter',
  'avoidBreakInside',
  'onBeforePrint',
  'onAfterPrint',
  'onError',
  'quality',
  'scale',
  'metadata',
  'onProgress',
]
/** The `metadata` fields the README lists. */
const README_METADATA = 'title, author, subject, keywords, creator, creationDate'

/** The README's `import type { ... } from '@oxog/printkit'` names, type-checked here. */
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

describe('README drift guard', () => {
  const readme = readFileSync(resolve(process.cwd(), 'README.md'), 'utf8')
  const source = readFileSync(resolve(process.cwd(), 'tests/readme/readme-examples.test.tsx'), 'utf8')
  const blocks = [...readme.matchAll(/```(?:typescript|ts|tsx|js|javascript)\n([\s\S]*?)```/g)].map(
    (m) => m[1]!
  )
  /** `import ... from '...'` statements, also over several lines. */
  const IMPORT = /^import\b[^;]*?\bfrom '([^']+)'$/gm
  const normalize = (text: string) => text.replace(IMPORT, '').replace(/\s+/g, ' ').trim()
  const CONFIG = `interface PrintOptions {`
  /** README blocks that are not code to run, each with the reason. */
  const FRAGMENTS = new Map([
    [
      normalize(blocks.find((block) => block.startsWith(CONFIG)) ?? ''),
      'Option reference written as pseudo-TypeScript (`{ width, height }`); checked by "Configuration Options"',
    ],
  ])

  it('every README example is reproduced verbatim in this file', () => {
    const reproduced = [...source.matchAll(/\/\/ README:begin\n([\s\S]*?)\/\/ README:end/g)].map(
      (m) => normalize(m[1]!)
    )
    const code = blocks.map(normalize).filter((text) => text !== '')
    expect(code.filter((text) => FRAGMENTS.has(text))).toEqual([...FRAGMENTS.keys()])
    for (const text of code) {
      if (!FRAGMENTS.has(text)) expect(reproduced, text.slice(0, 60)).toContain(text)
    }
    // 9 blocks: 6 examples, the options fragment and two import-only blocks (checked below)
    expect(blocks).toHaveLength(9)
    expect(reproduced).toHaveLength(6)
  })

  it('the Configuration Options fragment lists exactly the options checked above', () => {
    const fragment = blocks.find((block) => block.startsWith(CONFIG))!
    const names = [...fragment.matchAll(/^ {2}(\w+)\?:/gm)].map((m) => m[1])
    expect(names).toEqual(README_OPTION_NAMES)
    expect(fragment).toContain(`metadata?: { ${README_METADATA} }`)
  })

  it('every name a README block imports is exported by that entry point', async () => {
    const entries: Record<string, Record<string, unknown>> = {
      '@oxog/printkit': await import('../../src/index'),
      '@oxog/printkit/react': await import('../../src/adapters/react/index'),
    }
    const imports = blocks.flatMap((block) => [...block.matchAll(IMPORT)].map((m) => m[0]))
    expect(imports).toHaveLength(8)
    const typeNames: string[] = []
    for (const statement of imports) {
      const from = /from '([^']+)'$/.exec(statement)![1]!
      if (from === 'react') continue
      const entry = entries[from]
      expect(entry, `unknown entry ${from}`).toBeDefined()
      const isTypeImport = statement.startsWith('import type ')
      const names = /\{([^}]*)\}/
        .exec(statement)![1]!
        .replace(/\/\/.*$/gm, '')
        .split(',')
        .map((name) => name.trim())
        .filter((name) => name !== '')
      for (const name of names) {
        if (isTypeImport || name.startsWith('type ')) {
          typeNames.push(name.replace(/^type /, ''))
          continue
        }
        expect(entry, `${name} from ${from}`).toHaveProperty(name)
      }
    }
    // Type-only names are imported by this file (so `npm run typecheck` checks them)
    for (const name of typeNames) {
      expect(source, name).toMatch(new RegExp(`^ {2}type ${name},$`, 'm'))
    }
    expect(typeNames).toHaveLength(11)
  })
})
