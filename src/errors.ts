import type { PrintErrorCode, PrintTarget, PrintError as IPrintError } from './types'

/**
 * Custom error class for print operations
 */
export class PrintError extends Error implements IPrintError {
  public readonly code: PrintErrorCode
  public readonly target?: PrintTarget | undefined

  constructor(code: PrintErrorCode, message: string, target?: PrintTarget) {
    super(message)
    this.name = 'PrintError'
    this.code = code
    this.target = target

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, PrintError)
    }
  }
}

/**
 * Error messages for each error code
 */
const ERROR_MESSAGES: Record<PrintErrorCode, string> = {
  PRINT_NOT_SUPPORTED: 'Printing is not supported in this environment',
  ELEMENT_NOT_FOUND: 'Element not found',
  IFRAME_LOAD_FAILED: 'Failed to load print iframe',
  PDF_EXPORT_FAILED: 'Failed to export PDF',
  STYLE_LOAD_FAILED: 'Failed to load stylesheet',
  CANCELLED: 'Print operation was cancelled',
  UNKNOWN: 'An unknown error occurred',
}

/**
 * Creates a PrintError with the appropriate message
 */
export function createPrintError(
  code: PrintErrorCode,
  details?: string,
  target?: PrintTarget
): PrintError {
  let message = ERROR_MESSAGES[code]

  if (details) {
    message = `${message}: ${details}`
  }

  return new PrintError(code, message, target)
}

/**
 * Type guard to check if an error is a PrintError
 */
export function isPrintError(error: unknown): error is PrintError {
  return error instanceof PrintError
}

/**
 * Wraps an unknown error as a PrintError
 */
export function wrapError(error: unknown, target?: PrintTarget): PrintError {
  if (isPrintError(error)) {
    return error
  }

  if (error instanceof Error) {
    return new PrintError('UNKNOWN', error.message, target)
  }

  return new PrintError('UNKNOWN', String(error), target)
}

/**
 * Reports an error thrown by a user callback that no caller can catch (a
 * click, an event listener, an onError handler that throws itself).
 * @internal
 */
export function reportCallbackError(label: string, error: unknown): void {
  console.error(`[PrintKit] Error in ${label}:`, error)
}
