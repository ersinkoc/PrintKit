import type {
  Printer,
  PrintOptions,
  PrintTarget,
  PrintJSONOptions,
  PrintTableOptions,
  TableData,
} from '../types'
import { isPrintSupported } from '../utils/detect'
import { createPrintError } from '../errors'
import { printElement, reportError } from '../print/element'
import { printHTML } from '../print/html'
import { printURL } from '../print/url'
import { printImage, printImages } from '../print/image'
import { printJSON } from '../print/json'
import { printTable } from '../print/table'
import { DEFAULT_OPTIONS, mergeOptions, validateOptions } from './config'

/**
 * Printer implementation
 */
class PrinterImpl implements Printer {
  private defaultOptions: PrintOptions

  constructor(options?: PrintOptions) {
    // Check if printing is supported
    if (!isPrintSupported()) {
      console.warn('Printing is not supported in this environment')
    }

    this.defaultOptions = { ...DEFAULT_OPTIONS, ...options }

    if (options) {
      validateOptions(options)
    }
  }

  /**
   * Prints an element or elements
   */
  async print(target: PrintTarget, options?: PrintOptions): Promise<void> {
    await this.run(options, (mergedOptions) => printElement(target, mergedOptions))
  }

  /**
   * Prints HTML content
   */
  async printHTML(html: string, options?: PrintOptions): Promise<void> {
    await this.run(options, (mergedOptions) => printHTML(html, mergedOptions))
  }

  /**
   * Prints content from a URL
   */
  async printURL(url: string, options?: PrintOptions): Promise<void> {
    await this.run(options, (mergedOptions) => printURL(url, mergedOptions))
  }

  /**
   * Prints an image
   */
  async printImage(
    src: string | HTMLImageElement,
    options?: PrintOptions
  ): Promise<void> {
    await this.run(options, (mergedOptions) => printImage(src, mergedOptions))
  }

  /**
   * Prints multiple images
   */
  async printImages(
    sources: (string | HTMLImageElement)[],
    options?: PrintOptions
  ): Promise<void> {
    await this.run(options, (mergedOptions) => printImages(sources, mergedOptions))
  }

  /**
   * Prints JSON data
   */
  async printJSON(data: unknown, options?: PrintJSONOptions): Promise<void> {
    await this.run(options, (mergedOptions) => printJSON(data, mergedOptions))
  }

  /**
   * Prints table data
   */
  async printTable(data: TableData, options?: PrintTableOptions): Promise<void> {
    await this.run(options, (mergedOptions) => printTable(data, mergedOptions))
  }

  /**
   * Runs a print job with the merged options. Every failure, including the
   * ones raised before the print frame exists (target not found, empty HTML,
   * image that fails to load), is reported once through `onError` and rethrown.
   */
  private async run<T extends PrintOptions>(
    options: T | undefined,
    job: (mergedOptions: T) => Promise<void>
  ): Promise<void> {
    if (options) {
      validateOptions(options)
    }
    const mergedOptions = mergeOptions(this.defaultOptions, options) as T
    try {
      if (!isPrintSupported()) {
        throw createPrintError('PRINT_NOT_SUPPORTED')
      }
      await job(mergedOptions)
    } catch (error) {
      // Thrown non-objects only come from user callbacks, which printContent
      // has already reported (they cannot be de-duplicated by identity)
      if (typeof error === 'object' && error !== null) {
        reportError(error, mergedOptions)
      }
      throw error
    }
  }

  /**
   * Sets default options
   */
  setDefaultOptions(options: PrintOptions): void {
    validateOptions(options)
    this.defaultOptions = mergeOptions(this.defaultOptions, options)
  }

  /**
   * Gets current default options
   */
  getDefaultOptions(): PrintOptions {
    return { ...this.defaultOptions }
  }

  /**
   * Cleans up resources
   */
  destroy(): void {
    // Currently no resources to clean up
    // This method is for future use and API consistency
  }
}

/**
 * Creates a new Printer instance
 */
export function createPrinter(options?: PrintOptions): Printer {
  return new PrinterImpl(options)
}

/**
 * Default printer instance (lazy initialized)
 */
let defaultPrinter: Printer | null = null

/**
 * Gets or creates the default printer instance
 */
export function getDefaultPrinter(): Printer {
  if (!defaultPrinter) {
    defaultPrinter = createPrinter()
  }
  return defaultPrinter
}
