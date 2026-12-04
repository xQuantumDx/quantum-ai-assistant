# Contributing to Quantum RAG Assistant

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Code of Conduct

By participating in this project, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md).

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in [Issues](https://github.com/yourusername/quantum-rag-assistant/issues)
2. If not, create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots (if applicable)
   - Environment details (OS, Node.js version, browser)

### Suggesting Features

1. Check existing [Issues](https://github.com/yourusername/quantum-rag-assistant/issues) and [Discussions](https://github.com/yourusername/quantum-rag-assistant/discussions)
2. Create a new issue with:
   - Clear title and description
   - Use case and motivation
   - Proposed solution (if any)
   - Alternatives considered

### Pull Requests

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Run tests: `npm run test`
5. Run linting: `npm run lint`
6. Run type checking: `npm run type-check`
7. Commit your changes: `git commit -m 'Add amazing feature'`
8. Push to your fork: `git push origin feature/amazing-feature`
9. Open a Pull Request

## Development Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/quantum-rag-assistant.git
cd quantum-rag-assistant

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Start development server
npm run dev
```

## Coding Standards

### TypeScript

- Use strict mode
- Prefer interfaces over types for object shapes
- Use meaningful names
- Avoid `any` - use `unknown` or proper types
- Use generics appropriately

### React

- Use functional components with hooks
- Follow the Rules of Hooks
- Use proper component composition
- Memoize with `useMemo`/`useCallback` when needed
- Keep components small and focused

### Styling

- Use Tailwind CSS utility classes
- Follow the design system colors and spacing
- Use CSS variables for theming
- Mobile-first responsive design

### Git

- Use conventional commits:
  - `feat:` for new features
  - `fix:` for bug fixes
  - `docs:` for documentation
  - `style:` for formatting
  - `refactor:` for code restructuring
  - `test:` for tests
  - `chore:` for maintenance

## Testing

- Write unit tests for utility functions
- Write integration tests for API routes
- Write component tests for React components
- Aim for >80% code coverage

## Documentation

- Update README.md for new features
- Add JSDoc comments for public APIs
- Update API documentation for new endpoints
- Keep CHANGELOG.md updated

## Release Process

1. Update version in `package.json`
2. Update CHANGELOG.md
3. Create a release tag
4. GitHub Actions will build and deploy

## Questions?

Feel free to open a [Discussion](https://github.com/yourusername/quantum-rag-assistant/discussions) or reach out to the maintainers.