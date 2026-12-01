import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  Printer, 
  Eye, 
  Download, 
  Layout, 
  Palette, 
  Layers, 
  Code,
  Zap,
  Package,
  FileText,
  Table,
  Image,
  Github,
  ExternalLink,
  Check,
  Copy,
  Play
} from 'lucide-react'
import { createPrinter, createPDFExporter } from '@oxog/printkit'
import { CodeBlock } from '../components/CodeBlock'

const features = [
  {
    icon: Printer,
    title: 'Print Anything',
    description: 'Print elements, HTML strings, URLs, images, JSON, and tables with ease.',
  },
  {
    icon: Eye,
    title: 'Print Preview',
    description: 'Built-in preview modal with zoom controls and page navigation.',
  },
  {
    icon: Download,
    title: 'PDF Export',
    description: 'Export to PDF as blob, base64, data URL, or direct download.',
  },
  {
    icon: Layout,
    title: 'Page Sizes',
    description: 'Support for A4, A3, A5, Letter, Legal, Tabloid, and custom sizes.',
  },
  {
    icon: Palette,
    title: 'Custom Styles',
    description: 'Inject custom styles or copy existing page styles automatically.',
  },
  {
    icon: Layers,
    title: 'Print Queue',
    description: 'Batch printing with priority queue and event handling.',
  },
  {
    icon: Code,
    title: 'React Integration',
    description: 'Hooks and components for seamless React integration.',
  },
  {
    icon: Package,
    title: 'Zero Dependencies',
    description: 'No runtime dependencies. Everything implemented from scratch.',
  },
  {
    icon: Zap,
    title: 'Tree-Shakeable',
    description: 'About 14KB gzipped for the whole core; import only what you use.',
  },
]

const quickExample = `import { createPrinter } from '@oxog/printkit'

const printer = createPrinter()

await printer.print('#invoice', {
  title: 'Invoice #12345',
  pageSize: 'A4',
  header: 'My Company',
  footer: 'Printed on {date}',
})`

const reactExample = `import { useRef } from 'react'
import { usePrint } from '@oxog/printkit/react'

function Invoice() {
  const ref = useRef<HTMLDivElement>(null)
  const { print, isPrinting } = usePrint()
  
  return (
    <>
      <button onClick={() => ref.current && print(ref.current)}>
        {isPrinting ? 'Printing...' : 'Print'}
      </button>
      <div ref={ref}>{/* content */}</div>
    </>
  )
}`

const stats = [
  { label: 'Bundle Size', value: '~14KB', subtext: 'core, minified + gzipped' },
  { label: 'Dependencies', value: '0', subtext: 'zero runtime deps' },
  { label: 'Tests', value: '712', subtext: 'tests passing' },
  { label: 'TypeScript', value: '100%', subtext: 'fully typed' },
]

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  
  return (
    <button
      onClick={handleCopy}
      className="p-2 hover:bg-slate-700 rounded transition-colors"
      title="Copy to clipboard"
    >
      {copied ? (
        <Check className="w-4 h-4 text-green-400" />
      ) : (
        <Copy className="w-4 h-4 text-slate-400" />
      )}
    </button>
  )
}

function LiveDemo() {
  const printRef = useRef<HTMLDivElement>(null)
  const [isPrinting, setIsPrinting] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Prints the invoice below with @oxog/printkit (page styles are copied into the print frame)
  const handlePrint = async () => {
    if (!printRef.current) return
    setIsPrinting(true)
    setError(null)
    try {
      await createPrinter().print(printRef.current, {
        title: 'PrintKit Demo Invoice',
        pageSize: 'A4',
        margin: 15,
        footer: 'Powered by PrintKit - printkit.oxog.dev',
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setIsPrinting(false)
    }
  }

  // Exports the same element to a PDF file with @oxog/printkit
  const handleDownload = async () => {
    if (!printRef.current) return
    setIsExporting(true)
    setError(null)
    try {
      await createPDFExporter().download(printRef.current, 'printkit-demo-invoice.pdf', {
        pageSize: 'A4',
        margin: 15,
        metadata: { title: 'PrintKit Demo Invoice', creator: 'PrintKit' },
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setIsExporting(false)
    }
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="mt-16"
    >
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden max-w-2xl mx-auto">
        <div className="flex items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
            </div>
            <span className="text-sm text-slate-400 ml-2">Live Demo</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              disabled={isExporting}
              className="flex items-center gap-2 px-4 py-1.5 bg-slate-700 text-white rounded-lg text-sm font-medium hover:bg-slate-600 transition-colors disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {isExporting ? 'Exporting...' : 'PDF'}
            </button>
            <button
              onClick={handlePrint}
              disabled={isPrinting}
              className="flex items-center gap-2 px-4 py-1.5 bg-white text-slate-900 rounded-lg text-sm font-medium hover:bg-slate-100 transition-colors disabled:opacity-50"
            >
              {isPrinting ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-400 border-t-slate-900 rounded-full animate-spin"></div>
                  Printing...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Try Print
                </>
              )}
            </button>
          </div>
        </div>
        
        <div ref={printRef} className="p-6 bg-white">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Invoice</h3>
              <p className="text-slate-500 text-sm">INV-2024-001</p>
            </div>
            <div className="text-right text-sm text-slate-600">
              <p>{new Date().toLocaleDateString()}</p>
            </div>
          </div>
          
          <div className="border-t border-slate-200 pt-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="pb-2 font-medium">Item</th>
                  <th className="pb-2 font-medium text-right">Qty</th>
                  <th className="pb-2 font-medium text-right">Price</th>
                </tr>
              </thead>
              <tbody className="text-slate-700">
                <tr className="border-t border-slate-100">
                  <td className="py-2">PrintKit Pro License</td>
                  <td className="py-2 text-right">1</td>
                  <td className="py-2 text-right">$99.00</td>
                </tr>
                <tr className="border-t border-slate-100">
                  <td className="py-2">Priority Support</td>
                  <td className="py-2 text-right">1</td>
                  <td className="py-2 text-right">$49.00</td>
                </tr>
                <tr className="border-t border-slate-100">
                  <td className="py-2">Custom Integration</td>
                  <td className="py-2 text-right">2</td>
                  <td className="py-2 text-right">$300.00</td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 font-semibold text-slate-900">
                  <td className="pt-3" colSpan={2}>Total</td>
                  <td className="pt-3 text-right">$448.00</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
        
        <div className="px-4 py-3 bg-slate-800 border-t border-slate-700 text-center">
          <p className="text-xs text-slate-500">
            {error ? `Error: ${error}` : 'Click "Try Print" or "PDF" - both run @oxog/printkit on the invoice above'}
          </p>
        </div>
      </div>
    </motion.div>
  )
}

export function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="hero-gradient py-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Logo */}
            <div className="flex justify-center mb-6">
              <img src="/logo.svg" alt="PrintKit" className="w-20 h-20" />
            </div>
            
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full text-sm text-slate-400 mb-6 border border-slate-700">
              <Package className="w-4 h-4" />
              v1.1.0 - Zero Dependencies - TypeScript
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Print Management
              <br />
              <span className="bg-gradient-to-r from-slate-400 to-slate-500 bg-clip-text text-transparent">Made Simple</span>
            </h1>
            
            <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
              A lightweight, zero-dependency print toolkit for web applications. 
              Print preview, PDF export, and React integration included.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/docs/getting-started"
                className="w-full sm:w-auto px-6 py-3 bg-white text-slate-900 rounded-lg font-medium hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
              >
                Get Started
                <ExternalLink className="w-4 h-4" />
              </Link>
              <a
                href="https://github.com/ersinkoc/printkit"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-6 py-3 bg-slate-800 text-white rounded-lg font-medium hover:bg-slate-700 transition-colors border border-slate-700 flex items-center justify-center gap-2"
              >
                <Github className="w-5 h-5" />
                View on GitHub
              </a>
            </div>
          </motion.div>

          {/* Install command */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-10 max-w-md mx-auto"
          >
            <div className="bg-slate-900 rounded-lg p-4 font-mono text-sm flex items-center justify-between border border-slate-800">
              <div>
                <span className="text-slate-500">$</span>{' '}
                <span className="text-green-400">npm install</span>{' '}
                <span className="text-white">@oxog/printkit</span>
              </div>
              <CopyButton text="npm install @oxog/printkit" />
            </div>
          </motion.div>
          
          {/* Live Demo */}
          <LiveDemo />
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 px-4 bg-slate-900 border-y border-slate-800">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-slate-400">{stat.label}</div>
                <div className="text-xs text-slate-500">{stat.subtext}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4 bg-slate-950">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">Everything You Need</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              PrintKit provides all the tools you need for print management in web applications.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  className="group bg-slate-900/50 rounded-xl p-6 border border-slate-800 hover:border-slate-700 transition-colors"
                >
                  <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center mb-4 group-hover:bg-slate-700 transition-colors">
                    <Icon className="w-6 h-6 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-slate-400 text-sm">{feature.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Quick Start */}
      <section className="py-24 px-4 bg-slate-900">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">Quick Start</h2>
            <p className="text-slate-400">Get up and running in seconds</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-slate-400" />
                Vanilla JavaScript
              </h3>
              <CodeBlock code={quickExample} language="typescript" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Code className="w-5 h-5 text-slate-400" />
                React Integration
              </h3>
              <CodeBlock code={reactExample} language="tsx" />
            </div>
          </div>
          
        </div>
      </section>

      {/* Print Methods */}
      <section className="py-24 px-4 bg-slate-950">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">Print Anything</h2>
            <p className="text-slate-400">Multiple ways to print your content</p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: Layout, title: 'Elements', desc: 'Print DOM elements by selector or reference' },
              { icon: Code, title: 'HTML', desc: 'Print raw HTML strings' },
              { icon: FileText, title: 'URLs', desc: 'Print content from URLs' },
              { icon: Image, title: 'Images', desc: 'Print single or multiple images' },
              { icon: Layers, title: 'JSON', desc: 'Print formatted JSON with syntax highlighting' },
              { icon: Table, title: 'Tables', desc: 'Print table data with styling options' },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="bg-slate-900/50 rounded-lg p-4 border border-slate-800">
                  <Icon className="w-6 h-6 text-slate-400 mb-2" />
                  <h4 className="font-medium text-white">{item.title}</h4>
                  <p className="text-sm text-slate-400">{item.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 bg-slate-900">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to get started?</h2>
          <p className="text-slate-400 mb-8">
            Install PrintKit and start printing in minutes. No configuration required.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/docs/getting-started"
              className="w-full sm:w-auto px-8 py-3 bg-white text-slate-900 rounded-lg font-medium hover:bg-slate-100 transition-colors"
            >
              Read the Docs
            </Link>
            <Link
              to="/examples"
              className="w-full sm:w-auto px-8 py-3 bg-slate-800 text-white rounded-lg font-medium hover:bg-slate-700 transition-colors border border-slate-700"
            >
              View Examples
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 bg-slate-950 border-t border-slate-800">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img src="/logo.svg" alt="PrintKit" className="w-8 h-8" />
              <span className="font-semibold text-white">PrintKit</span>
            </div>
            
            <div className="flex items-center gap-6 text-sm text-slate-400">
              <Link to="/docs/getting-started" className="hover:text-white transition-colors">Docs</Link>
              <Link to="/examples" className="hover:text-white transition-colors">Examples</Link>
              <Link to="/docs/api" className="hover:text-white transition-colors">API</Link>
              <a 
                href="https://github.com/ersinkoc/printkit"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                GitHub
              </a>
              <a
                href="https://www.npmjs.com/package/@oxog/printkit"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                npm
              </a>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-slate-800 text-center text-sm text-slate-500">
            <p>
              MIT License - Created by{' '}
              <a 
                href="https://github.com/ersinkoc" 
                className="text-slate-400 hover:text-white transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ersin KOC
              </a>
            </p>
            <p className="mt-2">
              Released under the MIT License. Open source and free forever.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
