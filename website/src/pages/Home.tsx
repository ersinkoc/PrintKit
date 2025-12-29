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
  Image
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
    description: 'Less than 4KB minified + gzipped for the core package.',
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

const reactExample = `import { usePrint, PrintButton } from '@oxog/printkit/react'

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

export function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="hero-gradient py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full text-sm text-slate-400 mb-6">
              <Package className="w-4 h-4" />
              v1.0.0 - Zero Dependencies
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Print Management
              <br />
              <span className="text-slate-400">Made Simple</span>
            </h1>
            <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
              A lightweight, zero-dependency print toolkit for web applications. 
              Print preview, PDF export, and React integration included.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/docs/getting-started"
                className="px-6 py-3 bg-white text-slate-900 rounded-lg font-medium hover:bg-slate-100 transition-colors"
              >
                Get Started
              </Link>
              <a
                href="https://github.com/ersinkoc/printkit"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-slate-800 text-white rounded-lg font-medium hover:bg-slate-700 transition-colors"
              >
                View on GitHub
              </a>
            </div>
          </motion.div>

          {/* Install command */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-12 max-w-md mx-auto"
          >
            <div className="bg-slate-900 rounded-lg p-4 font-mono text-sm">
              <span className="text-slate-500">$</span>{' '}
              <span className="text-green-400">npm install</span>{' '}
              <span className="text-white">@oxog/printkit</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4 bg-slate-900">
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
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="feature-card bg-slate-800/50 rounded-xl p-6 border border-slate-700"
                >
                  <Icon className="w-8 h-8 text-slate-400 mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-slate-400 text-sm">{feature.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Quick Start */}
      <section className="py-24 px-4 bg-slate-950">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">Quick Start</h2>
            <p className="text-slate-400">Get up and running in seconds</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-slate-400" />
                Basic Usage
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
      <section className="py-24 px-4 bg-slate-900">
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
                <div key={item.title} className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                  <Icon className="w-6 h-6 text-slate-400 mb-2" />
                  <h4 className="font-medium text-white">{item.title}</h4>
                  <p className="text-sm text-slate-400">{item.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 bg-slate-950 border-t border-slate-800">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 text-slate-400 mb-4">
            <Printer className="w-5 h-5" />
            <span className="font-semibold">PrintKit</span>
          </div>
          <p className="text-slate-500 text-sm">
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
        </div>
      </footer>
    </div>
  )
}
