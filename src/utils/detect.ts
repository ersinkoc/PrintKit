/**
 * Checks if the print API is supported in the current environment
 */
export function isPrintSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.print === 'function' &&
    typeof document !== 'undefined'
  )
}

/**
 * Checks if PDF export is supported (requires Canvas API)
 */
export function isPDFSupported(): boolean {
  if (typeof document === 'undefined') {
    return false
  }

  try {
    const canvas = document.createElement('canvas')
    return (
      typeof canvas.getContext === 'function' &&
      canvas.getContext('2d') !== null &&
      typeof canvas.toDataURL === 'function'
    )
  } catch {
    return false
  }
}

/**
 * Checks if the environment is a browser
 */
export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined'
}

/**
 * Checks if CSS @page rule is supported
 */
export function isPageRuleSupported(): boolean {
  if (!isBrowser()) {
    return false
  }

  try {
    const style = document.createElement('style')
    style.textContent = '@page { size: A4; }'
    document.head.appendChild(style)
    const sheet = style.sheet
    const firstRule = sheet?.cssRules[0]
    const supported =
      sheet !== null &&
      sheet.cssRules.length > 0 &&
      firstRule !== undefined &&
      firstRule.cssText.includes('@page')
    document.head.removeChild(style)
    return supported
  } catch {
    return false
  }
}
