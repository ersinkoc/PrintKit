export function Changelog() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">Changelog</h1>
      <p className="text-slate-400 mb-8">
        All notable changes to PrintKit are documented here.
      </p>

      {/* Version 1.0.0 */}
      <div className="mb-12">
        <div className="flex items-center gap-4 mb-4">
          <h2 className="text-2xl font-semibold text-white">v1.0.0</h2>
          <span className="px-3 py-1 bg-green-500/10 text-green-400 text-sm rounded-full border border-green-500/20">
            Latest
          </span>
          <span className="text-slate-500 text-sm">December 29, 2024</span>
        </div>
        
        <div className="space-y-6">
          {/* Added */}
          <div>
            <h3 className="text-lg font-medium text-green-400 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400"></span>
              Added
            </h3>
            <ul className="space-y-2 text-slate-300 ml-4">
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Initial release of PrintKit</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">createPrinter()</code> - Main printer factory function</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">createPrintPreview()</code> - Print preview modal with zoom and navigation</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">createPDFExporter()</code> - PDF export functionality (blob, base64, download)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">createPrintQueue()</code> - Print queue with priority and event handling</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Print methods: <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">print()</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">printHTML()</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">printURL()</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">printImage()</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">printImages()</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">printJSON()</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">printTable()</code></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Page size support: A3, A4, A5, Letter, Legal, Tabloid, and custom sizes</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Orientation control (portrait/landscape)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Custom margins support</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Headers and footers with placeholders ({'{page}'}, {'{pages}'}, {'{title}'}, {'{date}'}, {'{time}'})</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Page break control (before, after, avoid inside)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Custom print styles injection</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Copy page styles option</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Print-only and no-print utility classes</span>
              </li>
            </ul>
          </div>

          {/* React Integration */}
          <div>
            <h3 className="text-lg font-medium text-blue-400 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-400"></span>
              React Integration
            </h3>
            <ul className="space-y-2 text-slate-300 ml-4">
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">PrintProvider</code> - Context provider for shared configuration</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">usePrint()</code> - Main printing hook</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">usePrintPreview()</code> - Print preview hook</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">usePDF()</code> - PDF export hook</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">Printable</code> - Wrapper component for printable content</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">PrintButton</code> - Print trigger button component</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">PrintPreview</code> - Preview modal component</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">PageBreak</code> - Page break marker component</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">PrintOnly</code> / <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">NoPrint</code> - Visibility control components</span>
              </li>
            </ul>
          </div>

          {/* Technical */}
          <div>
            <h3 className="text-lg font-medium text-purple-400 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-400"></span>
              Technical
            </h3>
            <ul className="space-y-2 text-slate-300 ml-4">
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Zero runtime dependencies</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Full TypeScript support with strict mode</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>ESM and CommonJS dual package support</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Tree-shakeable exports</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>656 tests with comprehensive coverage</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Future Versions Note */}
      <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
        <h3 className="text-sm font-medium text-slate-300 mb-2">Upcoming Features</h3>
        <p className="text-sm text-slate-400">
          We're continuously working on improving PrintKit. Check our{' '}
          <a 
            href="https://github.com/ersinkoc/printkit/issues" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300"
          >
            GitHub issues
          </a>
          {' '}for planned features and to suggest new ones.
        </p>
      </div>
    </div>
  )
}
