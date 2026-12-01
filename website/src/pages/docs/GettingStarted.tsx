import { CodeBlock } from '../../components/CodeBlock'

export function GettingStarted() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">Getting Started</h1>
      <p className="text-slate-400 mb-8">
        PrintKit is a zero-dependency print management toolkit for web applications. 
        This guide will help you get started quickly.
      </p>

      {/* Installation */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Installation</h2>
        <p className="text-slate-400 mb-4">
          Install PrintKit using your preferred package manager:
        </p>
        <CodeBlock 
          code="npm install @oxog/printkit" 
          language="bash" 
          title="npm"
        />
        <CodeBlock 
          code="yarn add @oxog/printkit" 
          language="bash" 
          title="yarn"
        />
        <CodeBlock 
          code="pnpm add @oxog/printkit" 
          language="bash" 
          title="pnpm"
        />
      </section>

      {/* Basic Usage */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Basic Usage</h2>
        <p className="text-slate-400 mb-4">
          Create a printer instance and print elements:
        </p>
        <CodeBlock 
          code={`import { createPrinter } from '@oxog/printkit'

// Create a printer instance
const printer = createPrinter()

// Print an element by selector
await printer.print('#content')

// Print with options
await printer.print('#invoice', {
  title: 'Invoice #12345',
  pageSize: 'A4',
  orientation: 'portrait',
  header: 'My Company',
  footer: 'Printed on {date}',
})`}
          language="typescript"
        />
      </section>

      {/* Default Options */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">Default Options</h2>
        <p className="text-slate-400 mb-4">
          Set default options when creating the printer:
        </p>
        <CodeBlock 
          code={`const printer = createPrinter({
  pageSize: 'A4',
  orientation: 'portrait',
  margin: { top: 20, right: 15, bottom: 20, left: 15 },
  copyStyles: true,
  header: 'My Company',
  footer: '{title} - printed on {date}',
})`}
          language="typescript"
        />
      </section>

      {/* React */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-white mb-4">React Integration</h2>
        <p className="text-slate-400 mb-4">
          PrintKit provides hooks and components for React applications:
        </p>
        <CodeBlock 
          code={`import { useRef } from 'react'
import { usePrint, PrintProvider } from '@oxog/printkit/react'

function App() {
  return (
    <PrintProvider defaultOptions={{ pageSize: 'A4' }}>
      <Invoice />
    </PrintProvider>
  )
}

function Invoice() {
  const ref = useRef<HTMLDivElement>(null)
  const { print, isPrinting } = usePrint()
  
  return (
    <>
      <button onClick={() => ref.current && print(ref.current)}>
        {isPrinting ? 'Printing...' : 'Print'}
      </button>
      <div ref={ref}>
        <h1>Invoice #12345</h1>
        {/* Invoice content */}
      </div>
    </>
  )
}`}
          language="tsx"
        />
      </section>

      {/* Next Steps */}
      <section>
        <h2 className="text-2xl font-semibold text-white mb-4">Next Steps</h2>
        <ul className="space-y-3">
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center text-sm flex-shrink-0">1</span>
            <div>
              <p className="text-white font-medium">Learn about print methods</p>
              <p className="text-slate-400 text-sm">Print elements, HTML, URLs, images, and more.</p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center text-sm flex-shrink-0">2</span>
            <div>
              <p className="text-white font-medium">Explore print preview</p>
              <p className="text-slate-400 text-sm">Add a preview modal with zoom and navigation.</p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center text-sm flex-shrink-0">3</span>
            <div>
              <p className="text-white font-medium">Export to PDF</p>
              <p className="text-slate-400 text-sm">Generate PDFs from your content.</p>
            </div>
          </li>
        </ul>
      </section>
    </div>
  )
}
