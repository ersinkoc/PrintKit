// Both entry points must share one copy of the core (same PrintError class).
const assert = require('node:assert/strict')
const main = require('@oxog/printkit')
const react = require('@oxog/printkit/react')

assert.equal(react.PrintError, main.PrintError, 'PrintError differs between entry points (CJS)')
assert.ok(main.isPrintError(new react.PrintError('UNKNOWN', 'x')))
assert.equal(require('@oxog/printkit/package.json').name, '@oxog/printkit')
console.log('cross-entry CJS ok')
