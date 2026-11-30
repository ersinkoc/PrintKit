import type { PrintJSONOptions } from '../types'
import { createPrintError } from '../errors'
import { buildPrintDocument, buildPrintHTML, printContent } from './element'
import { escapeHTML } from '../utils/escape'

/**
 * Syntax highlighting colors
 */
const SYNTAX_COLORS = {
  string: '#22863a',
  number: '#005cc5',
  boolean: '#d73a49',
  null: '#6f42c1',
  key: '#032f62',
  bracket: '#24292e',
}

/**
 * Applies syntax highlighting to a JSON string
 */
export function syntaxHighlightJSON(json: string): string {
  return json.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
    (match) => {
      let color = SYNTAX_COLORS.number

      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          // Key
          color = SYNTAX_COLORS.key
          match = match.replace(/:$/, '')
          return `<span style="color:${color}">${escapeHTML(match)}</span>:`
        } else {
          // String value
          color = SYNTAX_COLORS.string
        }
      } else if (/true|false/.test(match)) {
        color = SYNTAX_COLORS.boolean
      } else if (/null/.test(match)) {
        color = SYNTAX_COLORS.null
      }

      return `<span style="color:${color}">${escapeHTML(match)}</span>`
    }
  )
}

/**
 * Formats JSON with proper indentation
 */
export function formatJSON(data: unknown, indent = 2): string {
  let json: string | undefined
  try {
    json = JSON.stringify(data, null, indent)
  } catch {
    throw createPrintError('UNKNOWN', 'Failed to stringify JSON data')
  }
  // JSON.stringify returns undefined for functions, symbols and undefined
  if (json === undefined) {
    throw createPrintError('UNKNOWN', 'Data cannot be represented as JSON')
  }
  return json
}

/**
 * Builds HTML content for JSON printing
 */
export function buildJSONHTML(
  data: unknown,
  options: PrintJSONOptions = {}
): string {
  const { indent = 2, syntaxHighlight = false } = options

  const formatted = formatJSON(data, indent)
  const content = syntaxHighlight
    ? syntaxHighlightJSON(formatted)
    : escapeHTML(formatted)

  return `
    <pre class="print-json" style="
      font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
      font-size: 12px;
      line-height: 1.5;
      white-space: pre-wrap;
      word-wrap: break-word;
      overflow-wrap: break-word;
      padding: 16px;
      margin: 0;
      background: #f6f8fa;
      border-radius: 6px;
      border: 1px solid #e1e4e8;
    "><code>${content}</code></pre>
  `
}

/**
 * Gets JSON print styles
 */
export function getJSONPrintStyles(): string {
  return `
    .print-json {
      page-break-inside: auto;
    }
    
    .print-json code {
      display: block;
    }
    
    @media print {
      .print-json {
        background: #f6f8fa !important;
        border: 1px solid #e1e4e8 !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
  `
}

/**
 * Prints JSON data
 */
export async function printJSON(
  data: unknown,
  options: PrintJSONOptions = {}
): Promise<void> {
  if (data === undefined) {
    throw createPrintError('ELEMENT_NOT_FOUND', 'JSON data is undefined')
  }

  // Build JSON HTML
  const content = buildJSONHTML(data, options)

  // Build print document
  const doc = buildPrintDocument(content, {
    ...options,
    styles: [
      getJSONPrintStyles(),
      ...(Array.isArray(options.styles) ? options.styles : options.styles ? [options.styles] : []),
    ],
  })

  // Build and print
  const html = buildPrintHTML(doc, options)
  await printContent(html, options)
}

/**
 * Creates a collapsible JSON tree (for preview)
 * Note: This is a basic implementation for static print output
 */
export function buildCollapsibleJSONHTML(data: unknown, indent = 2): string {
  // For print purposes, we just show the formatted JSON
  // Collapsible functionality would require JavaScript which won't work in print
  return buildJSONHTML(data, { indent, syntaxHighlight: true })
}
