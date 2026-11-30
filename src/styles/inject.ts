import { escapeHTML, escapeStyleContent } from '../utils/escape'

/**
 * Generates a unique ID for injected styles
 */
export function generateStyleId(): string {
  return `printkit-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

/**
 * Injects print styles into the document head
 * Returns the style element ID for later removal
 */
export function injectPrintStyles(styles: string): string {
  const id = generateStyleId()
  const style = document.createElement('style')
  style.id = id
  style.setAttribute('data-printkit', 'true')
  style.textContent = styles
  document.head.appendChild(style)
  return id
}

/**
 * Removes previously injected print styles
 */
export function removePrintStyles(styleId: string): void {
  const style = document.getElementById(styleId)
  if (style) {
    style.remove()
  }
}

/**
 * Removes all PrintKit styles from the document
 */
export function removeAllPrintStyles(): void {
  const styles = document.querySelectorAll('style[data-printkit="true"]')
  styles.forEach((style) => style.remove())
}

/**
 * Builds a style tag HTML string
 */
export function buildStyleTag(styles: string | string[]): string {
  const content = Array.isArray(styles) ? styles.join('\n') : styles
  return `<style>${escapeStyleContent(content)}</style>`
}

/**
 * Builds a link tag HTML string for external stylesheets
 */
export function buildLinkTag(href: string): string {
  return `<link rel="stylesheet" href="${escapeHTML(href)}">`
}

/**
 * Builds link tags for multiple stylesheets
 */
export function buildLinkTags(hrefs: string[]): string {
  return hrefs.map(buildLinkTag).join('\n')
}

/**
 * Combines multiple style sources into a single CSS string
 */
export function combineStyles(
  sources: Array<string | string[] | undefined>
): string {
  const result: string[] = []

  for (const source of sources) {
    if (!source) continue
    if (Array.isArray(source)) {
      result.push(...source)
    } else {
      result.push(source)
    }
  }

  return result.join('\n')
}

/**
 * Wraps styles in a media query
 */
export function wrapInMediaQuery(styles: string, media: string): string {
  return `@media ${media} { ${styles} }`
}

/**
 * Wraps styles in a print media query
 */
export function wrapInPrintMedia(styles: string): string {
  return wrapInMediaQuery(styles, 'print')
}
