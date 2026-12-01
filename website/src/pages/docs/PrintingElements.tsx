import { CodeBlock } from '../../components/CodeBlock'

export function PrintingElements() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">Printing</h1>
      <p className="text-slate-400 mb-8">
        PrintKit supports multiple ways to print content: elements, HTML strings, URLs, images, JSON, and tables.
      </p>

      {/* Print Elements */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Print Elements</h2>
        <p className="text-slate-400 mb-4">
          Print DOM elements using selectors or element references:
        </p>
        <CodeBlock 
          code={`// Print by selector
await printer.print('#content')
await printer.print('.printable')

// Print by element reference
const element = document.getElementById('invoice')
if (element) await printer.print(element)

// Print multiple elements
await printer.print(['#header', '#content', '#footer'])`}
          language="typescript"
        />
      </section>

      {/* Print HTML */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Print HTML</h2>
        <p className="text-slate-400 mb-4">
          Print raw HTML strings (a fragment or a complete document):
        </p>
        <CodeBlock 
          code={`// Print HTML string
await printer.printHTML(\`
  <html>
    <body>
      <h1>Hello World</h1>
      <p>This is printed content.</p>
    </body>
  </html>
\`)

// With options
const htmlContent = '<h1>Report</h1><p>Generated content</p>'
await printer.printHTML(htmlContent, {
  title: 'My Document',
  pageSize: 'A4',
})`}
          language="typescript"
        />
        <div className="mt-4 p-4 bg-amber-900/20 border border-amber-700/50 rounded-lg">
          <p className="text-amber-200 text-sm">
            <strong>Untrusted HTML:</strong> <code>printHTML()</code> and <code>printURL()</code> run the markup
            through <code>sanitizeHTML()</code> before writing it into the print frame (which has the same origin
            as your page). It parses the HTML with the browser's DOM parser and keeps only an allow-list of HTML and
            SVG elements and attributes: <code>&lt;script&gt;</code>, frames, plugins, <code>&lt;base&gt;</code>,
            {' '}<code>&lt;meta&gt;</code>, MathML, SVG animation, every <code>on*</code> event-handler attribute
            (e.g. <code>&lt;img src=x onerror=...&gt;</code>) and <code>javascript:</code>/<code>vbscript:</code>/non-image
            {' '}<code>data:</code> URLs are removed. The result is parsed and sanitized again until it no longer
            changes, which defeats mutation XSS, and the print document forbids script with a Content-Security-Policy.
            Inline <code>&lt;style&gt;</code> and <code>&lt;link rel="stylesheet"&gt;</code> are kept. If the HTML
            comes from users, we still recommend cleaning it with a dedicated sanitizer such as DOMPurify first.
          </p>
        </div>
      </section>

      {/* Print URL */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Print URL</h2>
        <p className="text-slate-400 mb-4">
          Fetch an HTML page with <code>fetch()</code> and print it (cross-origin URLs need CORS).
          Stylesheets linked from the fetched page are loaded relative to its URL:
        </p>
        <CodeBlock 
          code={`// Print from URL
await printer.printURL('/reports/2024.html')

// With options
await printer.printURL('/api/report/123', {
  title: 'Report #123',
  onError: (error) => console.error('Failed:', error),
})`}
          language="typescript"
        />
      </section>

      {/* Print Images */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Print Images</h2>
        <p className="text-slate-400 mb-4">
          Print single or multiple images:
        </p>
        <CodeBlock 
          code={`// Print single image
await printer.printImage('/images/photo.jpg')

// Print with options
await printer.printImage('/chart.png', {
  title: 'Sales Chart',
  orientation: 'landscape',
})

// Print multiple images (one per page)
await printer.printImages([
  '/images/page1.jpg',
  '/images/page2.jpg',
  '/images/page3.jpg',
])`}
          language="typescript"
        />
      </section>

      {/* Print JSON */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Print JSON</h2>
        <p className="text-slate-400 mb-4">
          Print formatted JSON with optional syntax highlighting:
        </p>
        <CodeBlock 
          code={`const data = {
  name: 'John Doe',
  email: 'john@example.com',
  orders: [
    { id: 1, product: 'Widget', price: 10 },
    { id: 2, product: 'Gadget', price: 20 },
  ],
}

// Print JSON
await printer.printJSON(data)

// With options
await printer.printJSON(data, {
  title: 'User Data',
  indent: 2,
  syntaxHighlight: true,
})`}
          language="typescript"
        />
      </section>

      {/* Print Table */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Print Table</h2>
        <p className="text-slate-400 mb-4">
          Print tabular data with styling options:
        </p>
        <CodeBlock 
          code={`// Print table
await printer.printTable({
  headers: ['Name', 'Email', 'Role'],
  rows: [
    ['John Doe', 'john@example.com', 'Admin'],
    ['Jane Smith', 'jane@example.com', 'User'],
  ],
  caption: 'User List',
})

// With styling
const tableData = {
  headers: ['Name', 'Department'],
  rows: [['John Doe', 'Sales'], ['Jane Smith', 'Engineering']],
}
await printer.printTable(tableData, {
  title: 'Employee Directory',
  stripedRows: true,
  bordered: true,
  headerStyles: 'background: #333; color: white;',
})`}
          language="typescript"
        />
      </section>

      {/* Print Options */}
      <section>
        <h2 className="text-2xl font-semibold text-white mb-4">Print Options</h2>
        <p className="text-slate-400 mb-4">
          Common options available for all print methods:
        </p>
        <div className="bg-slate-800/50 rounded-lg overflow-hidden border border-slate-700">
          <table className="w-full text-sm">
            <thead className="bg-slate-800">
              <tr>
                <th className="text-left px-4 py-3 text-white">Option</th>
                <th className="text-left px-4 py-3 text-white">Type</th>
                <th className="text-left px-4 py-3 text-white">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              <tr>
                <td className="px-4 py-3 text-slate-300 font-mono">title</td>
                <td className="px-4 py-3 text-slate-400">string</td>
                <td className="px-4 py-3 text-slate-400">Document title</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-slate-300 font-mono">pageSize</td>
                <td className="px-4 py-3 text-slate-400">PageSize</td>
                <td className="px-4 py-3 text-slate-400">Page size (A4, Letter, etc.)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-slate-300 font-mono">orientation</td>
                <td className="px-4 py-3 text-slate-400">'portrait' | 'landscape'</td>
                <td className="px-4 py-3 text-slate-400">Page orientation</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-slate-300 font-mono">margin</td>
                <td className="px-4 py-3 text-slate-400">number | string | MarginOptions</td>
                <td className="px-4 py-3 text-slate-400">Page margins (numbers are millimetres, default 10)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-slate-300 font-mono">header</td>
                <td className="px-4 py-3 text-slate-400">string | function</td>
                <td className="px-4 py-3 text-slate-400">Header content</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-slate-300 font-mono">footer</td>
                <td className="px-4 py-3 text-slate-400">string | function</td>
                <td className="px-4 py-3 text-slate-400">Footer content</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
