import { buildLinkTag, buildStyleTag } from './inject'

/**
 * Copies all linked stylesheets from the current page
 */
export function copyLinkedStylesheets(): string[] {
  const links: string[] = []
  const linkElements = document.querySelectorAll('link[rel="stylesheet"]')

  linkElements.forEach((link) => {
    const href = (link as HTMLLinkElement).href
    if (href) {
      links.push(buildLinkTag(href))
    }
  })

  return links
}

/**
 * Copies all inline styles from the current page
 */
export function copyInlineStyles(): string[] {
  const styles: string[] = []
  const styleElements = document.querySelectorAll('style')

  styleElements.forEach((style) => {
    // Skip PrintKit injected styles
    if (style.hasAttribute('data-printkit')) {
      return
    }

    const content = style.textContent
    if (content) {
      styles.push(buildStyleTag(content))
    }
  })

  return styles
}

/**
 * Copies all styles (linked and inline) from the current page
 */
export function copyPageStyles(): string[] {
  return [...copyLinkedStylesheets(), ...copyInlineStyles()]
}

/**
 * Builds HTML string with all copied styles
 */
export function buildCopiedStylesHTML(): string {
  return copyPageStyles().join('\n')
}

/**
 * Gets computed styles for an element as inline CSS
 */
export function getComputedStylesCSS(element: HTMLElement): string {
  const computed = window.getComputedStyle(element)
  const styles: string[] = []

  for (let i = 0; i < computed.length; i++) {
    const prop = computed[i]
    if (prop) {
      const value = computed.getPropertyValue(prop)
      if (value) {
        styles.push(`${prop}: ${value}`)
      }
    }
  }

  return styles.join('; ')
}

/**
 * Applies computed styles inline to an element
 */
export function inlineComputedStyles(element: HTMLElement): void {
  const computed = window.getComputedStyle(element)

  for (let i = 0; i < computed.length; i++) {
    const prop = computed[i]
    if (prop) {
      const value = computed.getPropertyValue(prop)
      if (value) {
        element.style.setProperty(prop, value)
      }
    }
  }
}

/**
 * Recursively applies computed styles to an element and its children
 */
export function inlineAllStyles(element: HTMLElement): void {
  inlineComputedStyles(element)

  const children = element.querySelectorAll('*')
  children.forEach((child) => {
    if (child instanceof HTMLElement) {
      inlineComputedStyles(child)
    }
  })
}
