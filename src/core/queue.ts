import type {
  PrintQueue,
  PrintJob,
  NewPrintJob,
  PrintOptions,
  QueueEvent,
  QueueEventHandler,
} from '../types'
import { createPrinter } from './printer'
import type { Printer } from '../types'

/**
 * Generates a unique job ID
 */
function generateJobId(): string {
  return `job-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

/**
 * Event emitter for queue events
 */
class EventEmitter<E extends string> {
  private listeners: Map<E, Set<(...args: unknown[]) => void>> = new Map()

  on<T extends E>(event: T, handler: (...args: unknown[]) => void): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event)?.add(handler)

    return () => this.off(event, handler)
  }

  off<T extends E>(event: T, handler: (...args: unknown[]) => void): void {
    this.listeners.get(event)?.delete(handler)
  }

  emit<T extends E>(event: T, ...args: unknown[]): void {
    this.listeners.get(event)?.forEach((handler) => {
      try {
        handler(...args)
      } catch (error) {
        console.error(`Error in event handler for ${event}:`, error)
      }
    })
  }

  clear(): void {
    this.listeners.clear()
  }
}

/**
 * PrintQueue implementation
 */
class PrintQueueImpl implements PrintQueue {
  private jobs: Map<string, PrintJob> = new Map()
  private printer: Printer
  private emitter: EventEmitter<QueueEvent> = new EventEmitter()
  private isPaused = false
  private isProcessing = false
  private defaultOptions: PrintOptions

  constructor(options?: PrintOptions) {
    this.defaultOptions = options ?? {}
    this.printer = createPrinter(this.defaultOptions)
  }

  /**
   * Adds a job to the queue
   */
  add(job: NewPrintJob): string {
    const id = generateJobId()
    const newJob: PrintJob = {
      ...job,
      id,
      status: 'pending',
      createdAt: new Date(),
    }

    this.jobs.set(id, newJob)
    return id
  }

  /**
   * Removes a job from the queue
   */
  remove(jobId: string): boolean {
    return this.jobs.delete(jobId)
  }

  /**
   * Clears all jobs from the queue
   */
  clear(): void {
    this.jobs.clear()
  }

  /**
   * Gets a job by ID
   */
  getJob(jobId: string): PrintJob | undefined {
    return this.jobs.get(jobId)
  }

  /**
   * Gets all jobs
   */
  getJobs(): PrintJob[] {
    return Array.from(this.jobs.values())
  }

  /**
   * Gets pending jobs sorted by priority
   */
  getPendingJobs(): PrintJob[] {
    const priorityOrder = { high: 0, normal: 1, low: 2 }

    return Array.from(this.jobs.values())
      .filter((job) => job.status === 'pending')
      .sort((a, b) => {
        const aPriority = priorityOrder[a.priority ?? 'normal']
        const bPriority = priorityOrder[b.priority ?? 'normal']
        if (aPriority !== bPriority) {
          return aPriority - bPriority
        }
        return a.createdAt.getTime() - b.createdAt.getTime()
      })
  }

  /**
   * Prints the next job in the queue
   */
  async printNext(): Promise<void> {
    if (this.isPaused || this.isProcessing) {
      return
    }

    const pendingJobs = this.getPendingJobs()
    const nextJob = pendingJobs[0]

    if (!nextJob) {
      return
    }

    await this.processJob(nextJob)
  }

  /**
   * Prints all jobs in the queue
   */
  async printAll(): Promise<void> {
    if (this.isPaused) {
      return
    }

    while (!this.isPaused) {
      const pendingJobs = this.getPendingJobs()
      const nextJob = pendingJobs[0]

      if (!nextJob) {
        break
      }

      await this.processJob(nextJob)
    }

    if (!this.isPaused) {
      this.emitter.emit('queueComplete')
    }
  }

  /**
   * Pauses queue processing
   */
  pause(): void {
    this.isPaused = true
    this.emitter.emit('queuePause')
  }

  /**
   * Resumes queue processing
   */
  resume(): void {
    this.isPaused = false
    this.emitter.emit('queueResume')
  }

  /**
   * Registers an event handler
   */
  on<E extends QueueEvent>(event: E, handler: QueueEventHandler<E>): () => void {
    return this.emitter.on(event, handler as (...args: unknown[]) => void)
  }

  /**
   * Removes an event handler
   */
  off<E extends QueueEvent>(event: E, handler: QueueEventHandler<E>): void {
    this.emitter.off(event, handler as (...args: unknown[]) => void)
  }

  /**
   * Cleans up resources
   */
  destroy(): void {
    this.clear()
    this.emitter.clear()
    this.printer.destroy()
  }

  /**
   * Processes a single job
   */
  private async processJob(job: PrintJob): Promise<void> {
    if (this.isPaused) {
      return
    }

    this.isProcessing = true
    job.status = 'printing'
    this.emitter.emit('jobStart', job)

    try {
      await this.printer.print(job.content, job.options)
      job.status = 'completed'
      job.completedAt = new Date()
      this.emitter.emit('jobComplete', job)
    } catch (error) {
      job.status = 'failed'
      job.error = error instanceof Error ? error : new Error(String(error))
      job.completedAt = new Date()
      this.emitter.emit('jobError', job, job.error)
    } finally {
      this.isProcessing = false
    }
  }
}

/**
 * Creates a new PrintQueue instance
 */
export function createPrintQueue(options?: PrintOptions): PrintQueue {
  return new PrintQueueImpl(options)
}
