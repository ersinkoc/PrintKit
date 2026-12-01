import { CodeBlock } from '../../components/CodeBlock'

export function PDFExport() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">PDF Export</h1>
      <p className="text-slate-400 mb-8">
        Export your content to PDF with various output formats: blob, base64, data URL, or direct download.
      </p>
      <div className="mb-8 p-4 bg-amber-900/20 border border-amber-700/50 rounded-lg">
        <p className="text-amber-200 text-sm">
          <strong>How it works:</strong> the element is laid out at the printable page width, captured with its
          computed styles and rasterized; each PDF page is a JPEG image, so text in the PDF is not selectable or
          searchable. Content taller than one page is split across several pages, and several target elements are
          exported one after another, each starting on a new page. <code>pageSize</code>, <code>orientation</code>,
          {' '}<code>margin</code>, <code>styles</code> (applied to the exported content only, including its
          {' '}<code>@media print</code> rules), <code>header</code>/<code>footer</code> (drawn on every page with the
          real <code>{'{page}'}</code>/<code>{'{pages}'}</code>), <code>title</code>, <code>quality</code>,
          {' '}<code>scale</code>, <code>metadata</code> and <code>onProgress</code> affect the PDF; print-only options
          such as <code>styleSheets</code>, <code>copyStyles</code> and page-break selectors are ignored.
        </p>
      </div>

      {/* Basic Export */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Basic Export</h2>
        <CodeBlock 
          code={`import { createPDFExporter } from '@oxog/printkit'

const exporter = createPDFExporter()
const element = document.querySelector<HTMLElement>('#invoice')!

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
    console.log(\`Export progress: \${progress}%\`)  // 0-100
  },
})`}
          language="typescript"
        />
      </section>

      {/* Multiple Pages */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Multiple Pages</h2>
        <p className="text-slate-400 mb-4">
          Long content is split across pages automatically. The exporter renders a single element: if the
          target resolves to several elements, only the first one is exported, so wrap the parts in one container.
        </p>
        <CodeBlock 
          code={`// <div id="report">
//   <section>Cover</section>
//   <section>Content (several pages long)</section>
//   <section>Appendix</section>
// </div>
await exporter.download('#report', 'report.pdf', {
  pageSize: 'A4',
  margin: 15,
})`}
          language="typescript"
        />
      </section>

      {/* From HTML String */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">From HTML String</h2>
        <CodeBlock 
          code={`// The HTML is sanitized (scripts and event handlers removed),
// rendered off-screen in the page, exported and removed again
const htmlContent = \`
  <h1>Hello World</h1>
  <p>This is a PDF generated from HTML.</p>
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
          code={`// "data:application/pdf;base64,..." - a plain string you can send as JSON
const dataUrl = await exporter.toDataURL(element)
await fetch('/api/documents', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ file: dataUrl }),
})

// To open the PDF in a new tab use an object URL
// (browsers block top-level navigation to data: URLs)
const blob = await exporter.toBlob(element)
window.open(URL.createObjectURL(blob), '_blank')`}
          language="typescript"
        />
      </section>
    </div>
  )
}
