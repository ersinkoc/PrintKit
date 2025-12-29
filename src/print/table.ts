import type { TableData, PrintTableOptions } from '../types'
import { createPrintError } from '../errors'
import { buildPrintDocument, buildPrintHTML, printContent } from './element'

/**
 * Escapes HTML special characters
 */
function escapeHTML(str: string | number): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

/**
 * Validates table data
 */
export function validateTableData(data: TableData): void {
  if (!data) {
    throw createPrintError('ELEMENT_NOT_FOUND', 'Table data is empty')
  }

  if (!Array.isArray(data.headers) || data.headers.length === 0) {
    throw createPrintError('ELEMENT_NOT_FOUND', 'Table headers are required')
  }

  if (!Array.isArray(data.rows)) {
    throw createPrintError('ELEMENT_NOT_FOUND', 'Table rows must be an array')
  }
}

/**
 * Builds table header HTML
 */
export function buildTableHeader(
  headers: string[],
  options: PrintTableOptions = {}
): string {
  const headerStyles = options.headerStyles ?? ''
  const cellStyles = options.cellStyles ?? ''

  const cells = headers
    .map(
      (header) =>
        `<th style="${cellStyles}">${escapeHTML(header)}</th>`
    )
    .join('')

  return `
    <thead style="${headerStyles}">
      <tr>${cells}</tr>
    </thead>
  `
}

/**
 * Builds table row HTML
 */
export function buildTableRow(
  cells: (string | number)[],
  index: number,
  options: PrintTableOptions = {}
): string {
  const cellStyles = options.cellStyles ?? ''
  const isStriped = options.stripedRows && index % 2 === 1

  const rowStyle = isStriped ? 'background-color: #f9f9f9;' : ''

  const cellsHTML = cells
    .map((cell) => `<td style="${cellStyles}">${escapeHTML(cell)}</td>`)
    .join('')

  return `<tr style="${rowStyle}">${cellsHTML}</tr>`
}

/**
 * Builds table body HTML
 */
export function buildTableBody(
  rows: (string | number)[][],
  options: PrintTableOptions = {}
): string {
  const rowsHTML = rows
    .map((row, index) => buildTableRow(row, index, options))
    .join('')

  return `<tbody>${rowsHTML}</tbody>`
}

/**
 * Builds complete table HTML
 */
export function buildTableHTML(
  data: TableData,
  options: PrintTableOptions = {}
): string {
  const tableStyles = options.tableStyles ?? ''
  const bordered = options.bordered !== false

  const borderStyle = bordered
    ? 'border: 1px solid #ddd; border-collapse: collapse;'
    : 'border-collapse: collapse;'

  const captionHTML = data.caption
    ? `<caption style="padding: 10px; font-weight: bold; text-align: left;">${escapeHTML(data.caption)}</caption>`
    : ''

  return `
    <table class="print-table" style="
      width: 100%;
      ${borderStyle}
      ${tableStyles}
    ">
      ${captionHTML}
      ${buildTableHeader(data.headers, options)}
      ${buildTableBody(data.rows, options)}
    </table>
  `
}

/**
 * Gets table print styles
 */
export function getTablePrintStyles(options: PrintTableOptions = {}): string {
  const bordered = options.bordered !== false

  return `
    .print-table {
      page-break-inside: auto;
      border-collapse: collapse;
      width: 100%;
    }
    
    .print-table thead {
      display: table-header-group;
    }
    
    .print-table tfoot {
      display: table-footer-group;
    }
    
    .print-table tbody tr {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    
    .print-table th,
    .print-table td {
      padding: 8px 12px;
      text-align: left;
      vertical-align: top;
      ${bordered ? 'border: 1px solid #ddd;' : ''}
    }
    
    .print-table th {
      font-weight: bold;
      background-color: #f5f5f5;
    }
    
    @media print {
      .print-table {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      
      .print-table th {
        background-color: #f5f5f5 !important;
      }
      
      .print-table tbody tr:nth-child(even) {
        background-color: #f9f9f9 !important;
      }
    }
  `
}

/**
 * Prints table data
 */
export async function printTable(
  data: TableData,
  options: PrintTableOptions = {}
): Promise<void> {
  // Validate table data
  validateTableData(data)

  // Build table HTML
  const content = buildTableHTML(data, options)

  // Build print document
  const doc = buildPrintDocument(content, {
    ...options,
    styles: [
      getTablePrintStyles(options),
      ...(Array.isArray(options.styles) ? options.styles : options.styles ? [options.styles] : []),
    ],
  })

  // Build and print
  const html = buildPrintHTML(doc, options)
  await printContent(html, options)
}

/**
 * Converts an array of objects to TableData
 */
export function objectArrayToTableData(
  data: Record<string, unknown>[],
  options: { headers?: string[]; keys?: string[] } = {}
): TableData {
  if (!data || data.length === 0) {
    return { headers: [], rows: [] }
  }

  const firstItem = data[0]
  if (!firstItem) {
    return { headers: [], rows: [] }
  }

  const keys = options.keys ?? Object.keys(firstItem)
  const headers = options.headers ?? keys

  const rows = data.map((item) =>
    keys.map((key) => {
      const value = item[key]
      if (value === null || value === undefined) {
        return ''
      }
      if (typeof value === 'object') {
        return JSON.stringify(value)
      }
      return String(value)
    })
  )

  return { headers, rows }
}
