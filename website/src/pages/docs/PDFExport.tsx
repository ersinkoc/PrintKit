import { CodeBlock } from '../../components/CodeBlock'

export function PDFExport() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">PDF Export</h1>
      <p className="text-slate-400 mb-8">
        Export your content to PDF with various output formats: blob, base64, data URL, or direct download.
      </p>

      {/* Basic Export */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Basic Export</h2>
        <CodeBlock 
          code={`import { createPDFExporter } from '@oxog/printkit'

const exporter = createPDFExporter()

// Export to Blob
const blob = await exporter.toBlob(element)

// Export to base64
const base64 = await exporter.toBase64(element)

// Export to data URL
const dataUrl = await exporter.toDataURL(element)

// Download directly
await exporter.download(element, 'document.pdf')`}
          language="typescript"
        />
      </section>

      {/* With Options */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">With Options</h2>
        <CodeBlock 
          code={`await exporter.download(element, 'invoice.pdf', {
  pageSize: 'A4',
  orientation: 'portrait',
  
  margin: {
    top: 20,
    right: 15,
    bottom: 20,
    left: 15,
  },
  
  header: 'Invoice #12345',
  footer: 'Page {page} of {pages}',
  
  // Quality settings
  quality: 0.95,   // JPEG quality (0-1)
  scale: 2,        // Resolution scale
  
  // PDF metadata
  metadata: {
    title: 'Invoice #12345',
    author: 'John Doe',
    subject: 'Monthly Invoice',
    keywords: ['invoice', 'payment', 'billing'],
    creator: 'PrintKit',
    creationDate: new Date(),
  },
  
  // Progress callback
  onProgress: (progress) => {
    console.log(\`Export progress: \${progress}%\`)
  },
})`}
          language="typescript"
        />
      </section>

      {/* Multiple Pages */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Multiple Pages</h2>
        <CodeBlock 
          code={`// Array of elements = multiple pages
await exporter.download(
  [coverPage, contentPage, appendixPage],
  'multi-page-document.pdf'
)

// Array of selectors
await exporter.download(
  ['#page1', '#page2', '#page3'],
  'report.pdf'
)`}
          language="typescript"
        />
      </section>

      {/* From HTML String */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">From HTML String</h2>
        <CodeBlock 
          code={`const htmlContent = \`
  <html>
    <body>
      <h1>Hello World</h1>
      <p>This is a PDF generated from HTML.</p>
    </body>
  </html>
\`

await exporter.downloadHTML(htmlContent, 'hello.pdf', {
  pageSize: 'A4',
})`}
          language="typescript"
        />
      </section>

      {/* Using Blob */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Using Blob</h2>
        <CodeBlock 
          code={`const blob = await exporter.toBlob(element, {
  pageSize: 'A4',
  quality: 0.9,
})

// Upload to server
const formData = new FormData()
formData.append('pdf', blob, 'document.pdf')
await fetch('/api/upload', { method: 'POST', body: formData })`}
          language="typescript"
        />
      </section>

      {/* Using Data URL */}
      <section>
        <h2 className="text-2xl font-semibold text-white mb-4">Using Data URL</h2>
        <CodeBlock 
          code={`const dataUrl = await exporter.toDataURL(element)

// Display in iframe
iframe.src = dataUrl

// Or open in new tab
window.open(dataUrl, '_blank')`}
          language="typescript"
        />
      </section>
    </div>
  )
}
