import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPrintQueue } from '../../../src/core/queue'

describe('PrintQueue', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  describe('createPrintQueue', () => {
    it('should create a queue instance', () => {
      const queue = createPrintQueue()
      expect(queue).toBeDefined()
      expect(typeof queue.add).toBe('function')
      expect(typeof queue.remove).toBe('function')
    })
  })

  describe('add', () => {
    it('should add job and return ID', () => {
      const queue = createPrintQueue()
      const div = document.createElement('div')
      document.body.appendChild(div)

      const jobId = queue.add({ content: div })
      expect(jobId).toBeDefined()
      expect(typeof jobId).toBe('string')
    })

    it('should create job with pending status', () => {
      const queue = createPrintQueue()
      const div = document.createElement('div')
      document.body.appendChild(div)

      const jobId = queue.add({ content: div })
      const job = queue.getJob(jobId)
      expect(job?.status).toBe('pending')
    })
  })

  describe('remove', () => {
    it('should remove job from queue', () => {
      const queue = createPrintQueue()
      const div = document.createElement('div')
      document.body.appendChild(div)

      const jobId = queue.add({ content: div })
      expect(queue.getJob(jobId)).toBeDefined()

      const removed = queue.remove(jobId)
      expect(removed).toBe(true)
      expect(queue.getJob(jobId)).toBeUndefined()
    })

    it('should return false for non-existent job', () => {
      const queue = createPrintQueue()
      const removed = queue.remove('non-existent')
      expect(removed).toBe(false)
    })
  })

  describe('clear', () => {
    it('should remove all jobs', () => {
      const queue = createPrintQueue()
      const div = document.createElement('div')
      document.body.appendChild(div)

      queue.add({ content: div })
      queue.add({ content: div })

      expect(queue.getJobs().length).toBe(2)
      queue.clear()
      expect(queue.getJobs().length).toBe(0)
    })
  })

  describe('getJobs', () => {
    it('should return all jobs', () => {
      const queue = createPrintQueue()
      const div = document.createElement('div')
      document.body.appendChild(div)

      queue.add({ content: div })
      queue.add({ content: div })

      const jobs = queue.getJobs()
      expect(jobs.length).toBe(2)
    })
  })

  describe('getPendingJobs', () => {
    it('should return only pending jobs sorted by priority', () => {
      const queue = createPrintQueue()
      const div = document.createElement('div')
      document.body.appendChild(div)

      queue.add({ content: div, priority: 'low' })
      queue.add({ content: div, priority: 'high' })
      queue.add({ content: div, priority: 'normal' })

      const pending = queue.getPendingJobs()
      expect(pending.length).toBe(3)
      expect(pending[0]?.priority).toBe('high')
      expect(pending[1]?.priority).toBe('normal')
      expect(pending[2]?.priority).toBe('low')
    })
  })

  describe('pause/resume', () => {
    it('should pause and resume queue', () => {
      const queue = createPrintQueue()
      const pauseHandler = vi.fn()
      const resumeHandler = vi.fn()

      queue.on('queuePause', pauseHandler)
      queue.on('queueResume', resumeHandler)

      queue.pause()
      expect(pauseHandler).toHaveBeenCalled()

      queue.resume()
      expect(resumeHandler).toHaveBeenCalled()
    })
  })

  describe('events', () => {
    it('should subscribe and unsubscribe', () => {
      const queue = createPrintQueue()
      const handler = vi.fn()

      const unsubscribe = queue.on('queuePause', handler)
      queue.pause()
      expect(handler).toHaveBeenCalledTimes(1)

      unsubscribe()
      queue.resume()
      queue.pause()
      expect(handler).toHaveBeenCalledTimes(1) // Not called again
    })
  })

  describe('destroy', () => {
    it('should clean up resources', () => {
      const queue = createPrintQueue()
      const div = document.createElement('div')
      document.body.appendChild(div)

      queue.add({ content: div })
      expect(() => queue.destroy()).not.toThrow()
      expect(queue.getJobs().length).toBe(0)
    })
  })

  describe('off', () => {
    it('should unsubscribe using off method', () => {
      const queue = createPrintQueue()
      const handler = vi.fn()

      queue.on('queuePause', handler)
      queue.pause()
      expect(handler).toHaveBeenCalledTimes(1)

      queue.resume()
      queue.off('queuePause', handler)
      queue.pause()
      expect(handler).toHaveBeenCalledTimes(1) // Not called again
    })
  })

  describe('printNext', () => {
    it('should process the next pending job', async () => {
      const queue = createPrintQueue()
      const div = document.createElement('div')
      div.innerHTML = '<p>Test content</p>'
      document.body.appendChild(div)

      const jobStartHandler = vi.fn()
      const jobCompleteHandler = vi.fn()

      queue.on('jobStart', jobStartHandler)
      queue.on('jobComplete', jobCompleteHandler)

      const jobId = queue.add({ content: div })

      await queue.printNext()

      expect(jobStartHandler).toHaveBeenCalled()
      expect(jobCompleteHandler).toHaveBeenCalled()
    })

    it('should not process if paused', async () => {
      const queue = createPrintQueue()
      const div = document.createElement('div')
      document.body.appendChild(div)

      const jobStartHandler = vi.fn()
      queue.on('jobStart', jobStartHandler)

      queue.add({ content: div })
      queue.pause()

      await queue.printNext()

      expect(jobStartHandler).not.toHaveBeenCalled()
    })

    it('should not process if queue is empty', async () => {
      const queue = createPrintQueue()
      const jobStartHandler = vi.fn()
      queue.on('jobStart', jobStartHandler)

      await queue.printNext()

      expect(jobStartHandler).not.toHaveBeenCalled()
    })
  })

  describe('printAll', () => {
    it('should process all pending jobs', async () => {
      const queue = createPrintQueue()
      const div = document.createElement('div')
      div.innerHTML = '<p>Test content</p>'
      document.body.appendChild(div)

      const queueCompleteHandler = vi.fn()
      queue.on('queueComplete', queueCompleteHandler)

      queue.add({ content: div })
      queue.add({ content: div })

      await queue.printAll()

      expect(queueCompleteHandler).toHaveBeenCalled()
    })

    it('should not process if paused', async () => {
      const queue = createPrintQueue()
      const div = document.createElement('div')
      document.body.appendChild(div)

      const queueCompleteHandler = vi.fn()
      queue.on('queueComplete', queueCompleteHandler)

      queue.add({ content: div })
      queue.pause()

      await queue.printAll()

      expect(queueCompleteHandler).not.toHaveBeenCalled()
    })
  })

  describe('job error handling', () => {
    it('should handle job errors', async () => {
      const queue = createPrintQueue()
      
      const jobErrorHandler = vi.fn()
      queue.on('jobError', jobErrorHandler)

      // Pass a non-existent selector to trigger an error
      const jobId = queue.add({ content: '#non-existent-element' })

      await queue.printNext()

      const job = queue.getJob(jobId)
      expect(job?.status).toBe('failed')
      expect(job?.error).toBeDefined()
      expect(jobErrorHandler).toHaveBeenCalled()
    })
  })

  describe('event handler errors', () => {
    it('should catch errors in event handlers', async () => {
      const queue = createPrintQueue()
      const div = document.createElement('div')
      div.innerHTML = '<p>Test</p>'
      document.body.appendChild(div)

      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      
      // Add a handler that throws
      queue.on('jobStart', () => {
        throw new Error('Handler error')
      })

      queue.add({ content: div })
      await queue.printNext()

      expect(consoleSpy).toHaveBeenCalled()
      consoleSpy.mockRestore()
    })
  })

  describe('priority ordering', () => {
    it('should order jobs with same priority by creation time', async () => {
      const queue = createPrintQueue()
      const div = document.createElement('div')
      div.innerHTML = '<p>Test</p>'
      document.body.appendChild(div)

      // Add jobs with same priority
      const job1Id = queue.add({ content: div, priority: 'normal' })
      await new Promise(r => setTimeout(r, 5)) // Small delay
      const job2Id = queue.add({ content: div, priority: 'normal' })

      const pending = queue.getPendingJobs()
      expect(pending[0]?.id).toBe(job1Id)
      expect(pending[1]?.id).toBe(job2Id)
    })
  })

  describe('options', () => {
    it('should accept default options', () => {
      const queue = createPrintQueue({ pageSize: 'Letter' })
      expect(queue).toBeDefined()
    })

    it('should merge job options with queue options', async () => {
      const queue = createPrintQueue({ pageSize: 'A4' })
      const div = document.createElement('div')
      div.innerHTML = '<p>Test</p>'
      document.body.appendChild(div)

      queue.add({ content: div, options: { orientation: 'landscape' } })
      
      await queue.printNext()
      // Should not throw
    })
  })
})
