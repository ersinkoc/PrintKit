import { describe, it, expect } from 'vitest'
import {
  PrintError,
  createPrintError,
  isPrintError,
  wrapError,
} from '../../src/errors'

describe('errors', () => {
  describe('PrintError', () => {
    it('should create error with code and message', () => {
      const error = new PrintError('ELEMENT_NOT_FOUND', 'Element not found')
      expect(error.code).toBe('ELEMENT_NOT_FOUND')
      expect(error.message).toBe('Element not found')
      expect(error.name).toBe('PrintError')
    })

    it('should include target', () => {
      const error = new PrintError('ELEMENT_NOT_FOUND', 'Not found', '#test')
      expect(error.target).toBe('#test')
    })

    it('should be instance of Error', () => {
      const error = new PrintError('UNKNOWN', 'Error')
      expect(error).toBeInstanceOf(Error)
    })
  })

  describe('createPrintError', () => {
    it('should create error with default message', () => {
      const error = createPrintError('PRINT_NOT_SUPPORTED')
      expect(error.code).toBe('PRINT_NOT_SUPPORTED')
      expect(error.message).toContain('not supported')
    })

    it('should append details to message', () => {
      const error = createPrintError('ELEMENT_NOT_FOUND', '#test-id')
      expect(error.message).toContain('#test-id')
    })

    it('should include target', () => {
      const error = createPrintError('ELEMENT_NOT_FOUND', 'details', '#target')
      expect(error.target).toBe('#target')
    })
  })

  describe('isPrintError', () => {
    it('should return true for PrintError', () => {
      const error = new PrintError('UNKNOWN', 'Error')
      expect(isPrintError(error)).toBe(true)
    })

    it('should return false for regular Error', () => {
      const error = new Error('Regular error')
      expect(isPrintError(error)).toBe(false)
    })

    it('should return false for non-errors', () => {
      expect(isPrintError('error')).toBe(false)
      expect(isPrintError(null)).toBe(false)
      expect(isPrintError(undefined)).toBe(false)
    })
  })

  describe('wrapError', () => {
    it('should return PrintError as is', () => {
      const error = new PrintError('UNKNOWN', 'Error')
      const wrapped = wrapError(error)
      expect(wrapped).toBe(error)
    })

    it('should wrap regular Error', () => {
      const error = new Error('Regular error')
      const wrapped = wrapError(error)
      expect(wrapped).toBeInstanceOf(PrintError)
      expect(wrapped.code).toBe('UNKNOWN')
      expect(wrapped.message).toBe('Regular error')
    })

    it('should wrap string', () => {
      const wrapped = wrapError('String error')
      expect(wrapped).toBeInstanceOf(PrintError)
      expect(wrapped.message).toBe('String error')
    })

    it('should include target', () => {
      const wrapped = wrapError('Error', '#target')
      expect(wrapped.target).toBe('#target')
    })
  })
})
