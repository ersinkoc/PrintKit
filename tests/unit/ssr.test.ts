// @vitest-environment node
import { describe, it, expect } from 'vitest'

describe('server-side rendering', () => {
  it('imports without window or document', async () => {
    expect(typeof globalThis.window).toBe('undefined')
    const main = await import('../../src/index')
    const react = await import('../../src/adapters/react/index')
    expect(main.isBrowser()).toBe(false)
    expect(main.isPrintSupported()).toBe(false)
    expect(main.isPDFSupported()).toBe(false)
    expect(typeof react.usePrint).toBe('function')
  })

  it('sanitizeHTML escapes everything when no DOM parser is available', async () => {
    const { sanitizeHTML } = await import('../../src/index')
    expect(sanitizeHTML('<img src=x onerror=alert(1)>')).toBe('&lt;img src=x onerror=alert(1)&gt;')
  })
})

describe('server-side sanitizeDocument', () => {
  it('escapes the whole document when no DOM parser is available', async () => {
    const { sanitizeDocument } = await import('../../src/utils/sanitize')
    expect(sanitizeDocument('<b>x</b>')).toEqual({
      body: '&lt;b&gt;x&lt;/b&gt;',
      styles: [],
      styleSheets: [],
      title: '',
    })
  })
})
