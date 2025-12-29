/**
 * CSS class to hide elements when printing
 */
export const PRINT_HIDE_CLASS = 'print-hide'

/**
 * CSS class to show elements only when printing
 */
export const PRINT_ONLY_CLASS = 'print-only'

/**
 * Default print styles
 */
export function getDefaultPrintStyles(): string {
  return `
    /* Print visibility classes */
    @media print {
      .${PRINT_HIDE_CLASS},
      .no-print {
        display: none !important;
        visibility: hidden !important;
      }
      
      .${PRINT_ONLY_CLASS},
      .print-only {
        display: block !important;
        visibility: visible !important;
      }
    }
    
    @media screen {
      .${PRINT_ONLY_CLASS},
      .print-only {
        display: none !important;
        visibility: hidden !important;
      }
    }
    
    /* Default print optimizations */
    @media print {
      * {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      
      body {
        margin: 0;
        padding: 0;
      }
      
      /* Remove backgrounds by default for better printing */
      html {
        background: white !important;
      }
      
      /* Ensure links are readable */
      a[href]:after {
        content: none !important;
      }
      
      /* Prevent orphans and widows */
      p, h1, h2, h3, h4, h5, h6 {
        orphans: 3;
        widows: 3;
      }
      
      /* Avoid breaking inside these elements */
      h1, h2, h3, h4, h5, h6 {
        page-break-after: avoid;
        break-after: avoid;
      }
      
      img {
        page-break-inside: avoid;
        break-inside: avoid;
        max-width: 100% !important;
      }
      
      table {
        page-break-inside: auto;
      }
      
      tr {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      
      thead {
        display: table-header-group;
      }
      
      tfoot {
        display: table-footer-group;
      }
    }
  `
}

/**
 * Builds base document styles
 */
export function getBaseDocumentStyles(): string {
  return `
    *, *::before, *::after {
      box-sizing: border-box;
    }
    
    html {
      font-size: 16px;
      line-height: 1.5;
    }
    
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 
                   'Helvetica Neue', Arial, sans-serif;
      color: #000;
      background: #fff;
    }
    
    img {
      max-width: 100%;
      height: auto;
    }
    
    table {
      border-collapse: collapse;
      width: 100%;
    }
    
    th, td {
      text-align: left;
      padding: 8px;
    }
    
    pre, code {
      font-family: 'Courier New', Courier, monospace;
      font-size: 14px;
    }
    
    pre {
      white-space: pre-wrap;
      word-wrap: break-word;
      overflow-x: auto;
    }
  `
}

/**
 * Builds print background styles
 */
export function getPrintBackgroundStyles(): string {
  return `
    @media print {
      * {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        color-adjust: exact !important;
      }
    }
  `
}

/**
 * Combines all default styles
 */
export function getAllDefaultStyles(): string {
  return [
    getBaseDocumentStyles(),
    getDefaultPrintStyles(),
    getPrintBackgroundStyles(),
  ].join('\n')
}
