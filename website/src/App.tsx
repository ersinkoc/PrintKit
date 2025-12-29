import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { GettingStarted } from './pages/docs/GettingStarted'
import { PrintingElements } from './pages/docs/PrintingElements'
import { PrintPreview } from './pages/docs/PrintPreview'
import { PDFExport } from './pages/docs/PDFExport'
import { PageLayout } from './pages/docs/PageLayout'
import { Styling } from './pages/docs/Styling'
import { ReactGuide } from './pages/docs/ReactGuide'
import { APIReference } from './pages/docs/APIReference'
import { Changelog } from './pages/docs/Changelog'
import { Examples } from './pages/Examples'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="docs">
            <Route path="getting-started" element={<GettingStarted />} />
            <Route path="printing" element={<PrintingElements />} />
            <Route path="preview" element={<PrintPreview />} />
            <Route path="pdf" element={<PDFExport />} />
            <Route path="layout" element={<PageLayout />} />
            <Route path="styling" element={<Styling />} />
            <Route path="react" element={<ReactGuide />} />
            <Route path="api" element={<APIReference />} />
            <Route path="changelog" element={<Changelog />} />
          </Route>
          <Route path="examples" element={<Examples />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
