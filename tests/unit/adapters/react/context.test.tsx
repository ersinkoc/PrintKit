import { describe, it, expect } from 'vitest'
import { renderHook } from '@testing-library/react'
import type React from 'react'
import { PrintContext, usePrintContext, usePrintContextOptional } from '../../../../src/adapters/react/context'

describe('React Context', () => {
  describe('usePrintContextOptional', () => {
    it('should return null when no provider', () => {
      const { result } = renderHook(() => usePrintContextOptional())
      
      expect(result.current).toBeNull()
    })

    it('should return context when provider exists', () => {
      const defaultOptions = { pageSize: 'A4' as const }
      
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <PrintContext.Provider value={{ defaultOptions, setDefaultOptions: () => undefined }}>
          {children}
        </PrintContext.Provider>
      )
      
      const { result } = renderHook(() => usePrintContextOptional(), { wrapper })
      
      expect(result.current?.defaultOptions).toEqual(defaultOptions)
    })
  })

  describe('usePrintContext', () => {
    it('should throw when no provider', () => {
      expect(() => {
        renderHook(() => usePrintContext())
      }).toThrow('usePrintContext must be used within a PrintProvider')
    })

    it('should return context when provider exists', () => {
      const defaultOptions = { pageSize: 'Letter' as const }
      
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <PrintContext.Provider value={{ defaultOptions, setDefaultOptions: () => undefined }}>
          {children}
        </PrintContext.Provider>
      )
      
      const { result } = renderHook(() => usePrintContext(), { wrapper })
      
      expect(result.current?.defaultOptions).toEqual(defaultOptions)
    })
  })
})
