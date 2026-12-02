// Both entry points must share one copy of the core (same PrintError class).
import assert from 'node:assert/strict'
import * as main from '@oxog/printkit'
import * as react from '@oxog/printkit/react'

assert.equal(react.PrintError, main.PrintError, 'PrintError differs between entry points (ESM)')
assert.equal(
  react.isPrintError,
  main.isPrintError,
  'isPrintError differs between entry points (ESM)'
)
assert.ok(main.isPrintError(new react.PrintError('UNKNOWN', 'x')))
console.log('cross-entry ESM ok')
