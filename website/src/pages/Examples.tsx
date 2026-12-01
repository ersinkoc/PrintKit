import { useState } from 'react'
import { CodeBlock } from '../components/CodeBlock'

type ExampleTab = 'invoice' | 'report' | 'table' | 'images' | 'queue'

export function Examples() {
  const [activeTab, setActiveTab] = useState<ExampleTab>('invoice')

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">Examples</h1>
      <p className="text-slate-400 mb-8">
        Real-world examples demonstrating PrintKit's capabilities.
      </p>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-slate-800 pb-4">
        {[
          { id: 'invoice', label: 'Invoice' },
          { id: 'report', label: 'Report' },
          { id: 'table', label: 'Data Table' },
          { id: 'images', label: 'Image Gallery' },
          { id: 'queue', label: 'Print Queue' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as ExampleTab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-slate-700 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Example Content */}
      <div className="space-y-8">
        {activeTab === 'invoice' && <InvoiceExample />}
        {activeTab === 'report' && <ReportExample />}
        {activeTab === 'table' && <TableExample />}
        {activeTab === 'images' && <ImageGalleryExample />}
        {activeTab === 'queue' && <QueueExample />}
      </div>
    </div>
  )
}

function InvoiceExample() {
  return (
    <div>
      <h2 className="text-2xl font-semibold text-white mb-4">Printable Invoice</h2>
      <p className="text-slate-400 mb-6">
        A complete invoice example with headers, footers, and PDF export.
      </p>

      <CodeBlock
        code={`import { useRef } from 'react'
import { usePrint, usePDF, NoPrint, PrintOnly } from '@oxog/printkit/react'

interface Invoice {
  id: string
  date: string
  customer: { name: string; address: string }
  items: { description: string; quantity: number; price: number }[]
}

function Invoice({ invoice }: { invoice: Invoice }) {
  const invoiceRef = useRef<HTMLDivElement>(null)
  const { print, isPrinting } = usePrint()
  const { download, isExporting } = usePDF()

  const subtotal = invoice.items.reduce((sum, item) => sum + item.quantity * item.price, 0)
  const tax = subtotal * 0.1
  const total = subtotal + tax

  const handlePrint = () => {
    if (invoiceRef.current) {
      print(invoiceRef.current, {
        title: \`Invoice #\${invoice.id}\`,
        pageSize: 'A4',
        margin: { top: 20, right: 15, bottom: 20, left: 15 },
        header: 'ACME Corporation',
        footer: 'Printed on {date}',
      })
    }
  }

  const handleDownload = () => {
    if (invoiceRef.current) {
      download(invoiceRef.current, \`invoice-\${invoice.id}.pdf\`, {
        metadata: {
          title: \`Invoice #\${invoice.id}\`,
          author: 'ACME Corporation',
        },
      })
    }
  }

  return (
    <div>
      {/* Action buttons - hidden when printing */}
      <NoPrint>
        <div className="flex gap-4 mb-6">
          <button 
            onClick={handlePrint} 
            disabled={isPrinting}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            {isPrinting ? 'Printing...' : 'Print'}
          </button>
          <button 
            onClick={handleDownload}
            disabled={isExporting}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            {isExporting ? 'Exporting...' : 'Download PDF'}
          </button>
        </div>
      </NoPrint>

      {/* Invoice content */}
      <div ref={invoiceRef} className="bg-white text-black p-8 max-w-2xl">
        <div className="flex justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">INVOICE</h1>
            <p className="text-gray-600">#{invoice.id}</p>
          </div>
          <div className="text-right">
            <p className="font-bold">ACME Corporation</p>
            <p className="text-gray-600">123 Business St</p>
            <p className="text-gray-600">City, State 12345</p>
          </div>
        </div>

        <div className="mb-8">
          <p className="font-bold">Bill To:</p>
          <p>{invoice.customer.name}</p>
          <p className="text-gray-600">{invoice.customer.address}</p>
        </div>

        <table className="w-full mb-8">
          <thead>
            <tr className="border-b-2 border-gray-300">
              <th className="text-left py-2">Description</th>
              <th className="text-right py-2">Qty</th>
              <th className="text-right py-2">Price</th>
              <th className="text-right py-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, index) => (
              <tr key={index} className="border-b border-gray-200">
                <td className="py-2">{item.description}</td>
                <td className="text-right py-2">{item.quantity}</td>
                <td className="text-right py-2">\${item.price.toFixed(2)}</td>
                <td className="text-right py-2">\${(item.quantity * item.price).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-64">
            <div className="flex justify-between py-1">
              <span>Subtotal:</span>
              <span>\${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Tax (10%):</span>
              <span>\${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-2 border-t-2 border-gray-300 font-bold">
              <span>Total:</span>
              <span>\${total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Only visible when printing */}
        <PrintOnly>
          <div className="mt-8 pt-4 border-t border-gray-300 text-center text-gray-600">
            <p>Thank you for your business!</p>
            <p>Payment due within 30 days</p>
          </div>
        </PrintOnly>
      </div>
    </div>
  )
}

// Usage
const sampleInvoice: Invoice = {
  id: '12345',
  date: '2024-01-15',
  customer: {
    name: 'John Doe',
    address: '456 Customer Ave, Town, State 67890',
  },
  items: [
    { description: 'Web Development', quantity: 40, price: 75 },
    { description: 'UI Design', quantity: 20, price: 60 },
    { description: 'Hosting (Annual)', quantity: 1, price: 120 },
  ],
}

function App() {
  return <Invoice invoice={sampleInvoice} />
}`}
        language="tsx"
        showLineNumbers
      />
    </div>
  )
}

function ReportExample() {
  return (
    <div>
      <h2 className="text-2xl font-semibold text-white mb-4">Multi-Page Report</h2>
      <p className="text-slate-400 mb-6">
        A report with multiple sections, page breaks, and a table of contents.
      </p>

      <CodeBlock
        code={`import { useRef } from 'react'
import { usePrint, usePrintPreview, PageBreak, NoPrint } from '@oxog/printkit/react'

function Report() {
  const reportRef = useRef<HTMLDivElement>(null)
  const { print } = usePrint()
  const { open: openPreview } = usePrintPreview(reportRef, {
    modal: { width: '90%', height: '90vh' },
  })

  const handlePrint = () => {
    if (reportRef.current) {
      print(reportRef.current, {
        title: 'Annual Report 2024',
        pageSize: 'A4',
        margin: 25,
        header: (info) => \`<strong>ACME Corporation</strong> - \${info.title}\`,
        footer: (info) => \`Printed \${info.date.toLocaleDateString()}\`,
        pageBreakBefore: 'h2',
        avoidBreakInside: 'table, figure',
      })
    }
  }

  return (
    <div>
      <NoPrint>
        <div className="flex gap-4 mb-6">
          <button onClick={handlePrint} className="btn">Print Report</button>
          <button onClick={openPreview} className="btn">Preview</button>
        </div>
      </NoPrint>

      <div ref={reportRef} className="report">
        {/* Cover Page */}
        <section className="cover-page text-center py-20">
          <h1 className="text-4xl font-bold mb-4">Annual Report</h1>
          <p className="text-2xl text-gray-600">Fiscal Year 2024</p>
          <p className="text-lg text-gray-500 mt-8">ACME Corporation</p>
        </section>

        <PageBreak />

        {/* Table of Contents */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Table of Contents</h2>
          <ul className="space-y-2">
            <li><a href="#executive-summary">1. Executive Summary</a></li>
            <li><a href="#financial-highlights">2. Financial Highlights</a></li>
            <li><a href="#operations">3. Operations Review</a></li>
            <li><a href="#outlook">4. Future Outlook</a></li>
          </ul>
        </section>

        <PageBreak />

        {/* Executive Summary */}
        <section id="executive-summary">
          <h2 className="text-2xl font-bold mb-4">1. Executive Summary</h2>
          <p className="mb-4">
            This year marked significant achievements for ACME Corporation. 
            We saw substantial growth across all business segments...
          </p>
          <p className="mb-4">
            Key accomplishments include the launch of three new product lines,
            expansion into two new markets, and a 25% increase in revenue...
          </p>
        </section>

        {/* Financial Highlights */}
        <section id="financial-highlights">
          <h2 className="text-2xl font-bold mb-4">2. Financial Highlights</h2>
          <table className="w-full border-collapse mb-6">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2 text-left">Metric</th>
                <th className="border p-2 text-right">2023</th>
                <th className="border p-2 text-right">2024</th>
                <th className="border p-2 text-right">Change</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border p-2">Revenue</td>
                <td className="border p-2 text-right">$10.2M</td>
                <td className="border p-2 text-right">$12.8M</td>
                <td className="border p-2 text-right text-green-600">+25%</td>
              </tr>
              <tr>
                <td className="border p-2">Net Income</td>
                <td className="border p-2 text-right">$1.8M</td>
                <td className="border p-2 text-right">$2.4M</td>
                <td className="border p-2 text-right text-green-600">+33%</td>
              </tr>
              <tr>
                <td className="border p-2">Customers</td>
                <td className="border p-2 text-right">5,200</td>
                <td className="border p-2 text-right">7,100</td>
                <td className="border p-2 text-right text-green-600">+37%</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* More sections... */}
        <section id="operations">
          <h2 className="text-2xl font-bold mb-4">3. Operations Review</h2>
          <p>Detailed operations content...</p>
        </section>

        <section id="outlook">
          <h2 className="text-2xl font-bold mb-4">4. Future Outlook</h2>
          <p>Future outlook content...</p>
        </section>
      </div>
    </div>
  )
}`}
        language="tsx"
        showLineNumbers
      />
    </div>
  )
}

function TableExample() {
  return (
    <div>
      <h2 className="text-2xl font-semibold text-white mb-4">Data Table Printing</h2>
      <p className="text-slate-400 mb-6">
        Print formatted tables from raw data arrays.
      </p>

      <CodeBlock
        code={`import { createPrinter, type TableData } from '@oxog/printkit'

const printer = createPrinter()

// Sample data
const salesData: TableData = {
  headers: ['Product', 'Q1', 'Q2', 'Q3', 'Q4', 'Total'],
  rows: [
    ['Widget A', 1200, 1350, 1400, 1600, 5550],
    ['Widget B', 800, 950, 1100, 1250, 4100],
    ['Widget C', 450, 520, 580, 620, 2170],
    ['Widget D', 2100, 2300, 2450, 2800, 9650],
  ],
  caption: 'Annual Sales by Product (Units)',
}

// Print the table with styling
await printer.printTable(salesData, {
  title: 'Sales Report',
  pageSize: 'A4',
  orientation: 'landscape',
  stripedRows: true,
  bordered: true,
  tableStyles: \`
    width: 100%;
    font-family: Arial, sans-serif;
    font-size: 11pt;
  \`,
  headerStyles: \`
    background-color: #2563eb;
    color: white;
    font-weight: bold;
    padding: 12px;
  \`,
  cellStyles: \`
    padding: 10px;
    text-align: right;
  \`,
  header: 'Quarterly Sales Report - 2024',
  footer: 'Printed on {date}',
})

// React component version (usePrint covers elements, HTML and URLs;
// tables, JSON and images use the printer from '@oxog/printkit')
function SalesTable({ data }: { data: TableData }) {
  const handlePrint = () => {
    void printer.printTable(data, {
      title: 'Sales Report',
      stripedRows: true,
      bordered: true,
    })
  }

  return (
    <div>
      <button onClick={handlePrint}>Print Table</button>
      
      <table>
        <thead>
          <tr>
            {data.headers.map((h, i) => <th key={i}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => <td key={j}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}`}
        language="tsx"
        showLineNumbers
      />
    </div>
  )
}

function ImageGalleryExample() {
  return (
    <div>
      <h2 className="text-2xl font-semibold text-white mb-4">Image Gallery</h2>
      <p className="text-slate-400 mb-6">
        Print single or multiple images with custom layouts.
      </p>

      <CodeBlock
        code={`import { useRef } from 'react'
import { createPrinter } from '@oxog/printkit'
import { usePrint, NoPrint } from '@oxog/printkit/react'

const printer = createPrinter()

// Print a single image
await printer.printImage('/photos/vacation.jpg', {
  title: 'Vacation Photo',
  pageSize: 'A4',
  orientation: 'landscape',
  styles: \`
    img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }
  \`,
})

// Print multiple images (one per page)
await printer.printImages([
  '/photos/photo1.jpg',
  '/photos/photo2.jpg',
  '/photos/photo3.jpg',
], {
  title: 'Photo Album',
  pageSize: 'A4',
  orientation: 'portrait',
  header: 'My Photo Album',
})

// React component for photo gallery
interface Photo {
  url: string
  caption: string
}

function PhotoGallery({ photos }: { photos: Photo[] }) {
  const galleryRef = useRef<HTMLDivElement>(null)
  const { print } = usePrint()

  // Print gallery layout (multiple photos per page)
  const printGalleryLayout = () => {
    if (galleryRef.current) {
      void print(galleryRef.current, {
        title: 'Photo Gallery',
        pageSize: 'A4',
        styles: \`
          .gallery {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 20px;
          }
          .photo {
            break-inside: avoid;
          }
          .photo img {
            width: 100%;
            height: auto;
          }
          .photo p {
            text-align: center;
            font-size: 10pt;
            color: #666;
          }
        \`,
      })
    }
  }

  // Print one photo per page
  const printFullPage = () => {
    void printer.printImages(photos.map(p => p.url), {
      title: 'Photo Album',
      pageSize: 'A4',
      orientation: 'landscape',
    })
  }

  return (
    <div>
      <NoPrint>
        <div className="flex gap-4 mb-6">
          <button onClick={printGalleryLayout}>Print Gallery</button>
          <button onClick={printFullPage}>Print Full Page</button>
        </div>
      </NoPrint>

      <div ref={galleryRef} className="gallery">
        {photos.map((photo, index) => (
          <div key={index} className="photo">
            <img src={photo.url} alt={photo.caption} />
            <p>{photo.caption}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// Usage
const photos: Photo[] = [
  { url: '/photos/sunset.jpg', caption: 'Beautiful Sunset' },
  { url: '/photos/mountains.jpg', caption: 'Mountain View' },
  { url: '/photos/beach.jpg', caption: 'Beach Day' },
  { url: '/photos/city.jpg', caption: 'City Lights' },
]

function App() {
  return <PhotoGallery photos={photos} />
}`}
        language="tsx"
        showLineNumbers
      />
    </div>
  )
}

function QueueExample() {
  return (
    <div>
      <h2 className="text-2xl font-semibold text-white mb-4">Print Queue</h2>
      <p className="text-slate-400 mb-6">
        Manage multiple print jobs with priorities and event handling.
      </p>

      <CodeBlock
        code={`import { createPrintQueue } from '@oxog/printkit'

// Create a queue with default options
const queue = createPrintQueue({
  pageSize: 'A4',
  margin: 20,
})

// Add jobs with different priorities
const job1 = queue.add({
  content: '#invoice-1',
  options: { title: 'Invoice #1001' },
  priority: 'normal',
})

const job2 = queue.add({
  content: '#invoice-2',
  options: { title: 'Invoice #1002' },
  priority: 'high', // Will print before job1
})

const job3 = queue.add({
  content: '#report',
  options: { title: 'Monthly Report' },
  priority: 'low',
  retries: 2, // retry up to twice if printing fails
})

// Listen for events
queue.on('jobStart', (job) => {
  console.log(\`Starting: \${job.options?.title}\`)
})

queue.on('jobComplete', (job) => {
  console.log(\`Completed: \${job.options?.title}\`)
})

queue.on('jobError', (job, error) => {
  console.error(\`Failed: \${job.options?.title}\`, error)
})

queue.on('queueComplete', () => {
  console.log('All jobs completed!')
})

// Print all jobs in queue, one at a time
await queue.printAll()

// Or print only the next pending job
await queue.printNext()

// Get queue status
const pending = queue.getPendingJobs()   // sorted by priority
const allJobs = queue.getJobs()
const specificJob = queue.getJob(job1)
console.log(pending.length, allJobs.length, specificJob?.status)

// Put a failed job back in the queue
queue.retry(job3)

// Remove a specific job
queue.remove(job3)

// Queue management
queue.pause()   // Pause processing
queue.resume()  // Resume processing (call printAll() again to continue)
queue.clear()   // Remove all jobs

// Cleanup
queue.destroy()`}
        language="tsx"
        showLineNumbers
      />

      <h3 className="text-xl font-medium text-white mb-3 mt-8">React Component</h3>
      <CodeBlock
        code={`import { useState, useEffect } from 'react'
import { createPrintQueue, type PrintJob } from '@oxog/printkit'

function PrintQueueManager() {
  const [queue] = useState(() => createPrintQueue())
  const [jobs, setJobs] = useState<PrintJob[]>([])
  const [isPrinting, setIsPrinting] = useState(false)

  useEffect(() => {
    const unsubStart = queue.on('jobStart', () => {
      setIsPrinting(true)
      setJobs([...queue.getJobs()])
    })

    const unsubComplete = queue.on('jobComplete', () => {
      setJobs([...queue.getJobs()])
    })

    const unsubQueueComplete = queue.on('queueComplete', () => {
      setIsPrinting(false)
    })

    return () => {
      unsubStart()
      unsubComplete()
      unsubQueueComplete()
      queue.destroy()
    }
  }, [queue])

  const addJob = (selector: string, title: string, priority: 'low' | 'normal' | 'high') => {
    queue.add({
      content: selector,
      options: { title },
      priority,
    })
    setJobs([...queue.getJobs()])
  }

  const printAll = async () => {
    await queue.printAll()
  }

  return (
    <div>
      <h2>Print Queue</h2>
      
      <div className="actions">
        <button onClick={() => addJob('#doc1', 'Document 1', 'normal')}>
          Add Document 1
        </button>
        <button onClick={() => addJob('#doc2', 'Document 2', 'high')}>
          Add Document 2 (High Priority)
        </button>
        <button onClick={printAll} disabled={isPrinting || jobs.length === 0}>
          {isPrinting ? 'Printing...' : 'Print All'}
        </button>
        <button onClick={() => { queue.clear(); setJobs([]) }}>Clear Queue</button>
      </div>

      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>{job.options?.title}</td>
              <td>{job.priority}</td>
              <td>{job.status}</td>
              <td>
                {job.status === 'pending' && (
                  <button onClick={() => { queue.remove(job.id); setJobs([...queue.getJobs()]) }}>
                    Remove
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}`}
        language="tsx"
        showLineNumbers
      />
    </div>
  )
}
