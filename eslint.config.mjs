import reactHooks from 'eslint-plugin-react-hooks'
import { oxogConfig } from './eslint.base.mjs'

export default [
  // Browser globals: the printer, preview modal and PDF export work on window/document.
  // tests/package/react-types.tsx is a consumer fixture type-checked by tests/package/react-types.mjs.
  ...oxogConfig({ browser: true, ignores: ['tests/package/**/*.tsx'] }),
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      // The classic hooks rules (rules-of-hooks, exhaustive-deps) for the React adapter
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      // Repo policy kept from the 1.x config
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true,
          caughtErrors: 'none',
        },
      ],
      '@typescript-eslint/no-non-null-assertion': 'error',
    },
  },
  {
    files: ['tests/**/*.{ts,tsx}'],
    rules: { '@typescript-eslint/no-non-null-assertion': 'off' },
  },
  {
    // Mirrors the README examples verbatim (async handlers passed to onClick, as users write them)
    files: ['tests/types/readme-examples.tsx'],
    rules: {
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
    },
  },
]
