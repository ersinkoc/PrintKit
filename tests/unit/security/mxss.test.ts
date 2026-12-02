import { describe, it, expect, vi, afterEach } from 'vitest'
import { createPrinter } from '../../../src/core/printer'
import { PRINT_DOCUMENT_CSP } from '../../../src/print/element'
import { isSafeURL, sanitizeDocument, sanitizeHTML } from '../../../src/utils/sanitize'
import { findActiveContent, takePrintedHTML } from '../../helpers'

/**
 * Parses markup as body content and lists anything script-capable, including
 * URLs that would run script or load an active document.
 */
function liveContent(html: string): { found: string[]; reparsed: string } {
  const doc = new DOMParser().parseFromString(
    `<!DOCTYPE html><html><body>${html}</body></html>`,
    'text/html'
  )
  const found = findActiveContent(doc.documentElement.outerHTML)
  doc.body.querySelectorAll('*').forEach((el) => {
    const name = el.localName.toLowerCase()
    if (
      ['math', 'template', 'foreignobject', 'animate', 'set', 'noscript', 'style'].includes(name) &&
      el.namespaceURI !== 'http://www.w3.org/1999/xhtml'
    ) {
      found.push(`<${name}> in ${el.namespaceURI}`)
    }
    for (const attr of Array.from(el.attributes)) {
      // eslint-disable-next-line no-control-regex
      const value = attr.value.replace(/[\s\u0000-\u001f]/g, '').toLowerCase()
      if (/^(javascript|vbscript|data:text|data:application)/.test(value))
        found.push(`${name}[${attr.name}]`)
      if (['srcdoc', 'formaction'].includes(attr.name)) found.push(`${name}[${attr.name}]`)
    }
  })
  return { found, reparsed: doc.body.innerHTML }
}

// Known mutation-XSS and filter-bypass vectors (after the DOMPurify test suite
// and public write-ups). Every one of them must stay inert after the result is
// parsed again, twice, the way the print frame and the PDF export parse it.
const PAYLOADS: [string, string][] = [
  [
    'MathML table/mglyph/style (1.1.0 bypass)',
    '<math><mtext><table><mglyph><style><img src=x onerror=alert(1)>',
  ],
  [
    'MathML comment in style',
    '<math><mtext><table><mglyph><style><!--</style><img title="--&gt;&lt;/mglyph&gt;&lt;img&Tab;src=1&Tab;onerror=alert(1)&gt;">',
  ],
  [
    'nested form + MathML',
    '<form><math><mtext></form><form><mglyph><style></math><img src onerror=alert(1)>',
  ],
  [
    'MathML h1/a/h6 misnesting',
    '<math><mtext><h1><a><h6></a></h6><mglyph><svg><mtext><style><a title="</style><img src onerror=alert(1)>"></style></h1>',
  ],
  ['svg closing p', '<svg></p><style><a id="</style><img src=1 onerror=alert(1)>">'],
  ['svg p style', '<svg><p><style><img src=x onerror=alert(1)></style></p></svg>'],
  ['svg style', '<svg><style><img src=x onerror=alert(1)></style></svg>'],
  [
    'svg foreignObject',
    '<svg><foreignObject><p><style><img src=x onerror=alert(1)></style></p></foreignObject></svg>',
  ],
  [
    'MathML annotation-xml',
    '<math><annotation-xml encoding="text/html"><style><img src=x onerror=alert(1)></style></annotation-xml></math>',
  ],
  [
    'MathML mi/mglyph',
    '<math><mi><mglyph><svg><mtext><textarea><path id="</textarea><img onerror=alert(1) src=1>"></path></textarea></mtext></svg></mglyph></mi></math>',
  ],
  ['noscript title', '<noscript><p title="</noscript><img src=x onerror=alert(1)>">'],
  ['noembed', '<noembed><img title="</noembed><img src onerror=alert(1)>"></noembed>'],
  ['xmp', '<xmp><img title="</xmp><img src onerror=alert(1)>"></xmp>'],
  ['iframe text', '<iframe><img title="</iframe><img src onerror=alert(1)>"></iframe>'],
  ['template', '<template><img src=x onerror=alert(1)></template>'],
  ['title in svg', '<svg><title><style><img src=x onerror=alert(1)></style></title></svg>'],
  [
    'textarea in svg',
    '<svg><textarea><img title="</textarea><img src onerror=alert(1)>"></textarea></svg>',
  ],
  ['comment breakout', '<!--><img src=x onerror=alert(1)>-->'],
  ['attribute comment end', '<a title="--><img src=x onerror=alert(1)>">x</a>'],
  ['CDATA in svg', '<svg><![CDATA[><img src=x onerror=alert(1)>]]></svg>'],
  [
    'svg animate href',
    '<svg><a><animate attributeName="href" values="javascript:alert(1)"/><text>x</text></a></svg>',
  ],
  ['svg set', '<svg><set attributeName="onmouseover" to="alert(1)"/></svg>'],
  [
    'svg use data URL',
    '<svg><use href="data:image/svg+xml,<svg id=x xmlns=http://www.w3.org/2000/svg><image href=1 onerror=alert(1) /></svg>#x"></use></svg>',
  ],
  ['svg xlink javascript', '<svg><a xlink:href="javascript:alert(1)"><text>x</text></a></svg>'],
  ['svg onload', '<svg/onload=alert(1)>'],
  ['img onerror', '<img src=x onerror=alert(1)>'],
  [
    'custom element handler',
    '<x-widget onclick="alert(1)"><img src=x onerror=alert(1)></x-widget>',
  ],
  ['iframe srcdoc', '<iframe srcdoc="<script>alert(1)</script>"></iframe>'],
  ['object/embed', '<object data="javascript:alert(1)"></object><embed src="javascript:alert(1)">'],
  [
    'base/meta',
    '<base href="https://evil/"><meta http-equiv="refresh" content="0;url=javascript:alert(1)">',
  ],
  ['tab in javascript URL', '<a href="java&#x09;script:alert(1)">x</a>'],
  ['data: HTML link', '<a href="data:text/html,<script>alert(1)</script>">x</a>'],
  ['formaction', '<form><button formaction="javascript:alert(1)">b</button></form>'],
  ['form action', '<form action="javascript:alert(1)"><button>b</button></form>'],
  ['srcset', '<img srcset="/a.png 1x, javascript:alert(1) 2x">'],
  ['link import', '<link rel="import" href="https://evil/x.html">'],
  ['script spaced end tag', '<script>alert(1)</script >ok'],
  ['frameset', '<frameset onload=alert(1)>'],
  ['body onload', '<body onload=alert(1)>hi'],
  ['details ontoggle', '<details open ontoggle=alert(1)>'],
  ['input autofocus', '<input autofocus onfocus=alert(1)>'],
  ['select/style', '<select><style><img src=x onerror=alert(1)></style></select>'],
  ['table/style foster parenting', '<table><style><img src=x onerror=alert(1)></style></table>'],
  ['plaintext', '<plaintext><img src=x onerror=alert(1)>'],
  ['math href', '<math href="javascript:alert(1)">CLICK</math>'],
]

describe('sanitizeHTML: mutation XSS corpus', () => {
  it.each(PAYLOADS)('%s stays inert after re-parsing', (_name, payload) => {
    const once = sanitizeHTML(payload)
    const first = liveContent(once)
    const second = liveContent(first.reparsed)
    expect([...first.found, ...second.found]).toEqual([])
    // Stable: parsing and sanitizing the result again changes nothing
    expect(sanitizeHTML(once)).toBe(once)
    expect(first.reparsed).toBe(once)
  })

  it('removes the 1.1.0 bypass completely', () => {
    expect(sanitizeHTML('<math><mtext><table><mglyph><style><img src=x onerror=alert(1)>')).toBe('')
  })

  it('does not let the 1.1.0 bypass reach the print frame', async () => {
    await createPrinter().printHTML(
      '<math><mtext><table><mglyph><style><img src=x onerror=alert(1)>',
      {
        removeAfterPrint: false,
      }
    )
    const html = takePrintedHTML()
    expect(findActiveContent(html)).toEqual([])
    expect(new DOMParser().parseFromString(html, 'text/html').querySelector('img')).toBeNull()
  })
})

describe('sanitizeHTML: allow-list', () => {
  it('keeps ordinary formatting, tables, forms, media and SVG charts', () => {
    const input =
      '<h2 class="t" id="h">Report</h2><p dir="rtl" lang="ar" style="color: red">x<br><b>b</b><a href="/r?a=1#x" target="_blank" title="t">l</a></p>' +
      '<table border="1"><caption>c</caption><thead><tr><th colspan="2" scope="col">h</th></tr></thead><tbody><tr><td rowspan="2">1</td></tr></tbody></table>' +
      '<form><label for="n">n</label><input id="n" type="text" value="v" disabled=""><select><option selected="">a</option></select><textarea rows="2">t</textarea></form>' +
      '<picture><source srcset="/a.webp 1x, /b.webp 2x" type="image/webp"><img src="blob:https://app/1" alt="a" width="10"></picture>' +
      '<video poster="data:image/png;base64,AA" controls=""><track src="/t.vtt" kind="captions"></video>' +
      '<svg viewBox="0 0 10 10" width="10" aria-label="chart"><defs><linearGradient id="g"><stop offset="0" stop-color="red"></stop></linearGradient></defs>' +
      '<g transform="translate(1)"><rect width="10" height="10" fill="url(#g)"></rect><path d="M0 0L10 10" stroke="#000"></path>' +
      '<text x="1" y="9">7</text><use href="#g"></use><image href="data:image/png;base64,AA"></image></g></svg>' +
      '<div data-row="1" aria-hidden="true" role="note">d</div><a href="mailto:a@b.c">m</a><a href="tel:+1">t</a>'
    expect(sanitizeHTML(input)).toBe(input)
  })

  it('replaces unknown elements by their content and drops comments', () => {
    expect(sanitizeHTML('<x-card><p>Kept</p></x-card><!-- note --><blink>b</blink>')).toBe(
      '<p>Kept</p>b'
    )
    expect(sanitizeHTML('<x-a><x-b>deep</x-b></x-a>')).toBe('deep')
  })

  it('drops MathML, unknown attributes and unsafe URLs', () => {
    expect(sanitizeHTML('<p>a<math><mi>x</mi></math>b</p>')).toBe('<p>ab</p>')
    expect(sanitizeHTML('<p autofocus="" xmlns="x" nonce="n" formaction="/x">p</p>')).toBe(
      '<p>p</p>'
    )
    expect(
      sanitizeHTML('<a href="vbscript:x">a</a><a href="foo:bar">b</a><img src="data:text/html,x">')
    ).toBe('<a>a</a><a>b</a><img>')
    // data: and blob: URLs are only for images and media
    expect(sanitizeHTML('<a href="data:image/png;base64,AA">a</a><a href="blob:x">b</a>')).toBe(
      '<a>a</a><a>b</a>'
    )
    expect(
      sanitizeHTML(
        '<svg><use href="/sprite.svg#i"></use><a href="data:image/png,x"><text>t</text></a></svg>'
      )
    ).toBe('<svg><use></use><a><text>t</text></a></svg>')
  })

  it('keeps stylesheet links only', () => {
    expect(
      sanitizeHTML(
        '<link rel="stylesheet" href="/a.css"><link rel="preload" href="/b.css"><link href="/c.css">'
      )
    ).toBe('<link rel="stylesheet" href="/a.css">')
  })

  it('drops attribute values that could close a comment or raw-text element', () => {
    expect(
      sanitizeHTML('<p title="a</style>b">x</p><p title="--!>">y</p><p title="]]>">z</p>')
    ).toBe('<p>x</p><p>y</p><p>z</p>')
  })

  it('reduces markup that keeps changing when parsed again to its text', () => {
    const parse = DOMParser.prototype.parseFromString
    let round = 0
    const spy = vi.spyOn(DOMParser.prototype, 'parseFromString').mockImplementation(function (
      this: DOMParser,
      markup: string,
      type: DOMParserSupportedType
    ) {
      // A parser whose output never settles
      return parse.call(this, markup.replace('</body>', `<b>${round++}</b></body>`), type)
    })
    try {
      const result = sanitizeHTML('<p>text</p>')
      expect(result).not.toContain('<')
      expect(result).toMatch(/^text/)
    } finally {
      spy.mockRestore()
    }
  })

  it('classifies URLs', () => {
    expect(isSafeURL('https://a.example/x')).toBe(true)
    expect(isSafeURL('/relative')).toBe(true)
    expect(isSafeURL('#frag')).toBe(true)
    expect(isSafeURL('java\nscript:alert(1)')).toBe(false)
    expect(isSafeURL('data:image/png;base64,AA')).toBe(false)
    expect(isSafeURL('data:image/png;base64,AA', true)).toBe(true)
    expect(isSafeURL('blob:https://a/1', true)).toBe(true)
    expect(isSafeURL('data:text/html,x', true)).toBe(false)
  })
})

describe('sanitizeDocument', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('sanitizes the body of a complete document with the allow-list', () => {
    const result = sanitizeDocument(
      '<!DOCTYPE html><html><head><link rel="stylesheet" href="javascript:alert(1)"></head>' +
        '<body><math><mtext><table><mglyph><style><img src=x onerror=alert(1)><p>ok</p></body></html>'
    )
    expect(result.body).not.toMatch(/<img/i)
    expect(result.styleSheets).toEqual([])
  })
})

describe('print document Content-Security-Policy', () => {
  it('forbids script in the print frame', async () => {
    document.body.innerHTML = '<div id="c">x</div>'
    await createPrinter().print('#c', { removeAfterPrint: false })
    const doc = new DOMParser().parseFromString(takePrintedHTML(), 'text/html')
    const meta = doc.head.firstElementChild?.nextElementSibling
    expect(meta?.getAttribute('http-equiv')).toBe('Content-Security-Policy')
    expect(meta?.getAttribute('content')).toBe(PRINT_DOCUMENT_CSP)
    expect(PRINT_DOCUMENT_CSP).toContain("script-src 'none'")
  })
})
