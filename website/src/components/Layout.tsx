import { Outlet, Link, useLocation } from 'react-router-dom'
import { Menu, X, Github, BookOpen, Code, FileText, Palette, Layout as LayoutIcon, Eye, Download, Printer, List, ExternalLink } from 'lucide-react'
import { useState } from 'react'

const navigation = [
  { name: 'Getting Started', href: '/docs/getting-started', icon: BookOpen },
  { name: 'Printing', href: '/docs/printing', icon: Printer },
  { name: 'Preview', href: '/docs/preview', icon: Eye },
  { name: 'PDF Export', href: '/docs/pdf', icon: Download },
  { name: 'Layout', href: '/docs/layout', icon: LayoutIcon },
  { name: 'Styling', href: '/docs/styling', icon: Palette },
  { name: 'React', href: '/docs/react', icon: Code },
  { name: 'API Reference', href: '/docs/api', icon: FileText },
  { name: 'Changelog', href: '/docs/changelog', icon: List },
]

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const isDocsPage = location.pathname.startsWith('/docs')

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-2.5 text-xl font-bold text-white group">
                <img src="/logo.svg" alt="" className="w-8 h-8 group-hover:scale-110 transition-transform" />
                <span>PrintKit</span>
              </Link>
              <nav className="hidden md:flex items-center gap-6">
                <Link 
                  to="/docs/getting-started" 
                  className={`text-sm font-medium transition-colors ${
                    isDocsPage ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Docs
                </Link>
                <Link 
                  to="/examples" 
                  className={`text-sm font-medium transition-colors ${
                    location.pathname === '/examples' ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Examples
                </Link>
                <Link 
                  to="/docs/api" 
                  className="text-sm font-medium text-slate-400 hover:text-white transition-colors"
                >
                  API
                </Link>
              </nav>
            </div>
            <div className="flex items-center gap-3">
              {/* npm badge */}
              <a
                href="https://www.npmjs.com/package/@oxog/printkit"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 rounded-full text-xs text-slate-400 hover:text-white transition-colors border border-slate-700"
              >
                <span className="text-red-400">npm</span>
                <span>@oxog/printkit</span>
              </a>
              <a 
                href="https://github.com/ersinkoc/printkit" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2 text-slate-400 hover:text-white transition-colors hover:bg-slate-800 rounded-lg"
                title="View on GitHub"
              >
                <Github className="w-5 h-5" />
              </a>
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex pt-16">
        {/* Sidebar */}
        {isDocsPage && (
          <aside className={`
            fixed md:sticky top-16 left-0 z-40 w-64 h-[calc(100vh-4rem)] 
            bg-slate-900/95 backdrop-blur-md border-r border-slate-800 overflow-y-auto
            transform transition-transform duration-200 ease-in-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          `}>
            <nav className="p-4 space-y-1">
              <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Documentation
              </div>
              {navigation.map((item) => {
                const isActive = location.pathname === item.href
                const Icon = item.icon
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`
                      flex items-center gap-3 px-3 py-2 rounded-lg text-sm
                      transition-colors
                      ${isActive 
                        ? 'bg-slate-800 text-white font-medium' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                      }
                    `}
                  >
                    <Icon className="w-4 h-4" />
                    {item.name}
                  </Link>
                )
              })}
              
              {/* External links */}
              <div className="pt-4 mt-4 border-t border-slate-800">
                <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Resources
                </div>
                <a
                  href="https://github.com/ersinkoc/printkit"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors"
                >
                  <Github className="w-4 h-4" />
                  GitHub
                  <ExternalLink className="w-3 h-3 ml-auto" />
                </a>
                <a
                  href="https://www.npmjs.com/package/@oxog/printkit"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M0 7.334v8h6.666v1.332H12v-1.332h12v-8H0zm6.666 6.664H5.334v-4H3.999v4H1.335V8.667h5.331v5.331zm4 0v1.336H8.001V8.667h5.334v5.332h-2.669v-.001zm12.001 0h-1.33v-4h-1.336v4h-1.335v-4h-1.33v4h-2.671V8.667h8.002v5.331zM10.665 10H12v2.667h-1.335V10z"/>
                  </svg>
                  npm
                  <ExternalLink className="w-3 h-3 ml-auto" />
                </a>
              </div>
            </nav>
          </aside>
        )}

        {/* Main content */}
        <main className={`flex-1 min-w-0 ${isDocsPage ? 'md:ml-0' : ''}`}>
          <Outlet />
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}
