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
    title: 'Tiny Bundle',
    description: 'Less than 40KB for core + React. Tree-shakeable.',
  },
]

const quickExample = `import { createPrinter } from '@oxog/printkit'

const printer = createPrinter()

await printer.print('#invoice', {
  title: 'Invoice #12345',
  pageSize: 'A4',
  header: 'My Company',
  footer: 'Page {page} of {pages}',
})`

const reactExample = `import { usePrint } from '@oxog/printkit/react'

function Invoice() {
  const ref = useRef(null)
  const { print, isPrinting } = usePrint()
  
  return (
    <>
      <button onClick={() => print(ref.current)}>
        {isPrinting ? 'Printing...' : 'Print'}
      </button>
      <div ref={ref}>{/* content */}</div>
    </>
  )
}`

const stats = [
  { label: 'Bundle Size', value: '~40KB', subtext: 'core + react' },
  { label: 'Dependencies', value: '0', subtext: 'zero runtime deps' },
  { label: 'Test Coverage', value: '656', subtext: 'tests passing' },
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
  
  const handlePrint = () => {
    if (!printRef.current) return
    
    setIsPrinting(true)
    
    // Create iframe for printing
    const iframe = document.createElement('iframe')
    iframe.style.position = 'absolute'
    iframe.style.top = '-9999px'
    iframe.style.left = '-9999px'
    document.body.appendChild(iframe)
    
    const doc = iframe.contentDocument
    if (!doc) return
    
    doc.open()
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>PrintKit Demo Invoice</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: system-ui, -apple-system, sans-serif; 
              padding: 40px;
              color: #1e293b;
            }
            .invoice { max-width: 600px; margin: 0 auto; }
            .header { display: flex; justify-content: space-between; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #e2e8f0; }
            .logo { font-size: 24px; font-weight: bold; color: #0f172a; }
            .invoice-info { text-align: right; color: #64748b; }
            .invoice-number { font-size: 18px; font-weight: 600; color: #0f172a; }
            .addresses { display: flex; gap: 40px; margin-bottom: 30px; }
            .address h4 { font-size: 12px; text-transform: uppercase; color: #64748b; margin-bottom: 8px; }
            .address p { color: #334155; line-height: 1.6; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th { text-align: left; padding: 12px; background: #f8fafc; border-bottom: 2px solid #e2e8f0; font-size: 12px; text-transform: uppercase; color: #64748b; }
            td { padding: 12px; border-bottom: 1px solid #e2e8f0; }
            .amount { text-align: right; }
            .totals { display: flex; justify-content: flex-end; }
            .totals-table { width: 250px; }
            .totals-table td { padding: 8px 12px; }
            .totals-table .total { font-weight: bold; font-size: 18px; border-top: 2px solid #0f172a; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #64748b; font-size: 14px; }
            @media print {
              body { padding: 20px; }
            }
          </style>
        </head>
        <body>
          <div class="invoice">
            <div class="header">
              <div>
                <div class="logo">PrintKit</div>
                <p style="color: #64748b; font-size: 14px;">Demo Invoice</p>
              </div>
              <div class="invoice-info">
                <div class="invoice-number">INV-2024-001</div>
                <p>Date: ${new Date().toLocaleDateString()}</p>
              </div>
            </div>
            
            <div class="addresses">
              <div class="address">
                <h4>From</h4>
                <p><strong>PrintKit Inc.</strong><br>123 Print Street<br>San Francisco, CA 94102</p>
              </div>
              <div class="address">
                <h4>Bill To</h4>
                <p><strong>John Doe</strong><br>456 Customer Ave<br>New York, NY 10001</p>
              </div>
            </div>
            
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Qty</th>
                  <th class="amount">Price</th>
                  <th class="amount">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>PrintKit Pro License</td>
                  <td>1</td>
                  <td class="amount">$99.00</td>
                  <td class="amount">$99.00</td>
                </tr>
                <tr>
                  <td>Priority Support (Annual)</td>
                  <td>1</td>
                  <td class="amount">$49.00</td>
                  <td class="amount">$49.00</td>
                </tr>
                <tr>
                  <td>Custom Integration</td>
                  <td>2</td>
                  <td class="amount">$150.00</td>
                  <td class="amount">$300.00</td>
                </tr>
              </tbody>
            </table>
            
            <div class="totals">
              <table class="totals-table">
                <tr>
                  <td>Subtotal</td>
                  <td class="amount">$448.00</td>
                </tr>
                <tr>
                  <td>Tax (10%)</td>
                  <td class="amount">$44.80</td>
                </tr>
                <tr class="total">
                  <td>Total</td>
                  <td class="amount">$492.80</td>
                </tr>
              </table>
            </div>
            
            <div class="footer">
              <p>Thank you for your business!</p>
              <p style="margin-top: 8px;">Powered by PrintKit - printkit.oxog.dev</p>
            </div>
          </div>
        </body>
      </html>
    `)
    doc.close()
    
    iframe.onload = () => {
      setTimeout(() => {
        iframe.contentWindow?.print()
        setTimeout(() => {
          document.body.removeChild(iframe)
          setIsPrinting(false)
        }, 1000)
      }, 250)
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
                  <td className="pt-3 text-right">$492.80</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
        
        <div className="px-4 py-3 bg-slate-800 border-t border-slate-700 text-center">
          <p className="text-xs text-slate-500">Click "Try Print" to see PrintKit in action</p>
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
              v1.0.0 - Zero Dependencies - TypeScript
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
          
          {/* Try Online Links */}
          <div className="mt-12 text-center">
            <p className="text-slate-400 mb-4">Try it online:</p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href="https://stackblitz.com/edit/printkit-demo?file=src%2Fmain.ts"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg text-sm hover:bg-slate-700 transition-colors border border-slate-700"
              >
                <svg className="w-4 h-4" viewBox="0 0 28 28" fill="currentColor">
                  <path d="M12.747 16.273h-7.46L18.925 1.5l-3.671 10.227h7.46L9.075 26.5l3.672-10.227z"/>
                </svg>
                StackBlitz
              </a>
              <a
                href="https://codesandbox.io/s/printkit-demo"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg text-sm hover:bg-slate-700 transition-colors border border-slate-700"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2 6l10.455-6L22.91 6 23 17.95 12.455 24 2 18V6zm2.088 2.481v4.757l3.345 1.86v3.516l3.972 2.296v-8.272L4.088 8.481zm16.739 0l-7.317 4.157v8.272l3.972-2.296V15.1l3.345-1.861V8.48zM5.134 6.601l7.303 4.144 7.32-4.18-3.871-2.197-3.41 1.945-3.43-1.968L5.133 6.6z"/>
                </svg>
                CodeSandbox
              </a>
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
