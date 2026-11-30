/**
 * Escapes text for use in HTML element content or a quoted attribute value.
 */
export function escapeHTML(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

/**
 * Makes CSS text safe to embed inside a `<style>` element: a literal
 * `</style` would otherwise end the element and let the rest be parsed as HTML.
 * `<\/style` means the same thing to the CSS parser.
 */
export function escapeStyleContent(css: string): string {
  return css.replace(/<\/(style)/gi, '<\\/$1')
}
