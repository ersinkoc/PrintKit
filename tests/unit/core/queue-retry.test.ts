import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPrintQueue } from '../../../src/core/queue'

describe('PrintQueue retry and serialization', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="a">A</div><div id="b">B</div>'
  })

  it('retries a failing job up to `retries` times', async () => {
    const queue = createPrintQueue()
    const onError = vi.fn()
    queue.on('jobError', onError)
    const id = queue.add({ content: '#missing', retries: 2 })

    await queue.printAll()

    const job = queue.getJob(id)
    expect(job?.status).toBe('failed')
    expect(job?.attempts).toBe(3)
    expect(onError).toHaveBeenCalledTimes(1)
  })

  it('succeeds on a later attempt', async () => {
    const queue = createPrintQueue()
    let calls = 0
    const id = queue.add({
      content: '#a',
      retries: 1,
      options: {
        onBeforePrint: () => {
          calls++
          if (calls === 1) throw new Error('printer busy')
        },
      },
    })

    await queue.printAll()

    expect(queue.getJob(id)?.status).toBe('completed')
    expect(queue.getJob(id)?.attempts).toBe(2)
  })

  it('retry() puts a failed job back in the queue', async () => {
    const queue = createPrintQueue()
    const id = queue.add({ content: '#late' })
    await queue.printAll()
    expect(queue.getJob(id)?.status).toBe('failed')
    expect(queue.getJob(id)?.error).toBeInstanceOf(Error)

    document.body.insertAdjacentHTML('beforeend', '<div id="late">now here</div>')
    expect(queue.retry(id)).toBe(true)
    expect(queue.getJob(id)?.status).toBe('pending')
    expect(queue.getJob(id)?.error).toBeUndefined()

    await queue.printNext()
    expect(queue.getJob(id)?.status).toBe('completed')
  })

  it('retry() returns false for unknown or non-failed jobs', () => {
    const queue = createPrintQueue()
    const id = queue.add({ content: '#a' })
    expect(queue.retry(id)).toBe(false)
    expect(queue.retry('nope')).toBe(false)
  })

  it('does not print two jobs at once when printAll() is called twice', async () => {
    const queue = createPrintQueue()
    let active = 0
    let maxActive = 0
    const options = {
      onBeforePrint: async () => {
        active++
        maxActive = Math.max(maxActive, active)
        await new Promise((resolve) => setTimeout(resolve, 5))
      },
      onAfterPrint: () => {
        active--
      },
    }
    queue.add({ content: '#a', options })
    queue.add({ content: '#b', options })
    const complete = vi.fn()
    queue.on('queueComplete', complete)

    const first = queue.printAll()
    const second = queue.printAll()
    expect(second).toBe(first)
    await Promise.all([first, second])

    expect(maxActive).toBe(1)
    expect(complete).toHaveBeenCalledTimes(1)
    expect(queue.getJobs().every((job) => job.status === 'completed')).toBe(true)
  })
})
