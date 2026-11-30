import type { MarginOptions } from '../types'
import { normalizeUnit } from './page-size'

/**
 * Default margins in millimeters
 */
export const DEFAULT_MARGIN = 10

/**
 * Normalized margin options with string values only
 */
export interface NormalizedMargins {
  top: string
  right: string
  bottom: string
  left: string
}

/**
 * Normalizes margin options to a complete MarginOptions object
 */
export function normalizeMargins(
  margin?: number | string | MarginOptions
): NormalizedMargins {
  if (margin === undefined) {
    const value = normalizeUnit(DEFAULT_MARGIN)
    return { top: value, right: value, bottom: value, left: value }
  }

  // A single value ('15mm', '1in', 12) applies to all four sides
  if (typeof margin === 'number' || typeof margin === 'string') {
    const value = normalizeUnit(margin)
    return { top: value, right: value, bottom: value, left: value }
  }

  return {
    top: normalizeUnit(margin.top ?? DEFAULT_MARGIN),
    right: normalizeUnit(margin.right ?? DEFAULT_MARGIN),
    bottom: normalizeUnit(margin.bottom ?? DEFAULT_MARGIN),
    left: normalizeUnit(margin.left ?? DEFAULT_MARGIN),
  }
}

/**
 * Builds CSS for @page margins
 */
export function buildMarginCSS(margin?: number | string | MarginOptions): string {
  const margins = normalizeMargins(margin)

  return `
    @page {
      margin: ${margins.top} ${margins.right} ${margins.bottom} ${margins.left};
    }
  `
}

/**
 * Builds inline CSS for body margins
 */
export function buildBodyMarginCSS(margin?: number | string | MarginOptions): string {
  const margins = normalizeMargins(margin)

  return `
    body {
      margin: 0;
      padding: ${margins.top} ${margins.right} ${margins.bottom} ${margins.left};
      box-sizing: border-box;
    }
  `
}

/**
 * Gets margin values as pixels (for preview)
 */
export function getMarginsInPixels(
  margin?: number | string | MarginOptions,
  dpi = 96
): { top: number; right: number; bottom: number; left: number } {
  const margins = normalizeMargins(margin)

  const parseToPixels = (value: string): number => {
    const num = parseFloat(value)
    if (value.endsWith('mm')) {
      return (num / 25.4) * dpi
    }
    if (value.endsWith('cm')) {
      return (num / 2.54) * dpi
    }
    if (value.endsWith('in')) {
      return num * dpi
    }
    if (value.endsWith('pt')) {
      return (num / 72) * dpi
    }
    // Default to pixels
    return num
  }

  return {
    top: Math.round(parseToPixels(margins.top)),
    right: Math.round(parseToPixels(margins.right)),
    bottom: Math.round(parseToPixels(margins.bottom)),
    left: Math.round(parseToPixels(margins.left)),
  }
}
