import { CodeBlock } from '../../components/CodeBlock'

export function Styling() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">Styling</h1>
      <p className="text-slate-400 mb-8">
        Control how your content appears in print with custom styles, CSS copying, and print-specific classes.
      </p>

      {/* Copy Styles */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Copy Existing Styles</h2>
        <p className="text-slate-400 mb-4">
          By default, PrintKit copies your page's stylesheets to maintain consistent appearance.
        </p>
        <CodeBlock 
          code={`// Copy styles enabled by default
await printer.print('#content')

// Explicitly enable style copying
await printer.print('#content', {
  copyStyles: true
})

// Disable style copying for clean slate
await printer.print('#content', {
  copyStyles: false
})`}
          language="typescript"
        />
      </section>

      {/* Custom Styles */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Custom Styles</h2>
        <p className="text-slate-400 mb-4">
          Add custom CSS styles specifically for printing.
        </p>

        <h3 className="text-xl font-medium text-white mb-3">Inline Styles</h3>
        <CodeBlock 
          code={`await printer.print('#content', {
  styles: \`
    body {
      font-family: Georgia, serif;
      font-size: 12pt;
      line-height: 1.6;
    }
    
    h1 {
      font-size: 24pt;
      margin-bottom: 20px;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
    }
    
    th, td {
      border: 1px solid #333;
      padding: 8px;
    }
  \`
})`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">Multiple Style Blocks</h3>
        <CodeBlock 
          code={`await printer.print('#content', {
  styles: [
    \`body { font-family: Arial, sans-serif; }\`,
    \`table { border-collapse: collapse; }\`,
    \`.highlight { background: #ffffcc; }\`
  ]
})`}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">External Stylesheets</h3>
        <p className="text-slate-400 mb-4">
          Added as <code>&lt;link rel="stylesheet"&gt;</code> tags to the print document:
        </p>
        <CodeBlock 
          code={`await printer.print('#content', {
  styleSheets: [
    '/css/print.css',
    '/css/tables.css'
  ]
})`}
          language="typescript"
        />
      </section>

      {/* Print-Specific Classes */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Print-Specific Classes</h2>
        <p className="text-slate-400 mb-4">
          PrintKit includes utility classes for controlling print visibility. They are defined in the
          document PrintKit prints; on your own page a <code>.print-only</code> element stays visible unless you
          hide it yourself (for example with <code>injectPrintStyles(getDefaultPrintStyles())</code>, or the React
          {' '}<code>&lt;PrintOnly&gt;</code> component, which renders with <code>display: none</code>).
        </p>

        <h3 className="text-xl font-medium text-white mb-3">Visibility Classes</h3>
        <div className="overflow-x-auto mb-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300">Class</th>
                <th className="text-left py-3 px-4 text-slate-300">Description</th>
              </tr>
            </thead>
            <tbody className="text-slate-400">
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4"><code>.print-only</code></td>
                <td className="py-3 px-4">Only visible when printing</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4"><code>.print-hide</code> / <code>.no-print</code></td>
                <td className="py-3 px-4">Hidden when printing</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4"><code>.print-break-before</code></td>
                <td className="py-3 px-4">Page break before element</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4"><code>.print-break-after</code></td>
                <td className="py-3 px-4">Page break after element</td>
              </tr>
              <tr>
                <td className="py-3 px-4"><code>.print-avoid-break</code></td>
                <td className="py-3 px-4">Prevent page break inside</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CodeBlock 
          code={`<!-- Hidden on screen, visible in print -->
<div class="print-only">
  This appears only when printing.
</div>

<!-- Visible on screen, hidden in print -->
<nav class="no-print">
  Navigation menu - won't be printed
</nav>

<!-- Control page breaks -->
<div class="print-break-before">
  Starts on a new page
</div>

<table class="print-avoid-break">
  <!-- Table won't be split across pages -->
</table>`}
          language="html"
        />
      </section>

      {/* Print Background */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Print Background Colors</h2>
        <p className="text-slate-400 mb-4">
          Browsers normally drop background colors when printing. PrintKit's default print styles set
          {' '}<code>print-color-adjust: exact</code>, so backgrounds are printed by default
          ({' '}<code>printBackground</code> defaults to <code>true</code>). Setting it to <code>false</code> removes
          background colours and images from every element.
        </p>
        <CodeBlock 
          code={`await printer.print('#content', {
  printBackground: false  // no background colours or images
})`}
          language="typescript"
        />
        <div className="mt-4 p-4 bg-amber-900/20 border border-amber-700/50 rounded-lg">
          <p className="text-amber-200 text-sm">
            <strong>Note:</strong> The user may need to enable "Background graphics" in their browser's 
            print dialog for this to work.
          </p>
        </div>
      </section>

      {/* Common Print Styles */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Common Print Styles</h2>
        <p className="text-slate-400 mb-4">
          Here are some commonly used print styles for better output:
        </p>

        <h3 className="text-xl font-medium text-white mb-3">Typography</h3>
        <CodeBlock 
          code={`const typographyStyles = \`
  body {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 12pt;
    line-height: 1.5;
    color: #000;
  }
  
  h1 { font-size: 24pt; margin-bottom: 12pt; }
  h2 { font-size: 18pt; margin-bottom: 10pt; }
  h3 { font-size: 14pt; margin-bottom: 8pt; }
  
  p { margin-bottom: 12pt; }
\``}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">Tables</h3>
        <CodeBlock 
          code={`const tableStyles = \`
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 20px 0;
  }
  
  th, td {
    border: 1px solid #333;
    padding: 8px 12px;
    text-align: left;
  }
  
  th {
    background-color: #f0f0f0;
    font-weight: bold;
  }
  
  tr:nth-child(even) {
    background-color: #f9f9f9;
  }
\``}
          language="typescript"
        />

        <h3 className="text-xl font-medium text-white mb-3 mt-6">Links</h3>
        <CodeBlock 
          code={`const linkStyles = \`
  /* Show URL after links */
  a[href^="http"]::after {
    content: " (" attr(href) ")";
    font-size: 10pt;
    color: #666;
  }
  
  /* Don't show URL for internal links */
  a[href^="#"]::after {
    content: none;
  }
\``}
          language="typescript"
        />
      </section>

      {/* React Components */}
      <section>
        <h2 className="text-2xl font-semibold text-white mb-4">React Components</h2>
        <p className="text-slate-400 mb-4">
          Use PrintOnly and NoPrint components in React:
        </p>
        <CodeBlock 
          code={`import { PrintOnly, NoPrint } from '@oxog/printkit/react'

function Invoice({ handlePrint }: { handlePrint: () => void }) {
  return (
    <div>
      {/* Hidden in print */}
      <NoPrint>
        <button onClick={handlePrint}>Print Invoice</button>
      </NoPrint>
      
      <h1>Invoice #12345</h1>
      
      {/* Only visible in print */}
      <PrintOnly>
        <p>Thank you for your business!</p>
        <p>For questions, call 1-800-EXAMPLE</p>
      </PrintOnly>
      
      <table>
        {/* Invoice items */}
      </table>
    </div>
  )
}`}
          language="tsx"
        />
      </section>
    </div>
  )
}
