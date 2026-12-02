import type { PrintOptions } from '../types'

/**
 * Default print options
 */
export const DEFAULT_OPTIONS: Required<
  Pick<
    PrintOptions,
    'pageSize' | 'orientation' | 'copyStyles' | 'removeAfterPrint' | 'printBackground'
  >
> & { title: string } = {
  title: 'Print Document',
  pageSize: 'A4',
  orientation: 'portrait',
  copyStyles: true,
  removeAfterPrint: true,
  printBackground: true,
}

/**
 * Merges user options with defaults
 */
export function mergeOptions(
  defaults: PrintOptions,
  options?: PrintOptions
): PrintOptions {
  if (!options) {
    return { ...defaults }
  }

  return {
    ...defaults,
    ...options,
    // Deep merge for margin if both have it
    margin:
      options.margin !== undefined
        ? options.margin
        : defaults.margin,
    // Merge styles arrays if both are arrays
    styles: mergeStyles(defaults.styles, options.styles),
    styleSheets: mergeArrays(defaults.styleSheets, options.styleSheets),
  }
}

/**
 * Merges style options
 */
function mergeStyles(
  defaults?: string | string[],
  options?: string | string[]
): string | string[] | undefined {
  if (!options) {
    return defaults
  }
  if (!defaults) {
    return options
  }

  const defaultArray = Array.isArray(defaults) ? defaults : [defaults]
  const optionArray = Array.isArray(options) ? options : [options]

  return [...defaultArray, ...optionArray]
}

/**
 * Merges arrays
 */
function mergeArrays<T>(
  defaults?: T[],
  options?: T[]
): T[] | undefined {
  if (!options) {
    return defaults
  }
  if (!defaults) {
    return options
  }
  return [...defaults, ...options]
}

/**
 * Validates print options
 */
export function validateOptions(options: PrintOptions): void {
  // Validate page size
  if (options.pageSize !== undefined) {
    if (typeof options.pageSize === 'string') {
      const validSizes = ['A3', 'A4', 'A5', 'Letter', 'Legal', 'Tabloid']
      if (!validSizes.includes(options.pageSize)) {
        console.warn(`Invalid page size: ${options.pageSize}. Using default.`)
      }
    } else if (typeof options.pageSize === 'object') {
      if (options.pageSize.width == null || options.pageSize.height == null) {
        console.warn('Custom page size must have width and height. Using default.')
      }
    }
  }

  // Validate orientation
  if (options.orientation !== undefined) {
    if (!['portrait', 'landscape'].includes(options.orientation)) {
      console.warn(`Invalid orientation: ${options.orientation}. Using default.`)
    }
  }

  // Validate margin
  if (options.margin !== undefined) {
    if (typeof options.margin === 'number' && options.margin < 0) {
      console.warn('Margin cannot be negative.')
    }
  }
}

/**
 * Default render scale of PDF export
 */
export const DEFAULT_PDF_SCALE = 2

/**
 * Resolves the PDF render scale: a finite number above 0, otherwise the
 * default (with a warning, like validateOptions)
 */
export function resolvePDFScale(scale: number | undefined): number {
  if (scale === undefined) {
    return DEFAULT_PDF_SCALE
  }
  if (typeof scale !== 'number' || !Number.isFinite(scale) || scale <= 0) {
    console.warn(`Invalid scale: ${String(scale)}. Using default.`)
    return DEFAULT_PDF_SCALE
  }
  return scale
}

/**
 * Gets a specific option with default fallback
 */
export function getOption<K extends keyof PrintOptions>(
  options: PrintOptions | undefined,
  key: K,
  defaultValue: PrintOptions[K]
): NonNullable<PrintOptions[K]> {
  const value = options?.[key]
  return (value !== undefined ? value : defaultValue) as NonNullable<PrintOptions[K]>
}
