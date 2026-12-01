import { CodeBlock } from '../../components/CodeBlock'

export function ReactGuide() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">React Integration</h1>
      <p className="text-slate-400 mb-8">
        PrintKit provides a complete React adapter with hooks, components, and context for seamless integration.
      </p>

      {/* Installation */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Setup</h2>
        <p className="text-slate-400 mb-4">
          Import from the React-specific entry point:
        </p>
        <CodeBlock 
          code={`import {
  PrintProvider,
  usePrint,
  usePrintPreview,
  usePDF,
  Printable,
  PrintButton,
  PrintPreview,
  PageBreak,
  PrintOnly,
  NoPrint,
  PrintError,
  isPrintError,
} from '@oxog/printkit/react'`}
          language="typescript"
        />
      </section>

      {/* PrintProvider */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">PrintProvider</h2>
        <p className="text-slate-400 mb-4">
          Wrap your app with PrintProvider to share default print options. <code>usePrint</code>,
          {' '}<code>usePDF</code> and <code>usePrintPreview</code> merge them with their own options.
        </p>
        <CodeBlock 
          code={`import type { ReactNode } from 'react'
import { PrintProvider } from '@oxog/printkit/react'

function App({ children }: { children: ReactNode }) {
  return (
    <PrintProvider
      defaultOptions={{
        pageSize: 'A4',
        orientation: 'portrait',
        margin: { top: 20, right: 15, bottom: 20, left: 15 },
        copyStyles: true,
      }}
    >
      {children}
    </PrintProvider>
  )
}`}
          language="tsx"
        />
      </section>

      {/* usePrint Hook */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">usePrint Hook</h2>
        <p className="text-slate-400 mb-4">
          The primary hook for printing elements.
        </p>
        <CodeBlock 
          code={`import { useRef } from 'react'
import { usePrint } from '@oxog/printkit/react'

function Invoice() {
  const contentRef = useRef<HTMLDivElement>(null)
  const { print, isPrinting, error } = usePrint()

  const handlePrint = async () => {
    if (contentRef.current) {
      await print(contentRef.current, {
        title: 'Invoice #12345',
      })
    }
  }

  return (
    <div>
      <button onClick={handlePrint} disabled={isPrinting}>
        {isPrinting ? 'Printing...' : 'Print Invoice'}
      </button>
      
      {error && <p className="error">{error.message}</p>}
      
      <div ref={contentRef}>
        <h1>Invoice #12345</h1>
        {/* Invoice content */}
      </div>
    </div>
  )
}`}
          language="tsx"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">Hook Return Value</h3>
        <CodeBlock 
          code={`function usePrint(options?: PrintOptions): UsePrintResult

interface UsePrintResult {
  // Print an element, selector, or several of them
  print: (target: PrintTarget, options?: PrintOptions) => Promise<void>
  
  // Print an HTML string / a fetched page (both are sanitized)
  printHTML: (html: string, options?: PrintOptions) => Promise<void>
  printURL: (url: string, options?: PrintOptions) => Promise<void>
  
  // State
  isPrinting: boolean        // True while a print operation is in progress
  error: PrintError | null   // Last error that occurred
  clearError: () => void
}

// Images, JSON and tables: use createPrinter() from '@oxog/printkit'`}
          language="typescript"
        />
      </section>

      {/* usePrintPreview Hook */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">usePrintPreview Hook</h2>
        <p className="text-slate-400 mb-4">
          Hook for creating print preview modals.
        </p>
        <CodeBlock 
          code={`import { useRef } from 'react'
import { usePrintPreview } from '@oxog/printkit/react'

function Report() {
  const contentRef = useRef<HTMLDivElement>(null)
  const { 
    isOpen, 
    open, 
    close,
    zoom,
    currentPage,
    totalPages,
  } = usePrintPreview(contentRef, {
    modal: {
      width: '80%',
      height: '90vh',
      showToolbar: true,
    },
    onPrint: () => console.log('Printed!'),
    onClose: () => console.log('Preview closed'),
  })

  return (
    <div>
      <button onClick={isOpen ? close : open}>
        {isOpen ? \`Close (page \${currentPage}/\${totalPages}, \${zoom}%)\` : 'Preview'}
      </button>
      
      <div ref={contentRef}>
        <h1>Quarterly Report</h1>
        {/* Report content */}
      </div>
    </div>
  )
}

// Also returned: print(), download(filename?), setZoom(), zoomIn(), zoomOut(),
// resetZoom(), nextPage(), prevPage(), goToPage()`}
          language="tsx"
        />
      </section>

      {/* usePDF Hook */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">usePDF Hook</h2>
        <p className="text-slate-400 mb-4">
          Hook for exporting content as PDF.
        </p>
        <CodeBlock 
          code={`import { useRef } from 'react'
import { usePDF } from '@oxog/printkit/react'

function Document() {
  const contentRef = useRef<HTMLDivElement>(null)
  const { 
    download, 
    toBlob, 
    isExporting,
    progress,
    error,
  } = usePDF()

  const handleDownload = async () => {
    if (contentRef.current) {
      await download(contentRef.current, 'document.pdf', {
        metadata: {
          title: 'My Document',
          author: 'John Doe',
        },
      })
    }
  }

  const handleUpload = async () => {
    if (contentRef.current) {
      const blob = await toBlob(contentRef.current)
      await fetch('/api/upload', { method: 'POST', body: blob })
    }
  }

  return (
    <div>
      <button onClick={handleDownload} disabled={isExporting}>
        {isExporting ? \`Exporting \${progress}%\` : 'Download PDF'}
      </button>
      <button onClick={handleUpload} disabled={isExporting}>Upload PDF</button>
      {error && <p className="error">{error.message}</p>}
      
      <div ref={contentRef}>
        {/* Document content */}
      </div>
    </div>
  )
}`}
          language="tsx"
        />
      </section>

      {/* Printable Component */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Printable Component</h2>
        <p className="text-slate-400 mb-4">
          Wraps content in a <code>&lt;div&gt;</code> and exposes <code>print()</code> and
          {' '}<code>getElement()</code> through its ref. Print options are passed as props.
        </p>
        <CodeBlock 
          code={`import { useRef } from 'react'
import { Printable, type PrintableRef } from '@oxog/printkit/react'

interface InvoiceData {
  id: string
  date: string
}

function Invoice({ invoice }: { invoice: InvoiceData }) {
  const printableRef = useRef<PrintableRef>(null)

  return (
    <>
      <button onClick={() => printableRef.current?.print()}>
        Print Invoice
      </button>

      <Printable
        ref={printableRef}
        id="invoice"
        title={\`Invoice #\${invoice.id}\`}
        pageSize="A4"
      >
        <h1>Invoice #{invoice.id}</h1>
        <p>Date: {invoice.date}</p>
        <table>
          {/* Invoice items */}
        </table>
      </Printable>
    </>
  )
}`}
          language="tsx"
        />
      </section>

      {/* PrintButton Component */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">PrintButton Component</h2>
        <p className="text-slate-400 mb-4">
          A button that prints a target given as a selector (<code>target</code>) or a ref
          {' '}(<code>targetRef</code>).
        </p>
        <CodeBlock 
          code={`import { useRef } from 'react'
import { PrintButton } from '@oxog/printkit/react'

function Toolbar() {
  const reportRef = useRef<HTMLDivElement>(null)

  return (
    <>
      {/* Target by selector */}
      <PrintButton target="#invoice" className="btn btn-primary">
        Print Invoice
      </PrintButton>

      {/* Target by ref, with options and callbacks */}
      <PrintButton
        targetRef={reportRef}
        options={{ orientation: 'landscape' }}
        onPrintStart={() => console.log('Starting...')}
        onPrintComplete={() => console.log('Done!')}
        onPrintError={(error) => console.error(error.code, error.message)}
      >
        Print Landscape
      </PrintButton>

      {/* Render prop for a custom button */}
      <PrintButton
        target="#invoice"
        render={({ print, isPrinting }) => (
          <a href="#" onClick={(e) => { e.preventDefault(); void print() }}>
            {isPrinting ? 'Printing...' : 'Print'}
          </a>
        )}
      />

      <div ref={reportRef}>{/* report */}</div>
    </>
  )
}`}
          language="tsx"
        />
      </section>

      {/* PrintPreview Component */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">PrintPreview Component</h2>
        <p className="text-slate-400 mb-4">
          Opens the preview modal for <code>targetRef</code> (or a <code>target</code> selector). Use
          {' '}<code>isOpen</code>/<code>onClose</code> to control it, or pass a <code>trigger</code> element
          to open it on click. Preview options are passed as props.
        </p>
        <CodeBlock 
          code={`import { useState, useRef } from 'react'
import { PrintPreview } from '@oxog/printkit/react'

function Report() {
  const [showPreview, setShowPreview] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

  return (
    <div>
      <button onClick={() => setShowPreview(true)}>
        Preview
      </button>

      <div ref={contentRef}>
        <h1>Report Content</h1>
        {/* ... */}
      </div>

      <PrintPreview
        targetRef={contentRef}
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        pageSize="A4"
        margin={20}
        toolbar={{
          print: true,
          download: true,
          zoom: true,
          navigation: true,
        }}
      />
    </div>
  )
}`}
          language="tsx"
        />
      </section>

      {/* Utility Components */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Utility Components</h2>
        
        <h3 className="text-xl font-medium text-white mb-3">PageBreak</h3>
        <p className="text-slate-400 mb-4">
          Inserts a page break when printing.
        </p>
        <CodeBlock 
          code={`import { PageBreak } from '@oxog/printkit/react'

function MultiPageReport() {
  return (
    <div>
      <section>
        <h1>Section 1</h1>
        <p>Content...</p>
      </section>
      
      <PageBreak />
      
      <section>
        <h1>Section 2</h1>
        <p>Starts on new page...</p>
      </section>
    </div>
  )
}`}
          language="tsx"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">PrintOnly</h3>
        <p className="text-slate-400 mb-4">
          Content only visible when printing (rendered with <code>display: none</code> on screen).
        </p>
        <CodeBlock 
          code={`import { PrintOnly } from '@oxog/printkit/react'

function Document() {
  return (
    <div>
      <h1>Document</h1>
      
      <PrintOnly>
        <footer>
          Printed on {new Date().toLocaleDateString()}
        </footer>
      </PrintOnly>
    </div>
  )
}`}
          language="tsx"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">NoPrint</h3>
        <p className="text-slate-400 mb-4">
          Content hidden when printing.
        </p>
        <CodeBlock 
          code={`import { NoPrint } from '@oxog/printkit/react'

function Article() {
  return (
    <article>
      <NoPrint>
        <nav>Site navigation...</nav>
        <aside>Sidebar ads...</aside>
      </NoPrint>
      
      <h1>Article Title</h1>
      <p>Article content that will be printed...</p>
    </article>
  )
}`}
          language="tsx"
        />
      </section>

      {/* Complete Example */}
      <section>
        <h2 className="text-2xl font-semibold text-white mb-4">Complete Example</h2>
        <p className="text-slate-400 mb-4">
          Here's a complete example combining multiple features:
        </p>
        <CodeBlock 
          code={`import { useRef, useState } from 'react'
import {
  PrintProvider,
  usePDF,
  PrintButton,
  PrintPreview,
  PageBreak,
  PrintOnly,
  NoPrint,
} from '@oxog/printkit/react'

function App() {
  return (
    <PrintProvider
      defaultOptions={{
        pageSize: 'A4',
        margin: 20,
        copyStyles: true,
      }}
    >
      <InvoiceApp />
    </PrintProvider>
  )
}

function InvoiceApp() {
  const [showPreview, setShowPreview] = useState(false)
  const invoiceRef = useRef<HTMLDivElement>(null)
  const { download, isExporting } = usePDF()

  return (
    <div>
      <NoPrint>
        <header>
          <h1>Invoice Manager</h1>
          <div className="actions">
            <PrintButton targetRef={invoiceRef} options={{ title: 'Invoice #12345' }}>
              Print
            </PrintButton>
            <button onClick={() => setShowPreview(true)}>Preview</button>
            <button 
              onClick={() => invoiceRef.current && download(invoiceRef.current, 'invoice.pdf')}
              disabled={isExporting}
            >
              {isExporting ? 'Exporting...' : 'Download PDF'}
            </button>
          </div>
        </header>
      </NoPrint>

      <div ref={invoiceRef}>
        <div className="invoice">
          <h1>Invoice #12345</h1>
          <p>Date: January 15, 2024</p>
          
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Widget</td>
                <td>5</td>
                <td>$50.00</td>
              </tr>
            </tbody>
          </table>
          
          <PageBreak />
          
          <div className="terms">
            <h2>Terms & Conditions</h2>
            <p>Payment due within 30 days...</p>
          </div>
          
          <PrintOnly>
            <footer>
              Thank you for your business!
            </footer>
          </PrintOnly>
        </div>
      </div>

      <PrintPreview
        targetRef={invoiceRef}
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
      />
    </div>
  )
}`}
          language="tsx"
          showLineNumbers
        />
      </section>
    </div>
  )
}
