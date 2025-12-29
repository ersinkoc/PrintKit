# Contributing to PrintKit

Thank you for your interest in contributing to PrintKit! This document provides guidelines and instructions for contributing.

## Code of Conduct

Please be respectful and constructive in all interactions. We're all here to build something great together.

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/printkit.git
   cd printkit
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run tests to make sure everything works:
   ```bash
   npm test
   ```

## Development Workflow

### Project Structure

```
printkit/
├── src/                    # Source code
│   ├── adapters/          # Framework adapters (React)
│   ├── core/              # Core functionality
│   ├── layout/            # Page layout utilities
│   ├── print/             # Print methods
│   ├── styles/            # Style handling
│   ├── utils/             # Utility functions
│   ├── errors.ts          # Error definitions
│   ├── types.ts           # TypeScript types
│   └── index.ts           # Main exports
├── tests/                  # Test files
│   ├── unit/              # Unit tests
│   └── integration/       # Integration tests
├── docs/                   # Documentation
├── website/               # Documentation website
└── dist/                  # Build output (generated)
```

### Available Scripts

```bash
# Development
npm run dev          # Watch mode build

# Building
npm run build        # Production build

# Testing
npm test             # Watch mode tests
npm run test:run     # Run tests once
npm run test:coverage # Run with coverage report

# Code Quality
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript check
```

### Running Tests

We use [Vitest](https://vitest.dev/) for testing. Tests are located in the `tests/` directory.

```bash
# Run all tests
npm run test:run

# Run with coverage
npm run test:coverage

# Run specific test file
npx vitest run tests/unit/core/printer.test.ts

# Watch mode
npm test
```

**Coverage Requirements:**
- Statements: 98%+
- Branches: 92%+
- Functions: 97%+
- Lines: 98%+

## Making Changes

### Branch Naming

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation changes
- `refactor/description` - Code refactoring

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): description

[optional body]

[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting
- `refactor`: Code restructuring
- `test`: Adding tests
- `chore`: Maintenance

Examples:
```
feat(pdf): add progress callback to export methods
fix(preview): keyboard navigation not working in modal
docs(readme): add React integration examples
test(queue): add tests for priority ordering
```

### Pull Request Process

1. Create a feature branch from `main`
2. Make your changes
3. Add/update tests as needed
4. Ensure all tests pass: `npm run test:run`
5. Ensure code quality: `npm run lint && npm run typecheck`
6. Update documentation if needed
7. Submit a pull request

### PR Title Format

```
type(scope): description
```

Example: `feat(react): add usePrintPreview hook`

## Code Style

### TypeScript

- Use TypeScript for all source files
- Enable strict mode
- Export types from `types.ts`
- Use explicit return types for public APIs

### Formatting

- 2 spaces for indentation
- Single quotes for strings
- No semicolons (handled by linter)
- Max line length: 100 characters

### Naming Conventions

- **Files**: `kebab-case.ts`
- **Classes**: `PascalCase`
- **Functions/Variables**: `camelCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Types/Interfaces**: `PascalCase`

### Code Organization

```typescript
// 1. Imports (external first, then internal)
import { useState } from 'react'
import type { PrintOptions } from '../types'

// 2. Types/Interfaces
interface ComponentProps {
  // ...
}

// 3. Constants
const DEFAULT_OPTIONS = {}

// 4. Helper functions
function helperFunction() {}

// 5. Main export
export function mainFunction() {}
```

## Testing Guidelines

### Test Structure

```typescript
describe('ModuleName', () => {
  describe('functionName', () => {
    it('should do something specific', () => {
      // Arrange
      const input = ...

      // Act
      const result = functionName(input)

      // Assert
      expect(result).toBe(...)
    })
  })
})
```

### Test File Naming

- Unit tests: `tests/unit/path/to/module.test.ts`
- Integration tests: `tests/integration/feature.test.ts`

### What to Test

- Public API functions
- Edge cases and error handling
- React hooks and components
- Browser compatibility scenarios

## Documentation

### Code Comments

- Use JSDoc for public APIs
- Explain "why", not "what"
- Keep comments up to date

```typescript
/**
 * Creates a new printer instance with the specified options.
 * 
 * @param options - Default options for all print operations
 * @returns A new Printer instance
 * 
 * @example
 * const printer = createPrinter({ pageSize: 'A4' })
 * await printer.print('#content')
 */
export function createPrinter(options?: PrintOptions): Printer {
  // ...
}
```

### README Updates

Update the README when:
- Adding new features
- Changing public APIs
- Adding new exports

## Releasing

Releases are handled by maintainers. The process:

1. Update `CHANGELOG.md`
2. Bump version in `package.json`
3. Create a git tag
4. Push to trigger CI/CD
5. Publish to npm

## Questions?

- Open an issue for bugs or feature requests
- Start a discussion for questions
- Check existing issues before creating new ones

## Thank You!

Your contributions make PrintKit better for everyone. We appreciate your time and effort!
