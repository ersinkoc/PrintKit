export function Changelog() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">Changelog</h1>
      <p className="text-slate-400 mb-8">
        All notable changes to PrintKit are documented here.
      </p>

      {/* Version 1.1.1 */}
      <div className="mb-12">
        <div className="flex items-center gap-4 mb-4">
          <h2 className="text-2xl font-semibold text-white">v1.1.1</h2>
          <span className="px-3 py-1 bg-green-500/10 text-green-400 text-sm rounded-full border border-green-500/20">
            Latest
          </span>
          <span className="text-slate-500 text-sm">December 1, 2026</span>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium text-red-400 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-400"></span>
              Security
            </h3>
            <ul className="space-y-2 text-slate-300 ml-4">
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">sanitizeHTML()</code> could be bypassed with mutation XSS (e.g. <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">&lt;math&gt;&lt;mtext&gt;&lt;table&gt;&lt;mglyph&gt;&lt;style&gt;&lt;img onerror&gt;</code>); it now uses an allow-list and re-sanitizes its output until stable, and the print document forbids script with a Content-Security-Policy</span>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-medium text-amber-400 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              Fixed
            </h3>
            <ul className="space-y-2 text-slate-300 ml-4">
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">{'{page}'}</code>/<code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">{'{pages}'}</code> were always 1; they now show the real numbers on every page via CSS <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">@page</code> margin boxes (Chromium 131+) and are left empty where unsupported</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>PDF export now exports every element (each from a new page) and applies <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">styles</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">header</code> and <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">footer</code></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">&lt;PrintPreview target={'{element}'}&gt;</code> now previews the element</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Types: <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">onError: (e: PrintError) =&gt; …</code> compiles under <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">strict</code>; the React declarations compile with React 18 and React 19 types</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">printBackground: false</code> removes backgrounds from every element; <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">collapsible</code> is documented as having no effect</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Version 1.1.0 */}
      <div className="mb-12">
        <div className="flex items-center gap-4 mb-4">
          <h2 className="text-2xl font-semibold text-white">v1.1.0</h2>
          <span className="text-slate-500 text-sm">November 30, 2026</span>
        </div>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium text-amber-400 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              Fixed
            </h3>
            <ul className="space-y-2 text-slate-300 ml-4">
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>PDF export (<code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">createPDFExporter()</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">usePDF</code>, preview Download) produced blank pages; content is now rendered and split across several pages</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">PrintPreview.download()</code> and the preview toolbar's Download button now download a PDF instead of opening the print dialog</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>PDF metadata with non-ASCII text is stored correctly; <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">metadata.creator</code> is written and <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">onProgress</code> reports 0-100</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Script injection into the print frame through <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">title</code>, the <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">{'{title}'}</code> placeholder, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">printImage()</code> sources and alt text, table style options, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">styles</code> and <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">styleSheets</code></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">sanitizeHTML()</code> (used by <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">printHTML()</code>/<code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">printURL()</code>) is now DOM based and removes unquoted handlers such as <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">&lt;img src=x onerror=...&gt;</code> and <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">&lt;svg/onload=...&gt;</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">&lt;iframe srcdoc&gt;</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">&lt;object&gt;</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">&lt;base&gt;</code> and <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">&lt;meta http-equiv=refresh&gt;</code>; it no longer rewrites ordinary text</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">downloadHTML()</code> sanitizes the HTML before inserting it into the page</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Linked stylesheets of complete HTML documents are loaded; form values, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">&lt;canvas&gt;</code> content and lazy images now print correctly</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Scripts and inline handlers inside a printed element no longer run again in the print frame</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">onError</code> was called twice or not at all in some failure paths; <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">usePrint</code> duplicated <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">styles</code> on every render; <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">PrintButton</code> applied its options twice</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">PrintError</code> from the React entry is the same class as the main entry's, so <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">isPrintError()</code> works for both</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">margin: '20mm'</code> (a single CSS length) is applied; <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">queue.printAll()</code> no longer prints two jobs at once</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-medium text-green-400 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400"></span>
              Added
            </h3>
            <ul className="space-y-2 text-slate-300 ml-4">
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Print queue retries: <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">queue.add({'{'} ..., retries: n {'}'})</code> and <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">queue.retry(jobId)</code></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">PrintError</code> and <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">isPrintError</code> exported from <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">@oxog/printkit/react</code></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">margin</code> accepts a single CSS length string; option types accept explicit <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">undefined</code></span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-medium text-blue-400 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-400"></span>
              Changed
            </h3>
            <ul className="space-y-2 text-slate-300 ml-4">
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span>Main and React entries share code chunks; the main entry is about 46 KB minified (14 KB gzipped)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">printHTML()</code>/<code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">printURL()</code> strip <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">&lt;iframe&gt;</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">&lt;object&gt;</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">&lt;embed&gt;</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">&lt;meta&gt;</code>, <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">&lt;base&gt;</code> and non-image <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">data:</code> URLs; <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">printImage()</code> rejects <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">javascript:</code> and non-image <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">data:</code> sources</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-500 mt-1">-</span>
                <span><code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">usePDF</code> functions keep their identity across renders; <code className="text-sm bg-slate-800 px-1.5 py-0.5 rounded">usePrint</code> merges provider, hook and call options at call time</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Version 1.0.0 */}
      <div className="mb-12">
        <div className="flex items-center gap-4 mb-4">
          <h2 className="text-2xl font-semibold text-white">v1.0.0</h2>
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
