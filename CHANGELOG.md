# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- An `onError` callback that threw was called a second time with its own error, and the print rejected with that
  error instead of the print failure. The handler's error is now logged (`[PrintKit] Error in onError:`) and the
  print rejects with the original failure.
- `PrintButton`: a throwing `onClick` or `onPrintError` became an unhandled promise rejection, a throwing
  `onPrintStart` cancelled the print without a trace, and an error thrown by `onPrintComplete` was dropped silently.
  These errors are now logged with the `[PrintKit]` prefix; the print still runs, and a finished print is not
  reported as a failure.
- `PrintQueue`: errors of `queue.on()` listeners were logged without the package name, and an async listener that
  rejected became an unhandled rejection. Both are now logged with the `[PrintKit]` prefix.
- Print preview: the toolbar's Print and Download buttons dropped a throwing `onPrint` / `onDownload`, and any
  failure when no `onError` was set, without a trace; closing with Escape or the Close button let a throwing
  `onClose` escape as an uncaught exception. These are now logged with the `[PrintKit]` prefix (failures `onError`
  already received are not logged again). `destroy()` finishes its cleanup when `onClose` throws.

## [1.3.5] - 2026-12-04

### Fixed

- `waitForImages(element, Infinity)` (or any timeout above 2^31-1 ms) now waits
  for the images without a cap. Timers clamp such delays to about 1 ms, so it
  resolved at once, before any image had loaded.

## [1.3.4] - 2026-12-03

### Fixed

- Header/footer templates: a title containing `$&`, `$'`, `` $` `` or `$$` is now
  inserted for `{title}` as written. It was read as a `String.replace` pattern, so
  `title: 'Price $& total'` printed `Price {title}amp; total`.

## [1.3.3] - 2026-12-02

### Documentation

- README examples are now tested verbatim (`tests/readme/readme-examples.test.tsx`,
  with a drift guard). Fixed examples that did not compile or misled:
  `printer.print(document.getElementById('content'))` passed `HTMLElement | null`
  (now `...('content')!`); `onProgress` was listed under `PrintOptions`, but only
  PDF export takes it (the options block now shows `PDFOptions` with `quality`,
  `scale`, `metadata` and `onProgress`); the preview example awaits `print()` and
  `download()`; the React example marks its unawaited `print()` calls with `void`
  like `download()`; the `jobError` listener uses its `job` argument.

## [1.3.2] - 2026-12-02

### Added

- **Real-browser test suite** (`npm run test:browser`, `vitest.config.browser.mts`,
  `tests/browser`; Vitest browser mode with Playwright's Chromium): the hidden
  print frame (printed from its own window, removed afterwards, no script in its
  document), slow, lazy and stalled images before `print()`, `@page` sizes,
  margins and page breaks laid out by Chromium's print engine, the preview
  dialog with real Tab / Shift+Tab / Escape presses (focus trap, focus restore),
  its paper-size layout and zoom, PDF export rendered through SVG and canvas,
  and `download()` revoking its object URL only after the browser has the file.
  It runs in the `Browser tests` workflow, not in `npm run check`; locally
  `PW_CHANNEL=chrome npm run test:browser` uses an installed Chrome.

### Fixed

- **Focus could leave the print preview dialog.** The focus trap counted
  controls the browser cannot tab to (hidden with `display: none`, inside a
  closed `<details>`, `tabindex="-1"`, inert) and missed ones it can (a
  `<summary>`, `contenteditable`, `iframe`, media with `controls`). When the
  previewed content ended with such an element, Tab from the last real control
  moved focus to the page behind the modal. Only rendered tab stops count now
  (`checkVisibility()` where available).
- **A stalled image kept the page from printing.** An image request that never
  finished held back the print frame's `load` event, and after 30 seconds the
  print failed with `IFRAME_LOAD_FAILED`. The frame now waits at most
  10 seconds for its images and stylesheets and then prints without the ones
  that are still missing.

## [1.3.1] - 2026-12-02

### Fixed

- **Print preview and PDF export options were not validated.**
  `createPrintPreview()` and the PDF exporter (`toBlob()`, `toBase64()`,
  `toDataURL()`, `download()`, `downloadHTML()`) now warn about an invalid page
  size, orientation or negative margin the same way the `Printer` methods do
  (a custom size missing `width` or `height` uses A4).
- **An invalid PDF `scale` broke the export.** A `scale` of `0`, a negative
  number, `NaN`, `Infinity` or a non-number rendered empty page canvases (and
  the export failed with "could not encode the page as JPEG"). It now falls
  back to the default scale of 2 with a warning.

## [1.3.0] - 2026-12-02

### Fixed

- **Print preview zoomed out on "+" from an off-grid zoom.** `zoomIn()` (and the
  toolbar `+` button / `Ctrl +`) from a level that is not one of the preset
  steps — `modal: { zoom: 80 }` or `setZoom(110)` — jumped to 25%. It now goes
  to the next preset above the current level (80 → 100, 110 → 125), and
  `zoomOut()` to the next preset below it (110 → 100).
- **An unknown `pageSize` name produced a zero-sized page.** A name that is not
  one of `A3`, `A4`, `A5`, `Letter`, `Legal`, `Tabloid` (for example `'a4'` or
  `'B5'` from a settings file) printed with `@page { size: 0mm 0mm }`, rendered
  a 0×0 preview page and broke PDF export, although the warning said the default
  would be used. It now falls back to A4. Names such as `'toString'` no longer
  throw.
- **`onError` was not called for failures before printing started.** The
  `Printer` methods (`print()`, `printHTML()`, `printImage()`, `printImages()`,
  `printJSON()`, `printTable()`) only reported failures from the print frame
  itself; a target that was not found, empty HTML, an image that failed to load,
  invalid table data or an unsupported environment rejected the promise without
  calling `onError`. Every failure is now reported once through `onError`
  (including one set with `createPrinter()` / `setDefaultOptions()`), and the
  same error is still thrown.
- **The print preview was not an accessible dialog.** It is now a
  `role="dialog"` with `aria-modal="true"`, labelled by a visually hidden title
  ("Print preview: <title>"). Opening it moves focus to its first control (or
  the dialog), Tab / Shift+Tab stay inside it, Escape still closes it, and
  closing it returns focus to the element that was focused before.
- **Options passed to a single print call were not validated.** `print()`,
  `printHTML()` and the other `Printer` methods now warn about an invalid page
  size, orientation or negative margin the same way `createPrinter()` does. A
  custom `pageSize` missing `width` or `height` now falls back to A4 (with the
  warning) instead of printing a `0mm` side.
- **`printURLViaIframe()` could hang forever.** A page that never loads now
  rejects after 30 seconds (optional third argument) with an
  `IFRAME_LOAD_FAILED` error, calls `onError` and removes the iframe.
- **PDF download could be cancelled by revoking the file URL too early.**
  `download()` now revokes the object URL after the click has been handled
  instead of right after `click()`.

## [1.2.0] - 2026-12-02

### Changed

- `@types/react` (`>=17.0.0`) is declared as an optional peer dependency: the
  declarations of `@oxog/printkit/react` import `react`, so TypeScript users of
  the React adapter need it. npm does not install optional peers, and the
  package's runtime is unchanged.
- `engines.node` is written as `>=18` (was `>=18.0.0`; same range).
- Type declarations: the optional `options` parameters of `printImage()`,
  `printImages()`, `download()`, `downloadHTML()` and the `target` parameter of
  the `PrintError` constructor are declared `options?: T` instead of
  `options?: T | undefined` (the same type; an optional parameter always admits
  `undefined`).
- Tooling: adopted oxog-standard (ESLint 10 with typescript-eslint type-checked
  rules, TypeScript 5.9, tsup 8.5, publint and Are The Types Wrong in
  `test:package`, managed CI and tag-triggered npm Trusted Publishing). Lint
  fixes in the sources do not change behaviour: `PrintButton` wraps its async
  click handler (`onClick={(e) => { void handleClick(e) }}`), and type-only
  imports and redundant type assertions were cleaned up. The built JavaScript is
  otherwise unchanged apart from minifier identifier names and chunk file hashes.

## [1.1.1] - 2026-12-01

### Security

- **`sanitizeHTML()` could be bypassed with mutation XSS.** Markup such as
  `<math><mtext><table><mglyph><style><img src=x onerror=alert(1)>` survived
  sanitizing and turned into a live `<img onerror>` once the print frame parsed
  it, running script with your page's origin (`printHTML()`, `printURL()`,
  `downloadHTML()`). The sanitizer now keeps only an allow-list of HTML and SVG
  elements and attributes (MathML, `<template>`, `<foreignObject>`, SVG
  animation, comments and unknown attributes are removed; unknown elements are
  replaced by their content), and parses and sanitizes its own output again
  until it no longer changes. A corpus of known mutation-XSS vectors is part of
  the test suite. For untrusted HTML we still recommend a dedicated sanitizer
  such as DOMPurify.
- The print document now carries a Content-Security-Policy
  (`script-src 'none'; base-uri 'none'`), so script cannot run in the print
  frame even if markup slipped through. Printing is unaffected.

### Fixed

- **`{page}` and `{pages}` in headers and footers were always "1".** A string
  template that uses them is now printed in a CSS `@page` margin box and shows
  the real page number and count on every page, in browsers that support margin
  boxes (Chrome, Edge and other Chromium browsers 131+; the template is printed
  as text). Firefox and Safari do not support margin boxes yet: there the
  header/footer is printed once, as before, and the two placeholders are left
  empty instead of showing a wrong number. Function templates are still called
  once with page 1 of 1 when printing.
- **PDF export used only the first element and ignored `styles`, `header` and
  `footer`.** Every element of the target is now exported, each starting on a
  new page; `styles` is applied to the exported content (scoped to it, the page
  itself is not restyled; `@media print` rules apply); `header` and `footer` are
  drawn on every page with the real `{page}`/`{pages}` (function templates
  receive the real page number too).
- `<PrintPreview target={element}>` ignored an element passed as `target`; it now
  previews it (selectors kept working).
- `onError: (error: PrintError) => …` with the exported `PrintError` class failed
  to type-check under `strict`; the class's `target` is optional now, like the
  interface's.
- The React declarations failed to compile with React 19 types (global `JSX`
  namespace, `RefObject<HTMLElement>` refusing `useRef<HTMLDivElement>(null)`).
  They now use `React.JSX` and accept `RefObject<T | null>`, and are checked
  against both React 18 and React 19 types.
- `printBackground: false` only made the `<body>` background white; it now
  removes background colours and images from every element.
- `PrintJSONOptions.collapsible` has no effect (printed output cannot be
  collapsed); it is now documented and marked deprecated instead of implied to
  work.

## [1.1.0] - 2026-11-30

### Fixed

- **PDF export produced blank pages.** `createPDFExporter()` (and `usePDF`,
  `PrintPreview.download()`) rendered an empty white canvas instead of the
  element. The element is now laid out at the printable page width, captured
  with its computed styles and rasterized, and content taller than one page is
  split across several PDF pages (previously always one page).
- `PrintPreview.download()` / the preview toolbar's "Download" button opened the
  print dialog and logged to the console instead of downloading a PDF.
- PDF metadata with non-ASCII text (e.g. `"Fatura — 日本語"`) was written as
  truncated bytes; it is now stored as UTF-16 and shows correctly in PDF
  viewers. `metadata.creator` was ignored and is now written. `onProgress` was
  never called and now reports 0–100.
- **Script injection into the print frame (same origin as your page):**
  - the `title` option was inserted into `<title>` unescaped;
  - the `{title}` header/footer placeholder was inserted as HTML;
  - `printImage()` inserted the image URL and its alt text (`title`) unescaped;
  - table `cellStyles`/`headerStyles`/`tableStyles`, `styles` and
    `styleSheets` could break out of their attribute or `<style>` element;
  - `sanitizeHTML()` (used by `printHTML()`/`printURL()`) was regex based and
    let through unquoted handlers (`<img src=x onerror=...>`),
    `<svg/onload=...>`, `</script >`, `<iframe srcdoc>`, `<object>`, `<base>`,
    `<meta http-equiv=refresh>` and more. It is now DOM based, and it no longer
    rewrites ordinary text (it used to delete words such as `condition="…"`
    and the text `javascript:`). Outside a browser it HTML-escapes its input.
- `PDFExporter.downloadHTML()` inserted the HTML into the live page with
  `innerHTML`, so inline event handlers in it ran on your page; the HTML is now
  sanitized first.
- Printing a complete HTML document (`printHTML()` with `<html>`, `printURL()`)
  dropped its `<link rel="stylesheet">` tags (they were put inside a `<style>`
  element as text); they are now loaded, resolved against the fetched URL.
- Printed form controls showed their initial values instead of what the user
  typed, checked or selected. Password and file input values are never copied
  into the print document.
- `<canvas>` elements (e.g. charts) printed blank; they are now printed as images.
- Printing an element containing an off-screen `loading="lazy"` image never
  finished (it waited forever for the image). Image waits are now capped at 10
  seconds, and lazy images are loaded eagerly in the print copy.
- Waiting for images overwrote the page's own `img.onload`/`onerror` handlers.
- `<script>` elements and inline handlers inside a printed element ran again in
  the print frame; they are now removed from the print copy.
- The hidden print iframe was left in the page when its document could not be
  written or did not load in time.
- `onError` was called twice when `printURL()` failed while printing, and was not
  called when `onBeforePrint` threw. The preview toolbar's Print/Download buttons
  left unhandled promise rejections on failure (errors now go to `onError`).
- `usePrint` re-applied its options on every render, so `styles` and
  `styleSheets` were duplicated once per render; `PrintButton` applied its
  `options` twice.
- `PrintError` thrown by the React hooks was a different class from the one
  exported by `@oxog/printkit` (each entry bundled its own copy of the core), so
  `isPrintError()` / `instanceof PrintError` returned false for them.
- `margin: '20mm'` (a single CSS length string, as the README shows) was
  ignored and the default 10mm margin used.
- `printJSON()` with a function or symbol failed with a `TypeError` instead of a
  `PrintError`; passing a non-element (e.g. a component ref object) to `print()`
  failed with a `TypeError` instead of `ELEMENT_NOT_FOUND`.
- Calling `queue.printAll()` while it was already running printed two jobs at
  the same time.
- The README React example passed a `Printable` ref object (not an element) to
  `print()`/`download()` and did not type-check; the queue example used a
  `concurrency` option that does not exist. Both are corrected.

### Added

- Print queue retries: `queue.add({ ..., retries: n })` retries a failed job
  automatically, and `queue.retry(jobId)` puts a failed job back in the queue
  (the README already advertised "retry"). Jobs record `attempts`.
- `PrintError` and `isPrintError` are also exported from `@oxog/printkit/react`.
- `margin` accepts a single CSS length string for all sides.
- Option types accept explicit `undefined` (for `exactOptionalPropertyTypes`).
- `"./package.json"` is exported.

### Changed

- The main and React entry points now share code chunks instead of each
  bundling the core (`dist/chunk-*.js`). The main entry grows to about 46 KB
  minified (14 KB gzipped) because of the PDF renderer; the README no longer
  claims "< 40 KB".
- `usePDF` functions keep the same identity across renders, and calling one
  after the component unmounted rejects instead of resolving silently.
- `usePrint` merges provider, hook and call options (`styles`/`styleSheets`
  are concatenated once each) at call time, so the latest options are used.
- `printHTML()`/`printURL()` now strip `<iframe>`, `<object>`, `<embed>`,
  `<meta>`, `<base>` and non-image `data:` URLs from untrusted HTML, and
  `printImage()` rejects `javascript:`/non-image `data:` sources.
- Release tooling: ESLint now runs (it was not installed), tests and test files
  are type-checked, coverage thresholds were raised, CI runs on Node 18–24, the
  packed archive is verified with `npm run test:package`, and publishing is a
  manual GitHub Actions workflow.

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
