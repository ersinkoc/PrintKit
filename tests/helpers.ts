import type { Mock } from 'vitest'

/**
 * Returns the HTML written into the (mocked) print iframe by the last print
 * call made with `removeAfterPrint: false`, and removes the iframe.
 */
export function takePrintedHTML(): string {
  const iframes = Array.from(document.querySelectorAll('iframe'))
  const iframe = iframes[iframes.length - 1]
  if (!iframe) throw new Error('no print iframe found')
  const write = (iframe.contentDocument as unknown as { write: Mock }).write
  const html = write.mock.calls.map((call) => String(call[0])).join('')
  iframes.forEach((frame) => frame.remove())
  return html
}

/**
 * Parses printed HTML the way the browser will and lists anything that could
 * run script: script-like elements and on* attributes. The print document's
 * own Content-Security-Policy `<meta>` (first element of the head) is expected.
 */
export function findActiveContent(html: string): string[] {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const found: string[] = []
  const csp = doc.head.querySelector('meta[http-equiv="Content-Security-Policy"]')
  doc.querySelectorAll('script, iframe, object, embed, base, meta[http-equiv]').forEach((el) => {
    if (el === csp && el.getAttribute('content') === "script-src 'none'; base-uri 'none'") return
    found.push(`<${el.localName}>`)
  })
  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      if (attr.name.toLowerCase().startsWith('on')) found.push(`${el.localName}[${attr.name}]`)
      if (/^\s*javascript:/i.test(attr.value))
        found.push(`${el.localName}[${attr.name}=javascript:]`)
    }
  })
  return found
}
