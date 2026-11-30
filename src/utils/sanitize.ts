import { escapeHTML } from './escape'

/**
 * Elements that can run script, navigate the print frame, or re-parse their
 * content differently once written into the print document (mutation XSS).
 */
const BLOCKED_ELEMENTS = new Set([
  'script',
  'iframe',
  'frame',
  'frameset',
  'object',
  'embed',
  'applet',
  'base',
  'meta',
  'noscript',
  'noembed',
  'noframes',
  'xmp',
  'plaintext',
  'portal',
  // SVG animation elements can rewrite `href` to a `javascript:` URL
  'animate',
  'animatemotion',
  'animatetransform',
  'set',
  'handler',
  'listener',
])

/**
 * Attributes whose value is a URL.
 */
const URL_ATTRIBUTES = new Set([
  'href',
  'xlink:href',
  'src',
  'action',
  'formaction',
  'background',
  'poster',
  'lowsrc',
  'dynsrc',
  'ping',
  'cite',
  'longdesc',
  'manifest',
  'data',
  'codebase',
])

/**
 * Removes whitespace and control characters that browsers ignore inside a URL
 * scheme (e.g. `java\tscript:`).
 */
function normalizeURL(value: string): string {
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000- \u007f-\u009f]+/g, '').toLowerCase()
}

/**
 * Returns true when a URL attribute value would execute script or embed an
 * active document.
 */
export function isUnsafeURL(value: string): boolean {
  const url = normalizeURL(value)
  if (url.startsWith('javascript:') || url.startsWith('vbscript:')) {
    return true
  }
  // data: URLs are only allowed for images
  return url.startsWith('data:') && !url.startsWith('data:image/')
}

/**
 * Removes script-capable elements and attributes from a parsed tree in place.
 *
 * With `scriptsOnly`, only `<script>` elements and `on*` handler attributes are
 * removed. That is used for the page's own elements, which are trusted markup
 * but whose scripts must not run a second time inside the print frame.
 */
export function sanitizeTree(
  root: Element | DocumentFragment,
  options: { scriptsOnly?: boolean } = {}
): void {
  const elements = Array.from(root.querySelectorAll('*'))

  for (const element of elements) {
    const name = element.localName.toLowerCase()
    if (options.scriptsOnly ? name === 'script' : BLOCKED_ELEMENTS.has(name)) {
      element.remove()
      continue
    }

    for (const attribute of Array.from(element.attributes)) {
      const attrName = attribute.name.toLowerCase()
      if (options.scriptsOnly) {
        if (attrName.startsWith('on')) element.removeAttribute(attribute.name)
        continue
      }
      if (
        attrName.startsWith('on') ||
        attrName === 'srcdoc' ||
        (URL_ATTRIBUTES.has(attrName) && isUnsafeURL(attribute.value)) ||
        (attrName === 'srcset' && /(?:^|,)\s*(?:javascript|vbscript):/i.test(attribute.value))
      ) {
        element.removeAttribute(attribute.name)
      }
    }
  }
}

/**
 * Parses an HTML string into an inert document (no scripts run and no
 * resources load while it is inspected). Returns null outside the browser.
 */
export function parseHTMLDocument(html: string): Document | null {
  if (typeof DOMParser === 'undefined') {
    return null
  }
  return new DOMParser().parseFromString(html, 'text/html')
}

/**
 * Sanitizes untrusted HTML so it can be written into a print document.
 *
 * The markup is parsed into an inert document and every element or attribute
 * that can execute script is removed: `<script>`, `<iframe>`, `<object>`,
 * `<embed>`, `<base>`, `<meta>`, `on*` event-handler attributes, and
 * `javascript:`/`vbscript:`/non-image `data:` URLs. Text content is never
 * modified.
 *
 * Without a DOM (e.g. during server-side rendering) the whole string is
 * HTML-escaped, so the result is always safe to insert.
 */
export function sanitizeHTML(html: string): string {
  const doc = parseHTMLDocument(`<!DOCTYPE html><html><head></head><body>${html}</body></html>`)
  if (!doc) {
    return escapeHTML(html)
  }

  // The fragment may contain head-only elements (style, link); the parser moves
  // nothing out of <body> once we are inside it, so body holds everything.
  sanitizeTree(doc.body)
  return doc.body.innerHTML
}

/**
 * Result of sanitizing a complete HTML document for printing.
 */
export interface SanitizedDocument {
  /** Sanitized body markup */
  body: string
  /** CSS text of `<style>` elements found in the document head */
  styles: string[]
  /** Absolute URLs of `<link rel="stylesheet">` elements in the document head */
  styleSheets: string[]
  /** The document title, if any */
  title: string
}

/**
 * Parses and sanitizes a complete HTML document (`<!DOCTYPE html>...`),
 * returning its body markup plus the styles declared in its head.
 * `baseURL` resolves relative stylesheet URLs (e.g. the URL the document was
 * fetched from).
 */
export function sanitizeDocument(html: string, baseURL?: string): SanitizedDocument {
  const doc = parseHTMLDocument(html)
  if (!doc) {
    return { body: escapeHTML(html), styles: [], styleSheets: [], title: '' }
  }

  sanitizeTree(doc.documentElement)

  const styles: string[] = []
  const styleSheets: string[] = []

  for (const style of Array.from(doc.head.querySelectorAll('style'))) {
    if (style.textContent) {
      styles.push(style.textContent)
    }
  }

  for (const link of Array.from(doc.head.querySelectorAll('link'))) {
    const rel = (link.getAttribute('rel') ?? '').toLowerCase().split(/\s+/)
    const href = link.getAttribute('href')
    if (!rel.includes('stylesheet') || !href) continue
    try {
      styleSheets.push(baseURL ? new URL(href, baseURL).href : href)
    } catch {
      // Ignore stylesheet links with unparsable URLs
    }
  }

  return {
    body: doc.body.innerHTML,
    styles,
    styleSheets,
    title: doc.title,
  }
}
