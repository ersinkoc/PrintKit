// React consumers: the declarations of @oxog/printkit/react must compile under
// React 18 and React 19 type definitions. Type-checks react-types.tsx (a
// consumer fixture, not executed) in the scratch project the archive is
// installed into, with the repo's TypeScript.
import { execFileSync } from 'node:child_process'
import { copyFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.env.OXOG_PACKAGE_ROOT
if (!root) throw new Error('OXOG_PACKAGE_ROOT is not set (run through scripts/check-package.mjs)')
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const run = (command, args) => execFileSync(command, args, { stdio: 'inherit' })
const install = (...specs) =>
  run(npm, [
    'install',
    '--prefer-offline',
    '--ignore-scripts',
    '--no-audit',
    '--no-fund',
    '--no-package-lock',
    ...specs,
  ])

copyFileSync(join(root, 'tests/package/react-types.tsx'), 'react-types.tsx')
const tsc = () =>
  run(process.execPath, [
    join(root, 'node_modules/typescript/bin/tsc'),
    '--noEmit',
    '--strict',
    '--module',
    'NodeNext',
    '--moduleResolution',
    'NodeNext',
    '--jsx',
    'react-jsx',
    '--lib',
    'ES2020,DOM',
    '--skipLibCheck',
    'false',
    '--types',
    'node',
    '--typeRoots',
    join(root, 'node_modules/@types'),
    'react-types.tsx',
  ])

install(
  `@types/react@${manifest.devDependencies['@types/react']}`,
  `@types/react-dom@${manifest.devDependencies['@types/react-dom']}`
)
tsc()
install('@types/react@19', '@types/react-dom@19')
tsc()
console.log('React 18 and React 19 types ok')
