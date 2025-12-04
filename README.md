# E-Commerce Platform - Monorepo Learning Project

<a alt="Nx logo" href="https://nx.dev" target="_blank" rel="noreferrer"><img src="https://raw.githubusercontent.com/nrwl/nx/master/images/nx-logo.png" width="45"></a>

## 📚 Learning Objectives

This is a comprehensive **monorepo learning project** built with **Nx**, **Angular 20**, **Angular Material**, and **npm workspaces**. It demonstrates real-world monorepo concepts including workspace organization, package management, shared libraries, custom workspace extensions (generators & executors), and advanced Nx features.

### What You'll Learn:
- ✅ **Monorepo Workspace Concepts** - Apps vs Libraries, dependency management, code sharing
- ✅ **Nx Architecture** - Project graph, task pipelines, computation caching, affected commands
- ✅ **Workspace Extensions** - Custom generators (code scaffolding) and executors (task runners)
- ✅ **Package Management** - npm workspaces, buildable vs publishable libraries, dependency hoisting
- ✅ **Angular Best Practices** - Standalone components, Angular Material, feature modules
- ✅ **Monorepo Tooling** - ESLint, Jest, Playwright, build optimization

## 🏗️ Project Structure

This workspace implements a **multi-tenant e-commerce platform** with customer-facing storefront and admin dashboard.

## 🏗️ Project Structure

This workspace implements a **multi-tenant e-commerce platform** with customer-facing storefront and admin dashboard.

```
ecommerce-platform/
├── apps/                           # Applications (deployable artifacts)
│   ├── web-app/                    # Customer-facing storefront (Angular + Material)
│   ├── admin-dashboard/            # Admin panel for managing products/orders
│   ├── web-app-e2e/               # E2E tests for storefront
│   └── admin-dashboard-e2e/       # E2E tests for admin
│
├── libs/                           # Shared libraries (reusable code)
│   ├── ui/                        # Shared UI component library (buildable)
│   │   └── src/lib/               # Material-based components (buttons, forms, tables)
│   │
│   ├── data-access/               # API clients & services (buildable)
│   │   └── src/lib/               # HTTP clients, auth services, state management
│   │
│   ├── utils/                     # Utility functions (buildable)
│   │   └── src/lib/               # Date, currency, validation helpers
│   │
│   └── features/                  # Feature modules (not buildable - for apps)
│       ├── products/              # Product catalog feature
│       ├── cart/                  # Shopping cart feature
│       └── auth/                  # Authentication feature
│
├── tools/                         # Workspace extensions & tooling
│   └── workspace-plugin/          # Local Nx plugin
│       ├── src/generators/        # Custom code generators
│       │   └── feature-crud/      # CRUD scaffold generator
│       └── src/executors/         # Custom task executors
│           └── deploy/            # Deployment executor
│
├── nx.json                        # Nx workspace configuration
├── package.json                   # Root dependencies (npm workspace)
└── tsconfig.base.json            # TypeScript path mappings
```

### 📦 Understanding Libraries

| Library | Type | Buildable? | Purpose | Used By |
|---------|------|-----------|---------|---------|
| `libs/ui` | Component Library | ✅ Yes | Reusable Material UI components | Both apps |
| `libs/data-access` | Service Library | ✅ Yes | API clients, state management | Features |
| `libs/utils` | Utility Library | ✅ Yes | Pure functions, helpers | All projects |
| `libs/features/*` | Feature Modules | ❌ No | Business logic modules | Apps only |

**Buildable** = Can be built independently and cached by Nx  
**Non-buildable** = Compiled together with consuming applications

## 🔧 Common Commands

### Run Applications

## 🔧 Common Commands

### Run Applications

```sh
# Serve customer storefront
npx nx serve web-app

# Serve admin dashboard
npx nx serve admin-dashboard
```

### Build Projects

```sh
# Build storefront for production
npx nx build web-app

# Build admin dashboard
npx nx build admin-dashboard

# Build shared UI library
npx nx build ui
```

### Test & Lint

```sh
# Test a specific project
npx nx test ui
npx nx test web-app

# Lint a project
npx nx lint admin-dashboard

# Run E2E tests
npx nx e2e web-app-e2e
```

### Advanced Nx Commands

```sh
# Show project dependency graph (MUST SEE!)
npx nx graph

# Run build only for affected projects (after git changes)
npx nx affected:build

# Test only affected projects
npx nx affected:test

# Show details about a project
npx nx show project ui

# List all available plugins
npx nx list

# Clear Nx cache
npx nx reset
```

## 🎯 Workspace Concepts Explained

### 1. **Workspaces vs Packages vs Projects**

- **Workspace**: The entire monorepo (this folder)
- **Package**: npm package defined in `package.json` (can be published)
- **Project**: Nx concept - an app or library with a `project.json`

In this repo:
- `package.json` defines the **root workspace** (uses npm workspaces)
- Each app/lib is a **project** (Nx tracks them)
- Buildable libs have their own `package.json` (potential **packages**)

### 2. **Dependency Graph & Task Pipelines**

Nx builds a dependency graph of your projects:

```
web-app → features/products → data-access → utils
       → features/cart     ↗  
       → features/auth    ↗    
       → ui → (Angular Material)
```

When you build `web-app`, Nx automatically:
1. Builds `utils` first
2. Then builds `data-access` and `ui` in parallel
3. Finally builds `web-app`

**See it visually**: Run `npx nx graph`

### 3. **Computation Caching**

Nx caches task outputs. If you run `nx build ui` twice without changes:
- First run: Builds and caches
- Second run: Retrieves from cache (instant!)

Cache locations:
- Local: `.nx/cache`
- Remote: Nx Cloud (optional)

### 4. **Affected Commands**

Only build/test what changed:

```sh
# After editing libs/ui/src/lib/button.component.ts
npx nx affected:test
# ✓ Tests: ui, web-app, admin-dashboard (all affected)
# ✗ Skips: utils, data-access (not affected)
```

## 🔌 Workspace Extensions (Generators & Executors)

### What Are Workspace Extensions?

**Extensions** customize your Nx workspace. Located in `tools/workspace-plugin/`:

| Extension Type | Purpose | Example |
|---------------|---------|---------|
| **Generator** | Scaffold new code (like templates) | Create CRUD pages |
| **Executor** | Run custom tasks | Deploy to AWS |
| **Plugin** | Bundle generators + executors | `@nx/angular` |

### Custom Generator: `feature-crud`

Scaffolds a complete CRUD feature with list/detail/form components.

**Location**: `tools/workspace-plugin/src/generators/feature-crud/`

**Usage**:
```sh
npx nx g @ecommerce-platform/workspace-plugin:feature-crud orders --project=admin-dashboard
```

**What it generates**:
- `orders-list.component.ts` - Display orders in Material table
- `orders-detail.component.ts` - View order details
- `orders-form.component.ts` - Create/Edit order form
- Routes, services, models, tests

**Customize it**: Edit `tools/workspace-plugin/src/generators/feature-crud/feature-crud.ts`

### Custom Executor: `deploy`

Deploys applications to different environments.

**Location**: `tools/workspace-plugin/src/executors/deploy/`

**Usage**:
```sh
npx nx run web-app:deploy --environment=staging
npx nx run admin-dashboard:deploy --environment=production
```

**What it does**:
- Builds the application
- Uploads to specified environment
- Invalidates CDN cache
- Sends deployment notification

**Customize it**: Edit `tools/workspace-plugin/src/executors/deploy/deploy.ts`

### Official vs Community vs Local Plugins

- **Official**: `@nx/angular`, `@nx/jest`, `@nx/playwright` (from Nx team)
- **Community**: Published by third parties on npm
- **Local**: Your custom plugin (`@ecommerce-platform/workspace-plugin`)

## 📖 Key Learning Resources

### Understanding the Workspace

1. **View the project graph**:
   ```sh
   npx nx graph
   ```
   See how apps depend on libraries visually!

2. **Inspect a project**:
   ```sh
   npx nx show project ui --web
   ```
   View configuration, targets, dependencies

3. **See task dependencies**:
   ```sh
   npx nx run-many --target=build --all --graph
   ```

### Adding New Code

**Generate a new library**:
```sh
npx nx g @nx/angular:library my-feature --directory=libs/features/my-feature
```

**Generate a component in existing library**:
```sh
npx nx g @nx/angular:component button --project=ui --standalone=true
```

**Use your custom generator**:
```sh
npx nx g @ecommerce-platform/workspace-plugin:feature-crud products
```

### Import Path Mappings

Libraries are imported using aliases defined in `tsconfig.base.json`:

```typescript
// Instead of relative paths:
import { Button } from '../../../libs/ui/src/lib/button';

// Use clean imports:
import { Button } from '@ecommerce-platform/ui';
import { ProductService } from '@ecommerce-platform/data-access';
import { formatCurrency } from '@ecommerce-platform/utils';
```

## 🚀 Next Steps for Learning

1. **Explore the Dependency Graph**
   ```sh
   npx nx graph
   ```
   Click on projects to see their dependencies

2. **Try Affected Commands**
   ```sh
   # Make a change to libs/ui
   # Then see what's affected:
   npx nx affected:graph
   ```

3. **Experiment with Custom Generator**
   ```sh
   npx nx g @ecommerce-platform/workspace-plugin:feature-crud inventory
   ```
   Study the generated code in `tools/workspace-plugin/src/generators/`

4. **Add Enforcement Rules**
   Edit `nx.json` to add tags and enforce boundaries:
   ```json
   {
     "projects": {
       "ui": { "tags": ["type:ui", "scope:shared"] },
       "data-access": { "tags": ["type:data-access", "scope:shared"] }
     }
   }
   ```

5. **Build Everything**
   ```sh
   npx nx run-many --target=build --all
   ```
   Watch Nx's task orchestration and caching in action!

## 📚 Additional Documentation

### Learning Guides
- **[Quick Start Guide](./docs/QUICK-START.md)** - Step-by-step learning path (start here!)
- **[Workspace Concepts](./docs/WORKSPACE-CONCEPTS.md)** - Deep dive into monorepo architecture
- **[Generators & Executors](./docs/GENERATORS-EXECUTORS.md)** - Complete guide to workspace extensions

### External Resources
- [Nx Documentation](https://nx.dev)
- [Angular Material](https://material.angular.io/)
- [npm Workspaces](https://docs.npmjs.com/cli/v7/using-npm/workspaces)

## 🤝 Workspace Architecture Patterns

### Dependency Direction Rules

```
apps/ → libs/features/ → libs/data-access → libs/utils
     ↘ libs/ui          ↗
```

**Rules**:
- ✅ Apps can import from any lib
- ✅ Features can import from data-access, utils, ui
- ✅ Data-access can import from utils
- ❌ Utils cannot import from anything (pure functions)
- ❌ UI should not import from data-access (keep it presentational)

### When to Create a New Library

Create a library when:
- Code is shared by 2+ apps
- You want independent builds/tests/caching
- Enforcing architectural boundaries
- Publishing to npm

Stay in an app when:
- Code is app-specific
- Rapid prototyping
- One-off features

---

**Happy Learning! 🎉**

Explore the code, run the commands, and experiment with the generators to understand monorepo concepts hands-on.
