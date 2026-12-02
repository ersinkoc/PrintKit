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

/** Parse-and-sanitize rounds before markup that keeps mutating is reduced to text */
const MAX_SANITIZE_PASSES = 4

const HTML_NAMESPACE = 'http://www.w3.org/1999/xhtml'
const SVG_NAMESPACE = 'http://www.w3.org/2000/svg'

/**
 * HTML elements kept by `sanitizeHTML`. Anything else is removed: elements in
 * `DROPPED_WITH_CONTENT` together with their content, unknown elements (e.g.
 * custom elements) are replaced by their children.
 */
const ALLOWED_HTML_ELEMENTS = new Set(
  (
    'a abbr acronym address area article aside audio b bdi bdo big blockquote br button caption ' +
    'center cite code col colgroup data datalist dd del details dfn dialog dir div dl dt em ' +
    'fieldset figcaption figure font footer form h1 h2 h3 h4 h5 h6 header hgroup hr i img input ' +
    'ins kbd label legend li link main map mark menu meter nav nobr ol optgroup option output p ' +
    'picture pre progress q rp rt ruby s samp section select small source span strike strong ' +
    'style sub summary sup table tbody td textarea tfoot th thead time tr track tt u ul var video wbr'
  ).split(' ')
)

/**
 * SVG elements kept by `sanitizeHTML` (lower-case). Animation elements,
 * `<script>`, `<style>` and `<foreignObject>` are not among them.
 */
const ALLOWED_SVG_ELEMENTS = new Set(
  (
    'svg a circle clippath defs desc ellipse filter g image line lineargradient marker mask ' +
    'metadata path pattern polygon polyline radialgradient rect stop switch symbol text textpath ' +
    'title tspan use view feblend fecolormatrix fecomponenttransfer fecomposite feconvolvematrix ' +
    'fediffuselighting fedisplacementmap fedistantlight fedropshadow feflood fefunca fefuncb ' +
    'fefuncg fefuncr fegaussianblur femerge femergenode femorphology feoffset fepointlight ' +
    'fespecularlighting fespotlight fetile feturbulence'
  ).split(' ')
)

/**
 * Elements removed together with everything inside them.
 */
const DROPPED_WITH_CONTENT = new Set(
  (
    'script iframe frame frameset object embed applet base meta head title template noscript ' +
    'noembed noframes xmp plaintext portal math svg param'
  ).split(' ')
)

/**
 * Attributes kept on HTML elements, besides `aria-*` and `data-*`.
 */
const ALLOWED_HTML_ATTRIBUTES = new Set(
  (
    'abbr accept align alt autocomplete axis background bgcolor border cellpadding cellspacing ' +
    'char charoff charset checked cite class clear color cols colspan controls coords datetime ' +
    'default dir disabled download face for frame headers height hidden high href hreflang id ' +
    'kind label lang list loop low max maxlength media method min minlength multiple muted name ' +
    'noshade novalidate nowrap open optimum pattern placeholder poster preload readonly rel ' +
    'required rev reversed role rows rowspan rules scope selected shape size sizes span spellcheck ' +
    'src srclang srcset start step style summary tabindex target title translate type usemap ' +
    'valign value width wrap action enctype'
  ).split(' ')
)

/**
 * Attributes kept on SVG elements (lower-case).
 */
const ALLOWED_SVG_ATTRIBUTES = new Set(
  (
    'accent-height accumulate additive alignment-baseline ascent azimuth basefrequency ' +
    'baseline-shift begin bias class clip clip-path clip-rule clippathunits color ' +
    'color-interpolation color-interpolation-filters color-profile color-rendering cx cy d dx dy ' +
    'diffuseconstant direction display divisor dominant-baseline dur edgemode elevation end ' +
    'exponent fill fill-opacity fill-rule filter filterunits flood-color flood-opacity font-family ' +
    'font-size font-size-adjust font-stretch font-style font-variant font-weight fr fx fy g1 g2 ' +
    'glyph-name glyphref gradienttransform gradientunits height href id image-rendering in in2 ' +
    'intercept k k1 k2 k3 k4 kernelmatrix kernelunitlength kerning keypoints keysplines keytimes ' +
    'lang lengthadjust letter-spacing lighting-color local marker-end marker-mid marker-start ' +
    'markerheight markerunits markerwidth mask mask-type maskcontentunits maskunits max media ' +
    'method mode min numoctaves offset opacity operator order orient orientation origin overflow ' +
    'paint-order path pathlength patterncontentunits patterntransform patternunits points ' +
    'pointer-events pointsatx pointsaty pointsatz preservealpha preserveaspectratio primitiveunits ' +
    'r radius refx refy repeatcount repeatdur requiredfeatures restart result role rotate rx ry ' +
    'scale seed shape-rendering side slope specularconstant specularexponent spreadmethod ' +
    'startoffset stddeviation stitchtiles stop-color stop-opacity stroke stroke-dasharray ' +
    'stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width ' +
    'style surfacescale systemlanguage tabindex tablevalues targetx targety text-anchor ' +
    'text-decoration text-rendering textlength transform transform-origin type u1 u2 unicode ' +
    'vector-effect version vert-adv-y vert-origin-x vert-origin-y viewbox visibility width ' +
    'word-spacing wrap writing-mode x x1 x2 xchannelselector xlink:href xlink:title xml:space y y1 ' +
    'y2 ychannelselector z zoomandpan aria-label aria-hidden'
  ).split(' ')
)

/** Attributes holding a URL */
const URL_ATTRIBUTE_NAMES = new Set([
  'href',
  'xlink:href',
  'src',
  'action',
  'cite',
  'poster',
  'background',
])

/** Elements whose `src`/`href` loads an image or media file (data: and blob: URLs allowed) */
const MEDIA_ELEMENTS = new Set(['img', 'source', 'video', 'audio', 'track', 'input'])

/**
 * Attribute values that could close a comment or a raw-text element once the
 * markup is serialized and parsed again in a different context.
 */
const MUTATION_PRONE_VALUE = /((--!?|])>)|<\/(style|title|textarea|noscript|xmp)/i

/**
 * Returns true for URLs that are safe in sanitized markup: relative URLs and
 * `http(s):`, `mailto:`, `tel:` and `ftp:` URLs, plus `data:image/...` and
 * `blob:` URLs for images and media (`media`).
 */
export function isSafeURL(value: string, media = false): boolean {
  const url = normalizeURL(value)
  const scheme = /^([a-z][a-z0-9+.-]*):/.exec(url)?.[1]
  if (scheme === undefined) {
    return true
  }
  if (['http', 'https', 'mailto', 'tel', 'ftp'].includes(scheme)) {
    return true
  }
  return media && (scheme === 'blob' || url.startsWith('data:image/'))
}

/**
 * Returns true when every candidate URL of a `srcset` value is safe.
 */
function isSafeSrcset(value: string): boolean {
  return value
    .split(',')
    .map((candidate) => candidate.trim().split(/\s+/)[0] ?? '')
    .every((url) => isSafeURL(url, true))
}

/**
 * Decides whether an attribute survives sanitizing.
 */
function isAllowedAttribute(element: Element, attribute: Attr, svg: boolean): boolean {
  const name = attribute.name.toLowerCase()
  const value = attribute.value

  if (name.startsWith('on') || MUTATION_PRONE_VALUE.test(value)) {
    return false
  }
  const known = svg
    ? ALLOWED_SVG_ATTRIBUTES.has(name)
    : ALLOWED_HTML_ATTRIBUTES.has(name) || /^(aria|data)-[\w.-]+$/.test(name)
  if (!known) {
    return false
  }

  const tag = element.localName.toLowerCase()
  if (svg && tag === 'use' && (name === 'href' || name === 'xlink:href')) {
    // Only references to elements of the same document
    return value.trim().startsWith('#')
  }
  if (name === 'srcset') {
    return isSafeSrcset(value)
  }
  if (URL_ATTRIBUTE_NAMES.has(name)) {
    return isSafeURL(value, svg ? tag === 'image' : MEDIA_ELEMENTS.has(tag))
  }
  if (tag === 'link' && name === 'rel') {
    // Only stylesheet links are kept
    return value.toLowerCase().split(/\s+/).includes('stylesheet')
  }
  return true
}

type ElementVerdict = 'keep' | 'drop' | 'unwrap'

/**
 * Decides what happens to an element: kept, removed with its content, or
 * replaced by its (sanitized) children.
 */
function judgeElement(element: Element, parent: Node): ElementVerdict {
  const name = element.localName.toLowerCase()
  const parentNamespace = parent.nodeType === 1 ? (parent as Element).namespaceURI : HTML_NAMESPACE

  if (element.namespaceURI === SVG_NAMESPACE) {
    // SVG content other than <svg> itself must stay inside SVG
    const validPlace = name === 'svg' || parentNamespace === SVG_NAMESPACE
    return validPlace && ALLOWED_SVG_ELEMENTS.has(name) ? 'keep' : 'drop'
  }
  if (element.namespaceURI !== HTML_NAMESPACE || parentNamespace !== HTML_NAMESPACE) {
    // MathML, and HTML elements placed inside foreign (SVG) content
    return 'drop'
  }
  if (DROPPED_WITH_CONTENT.has(name)) {
    return 'drop'
  }
  if (
    name === 'link' &&
    !(element.getAttribute('rel') ?? '').toLowerCase().split(/\s+/).includes('stylesheet')
  ) {
    return 'drop'
  }
  return ALLOWED_HTML_ELEMENTS.has(name) ? 'keep' : 'unwrap'
}

/**
 * Sanitizes the children of `parent` in place with the allow-list.
 */
function sanitizeChildren(parent: Node): void {
  let node = parent.firstChild
  while (node) {
    const next: ChildNode | null = node.nextSibling

    if (node.nodeType === 1) {
      const element = node as Element
      const verdict = judgeElement(element, parent)
      if (verdict === 'drop') {
        element.remove()
      } else if (verdict === 'unwrap') {
        const first = element.firstChild
        while (element.firstChild) {
          parent.insertBefore(element.firstChild, element)
        }
        element.remove()
        if (first) {
          // Continue with the moved children
          node = first
          continue
        }
      } else {
        const svg = element.namespaceURI === SVG_NAMESPACE
        for (const attribute of Array.from(element.attributes)) {
          if (!isAllowedAttribute(element, attribute, svg)) {
            element.removeAttribute(attribute.name)
          }
        }
        sanitizeChildren(element)
      }
    } else if (node.nodeType !== 3) {
      // Comments, processing instructions and CDATA sections
      node.parentNode?.removeChild(node)
    }

    node = next
  }
}

/**
 * Sanitizes untrusted HTML so it can be written into a print document.
 *
 * The markup is parsed into an inert document and walked with an allow-list:
 * only known HTML and SVG formatting elements and attributes are kept.
 * Scripts, frames, plugins, `<base>`, `<meta>`, `<template>`, MathML, SVG
 * animation and `<foreignObject>`, `on*` handlers, `srcdoc`, `formaction` and
 * every URL other than relative, `http(s):`, `mailto:`, `tel:` and `ftp:` (plus
 * `data:image/...` and `blob:` for images) are removed. Unknown elements are
 * replaced by their content, so text is kept.
 *
 * Markup can change meaning when it is serialized and parsed again (mutation
 * XSS), so the result is parsed and sanitized again until it no longer
 * changes; markup that never settles is reduced to its escaped text.
 *
 * Without a DOM (e.g. during server-side rendering) the whole string is
 * HTML-escaped, so the result is always safe to insert.
 */
export function sanitizeHTML(html: string): string {
  if (typeof DOMParser === 'undefined') {
    return escapeHTML(html)
  }
  const parseBody = (markup: string): HTMLElement =>
    new DOMParser().parseFromString(
      `<!DOCTYPE html><html><head></head><body>${markup}</body></html>`,
      'text/html'
    ).body

  let current = String(html)
  for (let pass = 0; pass < MAX_SANITIZE_PASSES; pass++) {
    const body = parseBody(current)
    sanitizeChildren(body)
    const next = body.innerHTML
    if (next === current) {
      return next
    }
    current = next
  }
  // Still changing after several passes: keep only the text
  return escapeHTML(parseBody(current).textContent ?? '')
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
    if (!rel.includes('stylesheet') || !href || !isSafeURL(href)) continue
    try {
      styleSheets.push(baseURL ? new URL(href, baseURL).href : href)
    } catch {
      // Ignore stylesheet links with unparsable URLs
    }
  }

  return {
    body: sanitizeHTML(doc.body.innerHTML),
    styles,
    styleSheets,
    title: doc.title,
  }
}
