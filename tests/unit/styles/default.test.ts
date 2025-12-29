import { describe, it, expect } from 'vitest'
import {
  PRINT_HIDE_CLASS,
  PRINT_ONLY_CLASS,
  getDefaultPrintStyles,
  getBaseDocumentStyles,
  getAllDefaultStyles,
} from '../../../src/styles/default'

describe('default styles', () => {
  describe('constants', () => {
    it('should export correct class names', () => {
      expect(PRINT_HIDE_CLASS).toBe('print-hide')
      expect(PRINT_ONLY_CLASS).toBe('print-only')
    })
  })

  describe('getDefaultPrintStyles', () => {
    it('should include print visibility styles', () => {
      const styles = getDefaultPrintStyles()
      expect(styles).toContain('@media print')
      expect(styles).toContain(PRINT_HIDE_CLASS)
      expect(styles).toContain(PRINT_ONLY_CLASS)
      expect(styles).toContain('display: none')
    })

    it('should include print color adjust', () => {
      const styles = getDefaultPrintStyles()
      expect(styles).toContain('print-color-adjust')
    })
  })

  describe('getBaseDocumentStyles', () => {
    it('should include box-sizing reset', () => {
      const styles = getBaseDocumentStyles()
      expect(styles).toContain('box-sizing: border-box')
    })

    it('should include font-family', () => {
      const styles = getBaseDocumentStyles()
      expect(styles).toContain('font-family')
    })
  })

  describe('getAllDefaultStyles', () => {
    it('should combine all default styles', () => {
      const styles = getAllDefaultStyles()
      expect(styles).toContain('@media print')
      expect(styles).toContain('box-sizing')
      expect(styles).toContain(PRINT_HIDE_CLASS)
    })
  })
})
