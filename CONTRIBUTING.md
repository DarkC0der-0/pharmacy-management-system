# 🤝 Contributing to Pharmacy Management System

Thank you for your interest in contributing! This document provides guidelines for contributing to this project.

---

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Testing](#testing)

---

## 📜 Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inspiring community for all.

### Our Standards

- ✅ Be respectful and inclusive
- ✅ Welcome newcomers and help them learn
- ✅ Focus on what is best for the community
- ✅ Show empathy towards other community members

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Python 3.10+
- PostgreSQL
- Redis (optional)
- Git

### Setup Development Environment

1. **Fork the repository**
   ```bash
   # Click "Fork" on GitHub
   ```

2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/pharmacy-management-system.git
   cd pharmacy-management-system
   ```

3. **Add upstream remote**
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/pharmacy-management-system.git
   ```

4. **Install dependencies**
   ```bash
   npm install
   ```

5. **Setup environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your values
   ```

6. **Generate Prisma client**
   ```bash
   npx prisma generate
   ```

7. **Run development server**
   ```bash
   npm run dev
   ```

---

## 🔄 Development Workflow

### 1. Create a Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/bug-description
```

Branch naming conventions:
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Test additions/updates
- `chore/` - Maintenance tasks

### 2. Make Changes

- Write clean, maintainable code
- Follow existing code style
- Add comments for complex logic
- Update documentation if needed

### 3. Test Your Changes

```bash
# Run linting
npm run lint

# Run type checking
npm run type-check

# Run tests (if available)
npm test

# Verify environment
npm run verify:env

# Test integration
npm run verify:integration
```

### 4. Commit Changes

```bash
git add .
git commit -m "feat: add new feature description"
```

### 5. Push to Your Fork

```bash
git push origin feature/your-feature-name
```

### 6. Create Pull Request

- Go to GitHub
- Click "New Pull Request"
- Select your branch
- Fill in the PR template
- Submit for review

---

## 💻 Coding Standards

### TypeScript/JavaScript

- Use TypeScript for all new files
- Follow ESLint configuration
- Use functional components with hooks
- Prefer `const` over `let`
- Use meaningful variable names
- Add JSDoc comments for complex functions

**Example:**
```typescript
/**
 * Calculate total price with tax
 * @param price - Base price
 * @param taxRate - Tax rate (0-1)
 * @returns Total price including tax
 */
export function calculateTotal(price: number, taxRate: number): number {
  return price * (1 + taxRate)
}
```

### React Components

- One component per file
- Use named exports
- Props interface above component
- Destructure props
- Use TypeScript interfaces

**Example:**
```typescript
interface ProductCardProps {
  name: string
  price: number
  onAddToCart: (id: string) => void
}

export function ProductCard({ name, price, onAddToCart }: ProductCardProps) {
  return (
    <div>
      <h3>{name}</h3>
      <p>${price}</p>
      <button onClick={() => onAddToCart(name)}>Add to Cart</button>
    </div>
  )
}
```

### File Organization

```
components/
  ├── ui/              # Reusable UI components
  ├── forms/           # Form components
  ├── [feature]/       # Feature-specific components
  └── layouts/         # Layout components

lib/
  ├── utils/           # Utility functions
  ├── hooks/           # Custom hooks
  └── types/           # TypeScript types

app/
  ├── [route]/         # Route pages
  └── api/             # API routes
```

### CSS/Styling

- Use Tailwind CSS utility classes
- Follow mobile-first approach
- Use CSS variables for theming
- Keep styles consistent

---

## 📝 Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation changes
- `style` - Code style changes (formatting)
- `refactor` - Code refactoring
- `test` - Test additions/updates
- `chore` - Maintenance tasks
- `perf` - Performance improvements

### Examples

```bash
feat(auth): add OAuth login support

- Implement Google OAuth
- Add Microsoft OAuth
- Update login UI

Closes #123
```

```bash
fix(inventory): resolve stock calculation bug

Fixed issue where negative stock values were allowed

Fixes #456
```

---

## 🔍 Pull Request Process

### PR Checklist

Before submitting a PR, ensure:

- [ ] Code follows project style guidelines
- [ ] All tests pass
- [ ] Documentation is updated
- [ ] Commit messages follow conventions
- [ ] Branch is up to date with main
- [ ] No merge conflicts
- [ ] PR description is clear and complete

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How was this tested?

## Screenshots (if applicable)
Add screenshots here

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings
- [ ] Tests added/updated
```

### Review Process

1. **Automated Checks** - CI/CD runs automatically
2. **Code Review** - Maintainers review your code
3. **Feedback** - Address review comments
4. **Approval** - Get approval from maintainers
5. **Merge** - PR is merged to main

---

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test -- path/to/test.ts

# Run with coverage
npm run test:coverage
```

### Writing Tests

```typescript
import { render, screen } from '@testing-library/react'
import { ProductCard } from './ProductCard'

describe('ProductCard', () => {
  it('renders product name', () => {
    render(<ProductCard name="Test Product" price={10} onAddToCart={jest.fn()} />)
    expect(screen.getByText('Test Product')).toBeInTheDocument()
  })
})
```

---

## 🐛 Reporting Bugs

### Bug Report Template

```markdown
**Describe the bug**
Clear description of the bug

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What should happen

**Screenshots**
If applicable

**Environment:**
- OS: [e.g. macOS]
- Browser: [e.g. Chrome]
- Version: [e.g. 1.0.0]

**Additional context**
Any other information
```

---

## 💡 Feature Requests

### Feature Request Template

```markdown
**Is your feature request related to a problem?**
Clear description of the problem

**Describe the solution you'd like**
Clear description of desired solution

**Describe alternatives you've considered**
Alternative solutions or features

**Additional context**
Any other information, mockups, etc.
```

---

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Prisma Documentation](https://www.prisma.io/docs)

---

## 🙏 Thank You!

Your contributions make this project better for everyone. We appreciate your time and effort!

---

## 📞 Questions?

- Open an issue for questions
- Join our community discussions
- Contact maintainers

**Happy Coding!** 🚀
