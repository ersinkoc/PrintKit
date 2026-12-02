import type { PageSize, PageSizeName, Orientation, Dimensions } from '../types'

/**
 * Standard page sizes in millimeters
 */
export const PAGE_SIZES: Record<PageSizeName, Dimensions> = {
  A3: { width: '297mm', height: '420mm' },
  A4: { width: '210mm', height: '297mm' },
  A5: { width: '148mm', height: '210mm' },
  Letter: { width: '8.5in', height: '11in' },
  Legal: { width: '8.5in', height: '14in' },
  Tabloid: { width: '11in', height: '17in' },
}

/**
 * Normalizes a unit value to a string with unit
 */
export function normalizeUnit(value: number | string | undefined): string {
  if (value === undefined) {
    return '0mm'
  }
  if (typeof value === 'number') {
    return `${value}mm`
  }
  // If it's already a string with unit, return as is
  if (/\d+\s*(mm|cm|in|pt|px|%|em|rem)$/i.test(value)) {
    return value
  }
  // If it's just a number string, add mm
  return `${value}mm`
}

/**
 * Checks if a page size is a standard size name
 */
export function isPageSizeName(size: PageSize): size is PageSizeName {
  // Own keys only: `'toString' in PAGE_SIZES` is true
  return typeof size === 'string' && Object.prototype.hasOwnProperty.call(PAGE_SIZES, size)
}

/**
 * Gets page dimensions for a given size and orientation
 */
export function getPageDimensions(
  size: PageSize,
  orientation: Orientation = 'portrait'
): Dimensions {
  let dimensions: Dimensions

  if (isPageSizeName(size)) {
    dimensions = { ...PAGE_SIZES[size] }
  } else if (typeof size === 'string' || size.width == null || size.height == null) {
    // Unknown name (e.g. 'a4', 'B5') or a custom size missing a side: use the
    // default size, as validateOptions warns
    dimensions = { ...PAGE_SIZES.A4 }
  } else {
    dimensions = {
      width: normalizeUnit(size.width),
      height: normalizeUnit(size.height),
    }
  }

  // Swap dimensions for landscape orientation
  if (orientation === 'landscape') {
    return {
      width: dimensions.height,
      height: dimensions.width,
    }
  }

  return dimensions
}

/**
 * Builds CSS for @page rule
 */
export function buildPageCSS(
  size: PageSize,
  orientation: Orientation = 'portrait'
): string {
  const dimensions = getPageDimensions(size, orientation)

  return `
    @page {
      size: ${dimensions.width} ${dimensions.height};
    }
  `
}

/**
 * Gets pixel dimensions for a page size (for preview)
 * Uses 96 DPI as standard screen resolution
 */
export function getPagePixelDimensions(
  size: PageSize,
  orientation: Orientation = 'portrait',
  dpi = 96
): { width: number; height: number } {
  const dimensions = getPageDimensions(size, orientation)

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
    width: Math.round(parseToPixels(dimensions.width)),
    height: Math.round(parseToPixels(dimensions.height)),
  }
}
