import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act, render, fireEvent } from '@testing-library/react'
import type React from 'react'
import { usePrint } from '../../../../../src/adapters/react/hooks/usePrint'
import { PrintProvider } from '../../../../../src/adapters/react/provider'
import { PrintButton } from '../../../../../src/adapters/react/components/PrintButton'
import { takePrintedHTML } from '../../../../helpers'

const count = (text: string, part: string) => text.split(part).length - 1

describe('usePrint options', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="content"><p>Hello</p></div>'
  })

  it('does not accumulate styles across re-renders', async () => {
    const { result, rerender } = renderHook(() =>
      usePrint({
        styles: '.hook-style{color:red}',
        styleSheets: ['/hook.css'],
        removeAfterPrint: false,
      })
    )
    for (let i = 0; i < 5; i++) rerender()

    await act(async () => {
      await result.current.print('#content')
    })

    const html = takePrintedHTML()
    expect(count(html, '.hook-style{color:red}')).toBe(1)
    expect(count(html, '/hook.css')).toBe(1)
  })

  it('applies provider, hook and call options once each', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <PrintProvider
        defaultOptions={{ styles: '.ctx{}', title: 'From context', removeAfterPrint: false }}
      >
        {children}
      </PrintProvider>
    )
    const { result, rerender } = renderHook(() => usePrint({ styles: '.hook{}' }), { wrapper })
    rerender()
    rerender()

    await act(async () => {
      await result.current.print('#content', { styles: '.call{}' })
    })

    const html = takePrintedHTML()
    expect(count(html, '.ctx{}')).toBe(1)
    expect(count(html, '.hook{}')).toBe(1)
    expect(count(html, '.call{}')).toBe(1)
    expect(html).toContain('<title>From context</title>')
  })

  it('uses the latest hook options', async () => {
    const { result, rerender } = renderHook(
      ({ title }) => usePrint({ title, removeAfterPrint: false }),
      {
        initialProps: { title: 'First' },
      }
    )
    rerender({ title: 'Second' })

    await act(async () => {
      await result.current.print('#content')
    })
    expect(takePrintedHTML()).toContain('<title>Second</title>')
  })

  it('PrintButton applies its options once', async () => {
    const { getByRole } = render(
      <PrintButton target="#content" options={{ styles: '.btn{}', removeAfterPrint: false }}>
        Print
      </PrintButton>
    )
    await act(async () => {
      fireEvent.click(getByRole('button'))
      await new Promise((resolve) => setTimeout(resolve, 100))
    })
    expect(count(takePrintedHTML(), '.btn{}')).toBe(1)
  })
})
