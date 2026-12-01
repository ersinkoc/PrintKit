import { CodeBlock } from '../../components/CodeBlock'

export function PrintPreview() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">Print Preview</h1>
      <p className="text-slate-400 mb-8">
        PrintKit includes a built-in preview modal with zoom controls, page navigation, and print/download actions.
      </p>

      {/* Basic Usage */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Basic Usage</h2>
        <CodeBlock 
          code={`import { createPrintPreview } from '@oxog/printkit'

// Target: a selector, an element, or an array of them
const preview = createPrintPreview('#content')

// Open preview modal
preview.open()

// User can interact with preview
// Or programmatically control:
await preview.print()                 // Print the content
await preview.download('report.pdf')  // Export it as a PDF file
preview.close()                       // Close preview`}
          language="typescript"
        />
      </section>

      {/* With Options */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">With Options</h2>
        <CodeBlock 
          code={`const preview = createPrintPreview('#invoice', {
  title: 'Invoice Preview',
  pageSize: 'A4',
  orientation: 'portrait',
  
  header: 'Company Name',
  footer: 'Printed on {date}',
  
  // Modal settings
  modal: {
    width: '90%',
    height: '85%',
    showToolbar: true,
    showPageNumbers: true,
    zoom: 100,          // initial zoom in percent
    className: 'custom-preview-modal',
  },
  
  // Toolbar buttons
  toolbar: {
    print: true,
    download: true,
    zoom: true,
    navigation: true,
    close: true,
  },
  
  // Callbacks
  onPrint: () => console.log('Printed from preview'),
  onDownload: () => console.log('Downloaded from preview'),
  onClose: () => console.log('Preview closed'),
})

preview.open()`}
          language="typescript"
        />
      </section>

      {/* Zoom Controls */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Zoom Controls</h2>
        <CodeBlock 
          code={`// Set specific zoom level (percent, clamped to 25-200)
preview.setZoom(150)  // Set to 150%

// Get current zoom level
const zoom = preview.getZoom()

// Zoom in/out
preview.zoomIn()      // Next step: 25, 50, 75, 100, 125, 150, 175, 200
preview.zoomOut()     // Previous step

// Reset to 100%
preview.resetZoom()`}
          language="typescript"
        />
      </section>

      {/* Page Navigation */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Page Navigation</h2>
        <CodeBlock 
          code={`// Navigate pages
preview.nextPage()
preview.prevPage()
preview.goToPage(3)

// Get page info (the page count is estimated from the content height)
const current = preview.getCurrentPage()  // e.g., 3
const total = preview.getTotalPages()     // e.g., 10`}
          language="typescript"
        />
      </section>

      {/* State and Cleanup */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">State and Cleanup</h2>
        <CodeBlock 
          code={`// Check if preview is open
if (preview.isOpen()) {
  // Preview is currently shown
}

// Clean up resources
preview.destroy()`}
          language="typescript"
        />
      </section>

      {/* Keyboard Shortcuts */}
      <section>
        <h2 className="text-2xl font-semibold text-white mb-4">Keyboard Shortcuts</h2>
        <p className="text-slate-400 mb-4">
          The preview modal supports the following keyboard shortcuts:
        </p>
        <div className="bg-slate-800/50 rounded-lg overflow-hidden border border-slate-700">
          <table className="w-full text-sm">
            <thead className="bg-slate-800">
              <tr>
                <th className="text-left px-4 py-3 text-white">Key</th>
                <th className="text-left px-4 py-3 text-white">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              <tr>
                <td className="px-4 py-3 text-slate-300 font-mono">Escape</td>
                <td className="px-4 py-3 text-slate-400">Close preview</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-slate-300 font-mono">Arrow Left</td>
                <td className="px-4 py-3 text-slate-400">Previous page</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-slate-300 font-mono">Arrow Right</td>
                <td className="px-4 py-3 text-slate-400">Next page</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-slate-300 font-mono">Ctrl/Cmd + + (or =)</td>
                <td className="px-4 py-3 text-slate-400">Zoom in</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-slate-300 font-mono">Ctrl/Cmd + -</td>
                <td className="px-4 py-3 text-slate-400">Zoom out</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
