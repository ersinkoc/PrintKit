import { CodeBlock } from '../../components/CodeBlock'

export function PageLayout() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">Page Layout</h1>
      <p className="text-slate-400 mb-8">
        Configure page sizes, margins, headers, footers, and page breaks for your printed documents.
      </p>

      {/* Page Sizes */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Page Sizes</h2>
        <p className="text-slate-400 mb-4">
          PrintKit supports standard page sizes and custom dimensions.
        </p>

        <h3 className="text-xl font-medium text-white mb-3">Standard Sizes</h3>
        <CodeBlock 
          code={`// Available standard sizes:
// 'A3' | 'A4' | 'A5' | 'Letter' | 'Legal' | 'Tabloid'

// Use a standard size
await printer.print('#content', {
  pageSize: 'A4'
})

// Letter size (US standard)
await printer.print('#content', {
  pageSize: 'Letter'
})`}
          language="typescript"
        />

        <div className="my-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300">Size</th>
                <th className="text-left py-3 px-4 text-slate-300">Portrait (mm)</th>
                <th className="text-left py-3 px-4 text-slate-300">Landscape (mm)</th>
              </tr>
            </thead>
            <tbody className="text-slate-400">
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4">A3</td>
                <td className="py-3 px-4">297 x 420</td>
                <td className="py-3 px-4">420 x 297</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4">A4</td>
                <td className="py-3 px-4">210 x 297</td>
                <td className="py-3 px-4">297 x 210</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4">A5</td>
                <td className="py-3 px-4">148 x 210</td>
                <td className="py-3 px-4">210 x 148</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4">Letter</td>
                <td className="py-3 px-4">216 x 279</td>
                <td className="py-3 px-4">279 x 216</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4">Legal</td>
                <td className="py-3 px-4">216 x 356</td>
                <td className="py-3 px-4">356 x 216</td>
              </tr>
              <tr>
                <td className="py-3 px-4">Tabloid</td>
                <td className="py-3 px-4">279 x 432</td>
                <td className="py-3 px-4">432 x 279</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 className="text-xl font-medium text-white mb-3">Custom Sizes</h3>
        <CodeBlock 
          code={`// Custom size with numbers (in mm)
await printer.print('#ticket', {
  pageSize: { width: 100, height: 150 }
})

// Custom size with CSS units
await printer.print('#label', {
  pageSize: { width: '4in', height: '6in' }
})`}
          language="typescript"
        />
      </section>

      {/* Orientation */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Orientation</h2>
        <p className="text-slate-400 mb-4">
          Set the page orientation to portrait (default) or landscape.
        </p>
        <CodeBlock 
          code={`// Portrait orientation (default)
await printer.print('#document', {
  pageSize: 'A4',
  orientation: 'portrait'
})

// Landscape orientation
await printer.print('#chart', {
  pageSize: 'A4',
  orientation: 'landscape'
})`}
          language="typescript"
        />
      </section>

      {/* Margins */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Margins</h2>
        <p className="text-slate-400 mb-4">
          Control the spacing around your content with margin options.
        </p>

        <h3 className="text-xl font-medium text-white mb-3">Uniform Margins</h3>
        <CodeBlock 
          code={`// Set all margins to 20mm (numbers are millimetres)
await printer.print('#content', {
  margin: 20
})

// Or a single CSS length for all sides
await printer.print('#content', {
  margin: '0.75in'
})`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">Individual Margins</h3>
        <CodeBlock 
          code={`// Set margins individually
await printer.print('#content', {
  margin: {
    top: 25,
    right: 15,
    bottom: 25,
    left: 15
  }
})

// Mix numbers and CSS units
await printer.print('#content', {
  margin: {
    top: '1in',
    right: 15,
    bottom: '1in',
    left: 15
  }
})`}
          language="typescript"
        />
      </section>

      {/* Headers & Footers */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Headers & Footers</h2>
        <p className="text-slate-400 mb-4">
          Add headers and footers with static text or dynamic content using template variables.
          Templates are HTML.
        </p>
        <div className="mb-4 p-4 bg-amber-900/20 border border-amber-700/50 rounded-lg">
          <p className="text-amber-200 text-sm">
            <strong>Page numbers:</strong> a string template that uses <code>{'{page}'}</code> or
            {' '}<code>{'{pages}'}</code> is printed in a CSS <code>@page</code> margin box, so it repeats on every
            printed page with the real page number and count. Margin boxes are supported by Chromium 131+ (Chrome,
            Edge, Opera); they hold text only, so markup in the template is reduced to its text, and they need a
            page margin to show in (default 10mm). Firefox and Safari do not support margin boxes yet: there the
            template is printed once and <code>{'{page}'}</code>/<code>{'{pages}'}</code> are left empty. Templates
            without page numbers, and function templates, are printed once at the top (header) or end (footer) of
            the document. PDF export draws the header and footer on every page with the real numbers.
          </p>
        </div>

        <h3 className="text-xl font-medium text-white mb-3">Static Headers</h3>
        <CodeBlock 
          code={`await printer.print('#report', {
  header: 'My Company Name',
  footer: 'Confidential Document'
})`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">Dynamic Templates</h3>
        <p className="text-slate-400 mb-4">
          Use placeholders in your headers and footers:
        </p>
        <ul className="list-disc list-inside text-slate-400 mb-4 space-y-1">
          <li><code className="text-slate-300">{'{title}'}</code> - Document title (HTML-escaped)</li>
          <li><code className="text-slate-300">{'{date}'}</code> - Current date (<code>toLocaleDateString()</code>)</li>
          <li><code className="text-slate-300">{'{time}'}</code> - Current time (<code>toLocaleTimeString()</code>)</li>
          <li><code className="text-slate-300">{'{page}'}</code> / <code className="text-slate-300">{'{pages}'}</code> - Page number / count (see the note above for browser support)</li>
        </ul>
        <CodeBlock 
          code={`await printer.print('#report', {
  title: 'Annual Report 2024',
  header: '{title}',
  footer: 'Printed on {date} at {time}'
})`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">Function-based Headers</h3>
        <p className="text-slate-400 mb-4">
          For complete control, use a function that receives page information and returns HTML.
          Its return value is inserted as-is, so escape any untrusted text yourself:
        </p>
        <CodeBlock 
          code={`await printer.print('#report', {
  title: 'Q3 Report',
  header: (info) => {
    return \`<div class="header">
      <strong>ACME Corp</strong>
      <span>\${info.title}</span>
    </div>\`
  },
  footer: (info) => {
    const formatted = info.date.toLocaleDateString()
    return \`Printed: \${formatted}\`
  }
})`}
          language="typescript"
        />

        <div className="mt-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
          <h4 className="text-white font-medium mb-2">PageInfo Object</h4>
          <CodeBlock 
            code={`interface PageInfo {
  pageNumber: number   // Printing: always 1; PDF export: the real page number
  totalPages: number   // Printing: always 1; PDF export: the real page count
  title: string        // Document title
  date: Date           // Current date/time
}`}
            language="typescript"
          />
        </div>
      </section>

      {/* Page Breaks */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Page Breaks</h2>
        <p className="text-slate-400 mb-4">
          Control where page breaks occur in your printed document.
        </p>

        <h3 className="text-xl font-medium text-white mb-3">Break Before Elements</h3>
        <CodeBlock 
          code={`// Force page break before h2 elements
await printer.print('#content', {
  pageBreakBefore: 'h2'
})

// Multiple selectors
await printer.print('#content', {
  pageBreakBefore: 'h2, .chapter-start'
})`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">Break After Elements</h3>
        <CodeBlock 
          code={`// Force page break after .section elements
await printer.print('#content', {
  pageBreakAfter: '.section'
})`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">Prevent Breaking Inside</h3>
        <CodeBlock 
          code={`// Prevent page breaks inside tables and figures
await printer.print('#content', {
  avoidBreakInside: 'table, figure, .keep-together'
})`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">CSS Classes</h3>
        <p className="text-slate-400 mb-4">
          You can also use CSS classes directly in your HTML:
        </p>
        <CodeBlock 
          code={`<!-- Force page break before -->
<div class="print-break-before">Chapter 2</div>

<!-- Force page break after -->
<div class="print-break-after">End of Section</div>

<!-- Prevent breaking inside -->
<table class="print-avoid-break">
  ...
</table>`}
          language="html"
        />
      </section>

      {/* React Components */}
      <section>
        <h2 className="text-2xl font-semibold text-white mb-4">React Components</h2>
        <p className="text-slate-400 mb-4">
          Use the PageBreak component in React applications:
        </p>
        <CodeBlock 
          code={`import { PageBreak } from '@oxog/printkit/react'

function Report() {
  return (
    <div>
      <h1>Chapter 1</h1>
      <p>Content...</p>
      
      <PageBreak />
      
      <h1>Chapter 2</h1>
      <p>More content...</p>
    </div>
  )
}`}
          language="tsx"
        />
      </section>
    </div>
  )
}
