# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-12-29

### Added

#### Core Features
- **Print Management**: Complete print functionality for DOM elements, HTML strings, URLs, images, JSON, and table data
- **PDF Export**: Client-side PDF generation without external dependencies
  - Export to Blob, Base64, Data URL
  - Direct download functionality
  - Progress tracking support
- **Print Preview**: Modal-based preview with zoom, navigation, and print/download actions
- **Print Queue**: Manage multiple print jobs with priority, retry, and cancellation

#### React Integration
- **Components**:
  - `PrintProvider` - Context provider for global print options
  - `Printable` - Wrapper component with ref-based print control
  - `PrintButton` - Customizable button with render prop support
  - `PrintPreview` - Modal preview component with controlled/uncontrolled modes
  - `NoPrint` - Hide content from print output
  - `PrintOnly` - Show content only in print output
  - `PageBreak` - Insert page breaks in print layout

- **Hooks**:
  - `usePrint` - Print functionality with loading/error states
  - `usePDF` - PDF export with progress tracking
  - `usePrintPreview` - Preview modal control
  - `usePrintContext` - Access global print context

#### Layout & Styling
- **Page Configuration**: A3, A4, A5, Letter, Legal, Tabloid, and custom sizes
- **Orientation**: Portrait and landscape support
- **Margins**: Configurable margins with multiple unit support (mm, cm, in, pt, px)
- **Headers/Footers**: Template-based with placeholder support ({page}, {pages}, {title}, {date}, {time})
- **Page Breaks**: CSS classes and functions for break control
- **Style Copying**: Automatic copying of document styles to print output

#### Developer Experience
- **TypeScript**: Full type definitions with strict mode
- **Zero Dependencies**: Core library has no runtime dependencies
- **Tree-Shakeable**: ES modules with proper exports
- **Dual Package**: ESM and CommonJS support

### Technical Details
- 656 unit tests with 98%+ code coverage
- Supports React 17+ and 18+
- Node.js 18+ required for development
- Works in all modern browsers

### Documentation
- Comprehensive README with usage examples
- API documentation
- TypeScript type exports

---

## [Unreleased]

### Planned
- Server-side rendering improvements
- Additional PDF customization options
- More page size presets
- Enhanced accessibility features
