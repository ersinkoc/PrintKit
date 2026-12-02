import { describe, it, expect } from 'vitest'
import { isUnsafeURL, sanitizeDocument } from '../../../src/utils/sanitize'

describe('sanitizeDocument', () => {
  it('returns sanitized body, head styles, stylesheet links and title', () => {
    const result = sanitizeDocument(
      '<!DOCTYPE html><html><head><title>Q1 &amp; Q2</title>' +
        '<style>h1{color:red}</style><style></style>' +
        '<link rel="Stylesheet print" href="a.css"><link rel="stylesheet"><link rel="preload" href="b.css">' +
        '<link rel="stylesheet" href="javascript:alert(1)">' +
        '</head><body onload="x()"><h1 onclick="y()">Hi</h1><script>z()</script></body></html>',
      'https://example.com/reports/'
    )
    expect(result.title).toBe('Q1 & Q2')
    expect(result.styles).toEqual(['h1{color:red}'])
    expect(result.styleSheets).toEqual(['https://example.com/reports/a.css'])
    expect(result.body).toBe('<h1>Hi</h1>')
  })

  it('keeps relative stylesheet URLs without a base URL and skips unparsable ones', () => {
    const doc =
      '<!DOCTYPE html><html><head><link rel="stylesheet" href="x.css"></head><body></body></html>'
    expect(sanitizeDocument(doc).styleSheets).toEqual(['x.css'])
    const bad =
      '<!DOCTYPE html><html><head><link rel="stylesheet" href="http://[::1"></head><body></body></html>'
    expect(sanitizeDocument(bad, 'https://example.com/').styleSheets).toEqual([])
  })
})

describe('isUnsafeURL', () => {
  it.each([
    ['javascript:alert(1)', true],
    [' JaVaScRiPt:alert(1)', true],
    ['java\tscript:alert(1)', true],
    ['vbscript:msgbox(1)', true],
    ['data:text/html,<script>', true],
    ['data:image/svg+xml,<svg/>', false],
    ['data:image/png;base64,AA', false],
    ['https://example.com/a.png', false],
    ['/relative', false],
  ])('%s -> %s', (url, unsafe) => {
    expect(isUnsafeURL(url)).toBe(unsafe)
  })
})
