import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { PrintButton } from '../../../../../src/adapters/react/components/PrintButton'
import { PrintProvider } from '../../../../../src/adapters/react/provider'

// A click has no caller to throw to: errors of PrintButton's callbacks are logged with the "[PrintKit]" prefix,
// do not stop the print and do not turn a finished print into a failure.

type Props = ComponentProps<typeof PrintButton>

async function click(props: Partial<Props>) {
  const onBeforePrint = vi.fn()
  render(
    <PrintProvider>
      <PrintButton target="#print-target" options={{ onBeforePrint }} {...props}>
        Go
      </PrintButton>
    </PrintProvider>
  )
  await act(async () => {
    fireEvent.click(screen.getByText('Go'))
    await new Promise((resolve) => setTimeout(resolve, 300))
  })
  return { printed: onBeforePrint.mock.calls.length === 1 }
}

describe('PrintButton callback errors', () => {
  beforeEach(() => {
    const target = document.createElement('div')
    target.id = 'print-target'
    target.innerHTML = '<p>x</p>'
    document.body.appendChild(target)
  })

  afterEach(() => {
    cleanup()
    document.getElementById('print-target')?.remove()
    vi.restoreAllMocks()
  })

  it.each(['onClick', 'onPrintStart', 'onPrintComplete'] as const)(
    'a throwing %s is logged and the print still happens',
    async (name) => {
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      const failure = new TypeError(name)
      const onPrintError = vi.fn()
      const onPrintComplete = vi.fn()
      const result = await click({
        onPrintError,
        onPrintComplete,
        [name]: () => {
          throw failure
        },
      })

      expect(result.printed).toBe(true)
      expect(errorSpy).toHaveBeenCalledWith(`[PrintKit] Error in ${name}:`, failure)
      expect(onPrintError).not.toHaveBeenCalled()
      if (name !== 'onPrintComplete') expect(onPrintComplete).toHaveBeenCalledTimes(1)
    }
  )

  it('a throwing onPrintError is logged', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const failure = new Error('onPrintError')
    await click({
      target: '#missing',
      onPrintError: () => {
        throw failure
      },
    })

    expect(errorSpy).toHaveBeenCalledWith('[PrintKit] Error in onPrintError:', failure)
  })
})
