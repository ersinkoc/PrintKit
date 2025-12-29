import { Outlet, Link, useLocation } from 'react-router-dom'
import { Printer, Menu, X, Github, BookOpen, Code, FileText, Palette, Layout as LayoutIcon, Eye, Download } from 'lucide-react'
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
]

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const isDocsPage = location.pathname.startsWith('/docs')

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-900/80 backdrop-blur-sm border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-2 text-xl font-bold text-white">
                <Printer className="w-6 h-6 text-slate-400" />
                PrintKit
              </Link>
              <nav className="hidden md:flex items-center gap-6">
                <Link 
                  to="/docs/getting-started" 
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Docs
                </Link>
                <Link 
                  to="/examples" 
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Examples
                </Link>
              </nav>
            </div>
            <div className="flex items-center gap-4">
              <a 
                href="https://github.com/ersinkoc/printkit" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-white transition-colors"
              >
                <Github className="w-5 h-5" />
              </a>
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 text-slate-400 hover:text-white"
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
            bg-slate-900 border-r border-slate-800 overflow-y-auto
            transform transition-transform duration-200 ease-in-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          `}>
            <nav className="p-4 space-y-1">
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
                        ? 'bg-slate-800 text-white' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                      }
                    `}
                  >
                    <Icon className="w-4 h-4" />
                    {item.name}
                  </Link>
                )
              })}
            </nav>
          </aside>
        )}

        {/* Main content */}
        <main className={`flex-1 ${isDocsPage ? 'md:ml-0' : ''}`}>
          <Outlet />
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}
