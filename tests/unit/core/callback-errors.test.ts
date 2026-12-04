import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createPrinter } from '../../../src/core/printer'
import { createPrintPreview } from '../../../src/core/preview'
import { createPrintQueue } from '../../../src/core/queue'

// Errors thrown by user callbacks: an onError that throws is logged (never called with its own error, never
// replacing the failure); errors nobody can catch (queue listeners, preview toolbar and keys) are logged with the
// "[PrintKit]" prefix instead of being dropped or escaping as uncaught exceptions.

async function settle(): Promise<void> {
  for (let i = 0; i < 20; i++) await new Promise((resolve) => setTimeout(resolve, 10))
}

function button(text: string): HTMLButtonElement {
  const found = [...document.querySelectorAll('button')].find((b) => b.textContent === text)
  if (!found) throw new Error(`no ${text} button`)
  return found
}

describe('errors from user callbacks', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="ok"><p>x</p></div>'
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('a throwing onError is logged, not called again, and the failure still rejects the print', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const handlerError = new Error('handler failed')
    const failure = new Error('before print failed')
    const onError = vi.fn((_error: unknown) => {
      throw handlerError
    })

    await expect(
      createPrinter().print('#ok', {
        onError,
        onBeforePrint: () => {
          throw failure
        },
      })
    ).rejects.toBe(failure)

    expect(onError).toHaveBeenCalledTimes(1)
    expect(onError.mock.calls[0]?.[0]).toMatchObject({ message: 'before print failed' })
    expect(errorSpy).toHaveBeenCalledWith('[PrintKit] Error in onError:', handlerError)
  })

  it('queue listener errors and rejections are logged with the package prefix', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const syncError = new Error('sync')
    const asyncError = new Error('async')
    const next = vi.fn()
    const queue = createPrintQueue()
    queue.on('jobStart', () => {
      throw syncError
    })
    queue.on('jobStart', async () => {
      throw asyncError
    })
    queue.on('jobStart', next)

    queue.add({ content: '#ok' })
    await queue.printAll()
    await settle()

    expect(next).toHaveBeenCalledTimes(1)
    expect(errorSpy).toHaveBeenCalledWith(
      '[PrintKit] Error in event handler for jobStart:',
      syncError
    )
    expect(errorSpy).toHaveBeenCalledWith(
      '[PrintKit] Error in event handler for jobStart:',
      asyncError
    )
    queue.destroy()
  })

  it('the preview toolbar logs a throwing onPrint and a failure without onError', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onPrintError = new Error('onPrint')
    const beforeError = new Error('onBeforePrint')

    const withOnPrint = createPrintPreview('#ok', {
      onPrint: () => {
        throw onPrintError
      },
    })
    withOnPrint.open()
    button('Print').click()
    await settle()
    withOnPrint.destroy()

    const withoutOnError = createPrintPreview('#ok', {
      onBeforePrint: () => {
        throw beforeError
      },
    })
    withoutOnError.open()
    button('Print').click()
    await settle()
    withoutOnError.destroy()

    expect(errorSpy).toHaveBeenCalledWith('[PrintKit] Error in preview print:', onPrintError)
    expect(errorSpy).toHaveBeenCalledWith('[PrintKit] Error in preview print:', beforeError)
  })

  it('a failure onError already received is not logged again', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onError = vi.fn()
    const preview = createPrintPreview('#ok', {
      onError,
      onBeforePrint: () => {
        throw new Error('reported')
      },
    })
    preview.open()
    button('Print').click()
    await settle()
    preview.destroy()

    expect(onError).toHaveBeenCalledTimes(1)
    expect(errorSpy).not.toHaveBeenCalled()
  })

  it.each(['Escape', 'Close button'] as const)('closing with %s logs a throwing onClose', (way) => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const failure = new Error('onClose')
    const preview = createPrintPreview('#ok', {
      onClose: () => {
        throw failure
      },
    })
    preview.open()

    expect(() => {
      if (way === 'Escape') {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      } else {
        button('Close').click()
      }
    }).not.toThrow()

    expect(preview.isOpen()).toBe(false)
    expect(errorSpy).toHaveBeenCalledWith('[PrintKit] Error in onClose:', failure)
  })
})
