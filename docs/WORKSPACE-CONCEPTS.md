# Monorepo & Workspace Concepts - Deep Dive

## Table of Contents
1. [What is a Monorepo?](#what-is-a-monorepo)
2. [Monorepo vs Polyrepo](#monorepo-vs-polyrepo)
3. [Workspace Organization](#workspace-organization)
4. [Package Management](#package-management)
5. [Dependency Management](#dependency-management)
6. [Build Strategies](#build-strategies)

## What is a Monorepo?

A **monorepo** (monolithic repository) is a software development strategy where code for many projects is stored in a single repository.

### Key Characteristics:
- **Single source of truth**: All code in one repo
- **Atomic changes**: Update multiple projects in one commit
- **Shared tooling**: One configuration for all projects
- **Simplified dependencies**: Internal packages reference each other directly

### This Workspace Example:
```
ecommerce-platform/  (1 Git repo)
  ├── apps/web-app/          (Project 1)
  ├── apps/admin-dashboard/  (Project 2)
  ├── libs/ui/               (Project 3)
  ├── libs/data-access/      (Project 4)
  └── libs/utils/            (Project 5)
```

All 5 projects share: dependencies, config, tooling, version history.

## Monorepo vs Polyrepo

| Aspect | Monorepo | Polyrepo |
|--------|----------|----------|
| **Code location** | One repository | Many repositories |
| **Dependencies** | Direct references | npm packages |
| **Versioning** | Atomic across projects | Independent versioning |
| **CI/CD** | Single pipeline | Multiple pipelines |
| **Code sharing** | Easy | Complex (publishing needed) |
| **Tooling** | Shared | Duplicated |
| **Scale** | Requires tools (Nx, Turborepo) | Simpler initially |

### When to Use Monorepo:
✅ Multiple related projects  
✅ Frequent code sharing  
✅ Team collaboration  
✅ Atomic refactoring  
✅ Consistent tooling  

### When to Use Polyrepo:
✅ Completely independent projects  
✅ Different tech stacks  
✅ Separate teams/ownership  
✅ Different release cycles  

## Workspace Organization

### 1. **Apps vs Libraries**

**Apps** (in `apps/`):
- Deployable applications
- Entry points (have `main.ts`)
- Not imported by other code
- Examples: `web-app`, `admin-dashboard`

**Libraries** (in `libs/`):
- Reusable code
- No entry point
- Imported by apps or other libs
- Examples: `ui`, `data-access`, `utils`

### 2. **Library Types**

#### Feature Libraries (`libs/features/`)
- Business logic for specific features
- Not buildable (compiled with apps)
- Example: `libs/features/products/`
```typescript
// Used only by apps
import { ProductListComponent } from '@ecommerce-platform/features/products';
```

#### UI Libraries (`libs/ui/`)
- Presentational components
- Buildable (independent compilation)
- Example: `libs/ui/`
```typescript
import { Button, Modal } from '@ecommerce-platform/ui';
```

#### Data-Access Libraries (`libs/data-access/`)
- API clients, state management
- Services and models
- Buildable
```typescript
import { ProductService, AuthService } from '@ecommerce-platform/data-access';
```

#### Utility Libraries (`libs/utils/`)
- Pure functions, helpers
- No dependencies
- Highly reusable
```typescript
import { formatCurrency, validateEmail } from '@ecommerce-platform/utils';
```

### 3. **Folder Naming Conventions**

```
libs/
├── features/           # Feature modules (scope: features)
│   ├── products/       # Product catalog feature
│   ├── cart/           # Shopping cart feature
│   └── auth/           # Authentication feature
├── ui/                 # UI components (scope: shared)
├── data-access/        # Services & API (scope: shared)
└── utils/              # Utilities (scope: shared)
```

**Scopes** help organize libraries:
- `scope:shared` - Used by multiple apps
- `scope:features` - Feature-specific code
- `scope:admin` - Admin-only code
- `scope:web` - Web-app-only code

## Package Management

### npm Workspaces

Located in root `package.json`:
```json
{
  "workspaces": ["apps/*", "libs/*"]
}
```

**What it does**:
- Hoists common dependencies to root `node_modules/`
- Creates symlinks for local packages
- Single `npm install` for entire workspace

### Package Structure

**Root Package** (`package.json`):
```json
{
  "name": "@ecommerce-platform/source",
  "private": true,
  "workspaces": ["apps/*", "libs/*"],
  "devDependencies": {
    "@angular/core": "~20.3.0",  // Shared by all
    "nx": "22.1.3"
  }
}
```

**Library Package** (`libs/ui/package.json`):
```json
{
  "name": "@ecommerce-platform/ui",
  "version": "0.0.1",
  "peerDependencies": {
    "@angular/core": "~20.3.0"  // Uses root version
  }
}
```

### Dependency Hoisting

Without workspace:
```
node_modules/
web-app/node_modules/@angular/core
admin-dashboard/node_modules/@angular/core  (duplicate!)
```

With workspace:
```
node_modules/@angular/core  (single copy)
web-app/node_modules/ → symlink to root
```

**Benefits**: Saves disk space, faster installs, consistent versions

## Dependency Management

### 1. **Path Mappings** (TypeScript)

Defined in `tsconfig.base.json`:
```json
{
  "compilerOptions": {
    "paths": {
      "@ecommerce-platform/ui": ["libs/ui/src/index.ts"],
      "@ecommerce-platform/data-access": ["libs/data-access/src/index.ts"],
      "@ecommerce-platform/utils": ["libs/utils/src/index.ts"]
    }
  }
}
```

**Usage**:
```typescript
// ❌ Bad: Relative paths
import { Button } from '../../../libs/ui/src/lib/button';

// ✅ Good: Clean imports
import { Button } from '@ecommerce-platform/ui';
```

### 2. **Project Dependencies**

Nx tracks dependencies:
```json
// apps/web-app/project.json
{
  "implicitDependencies": ["ui", "data-access", "utils"]
}
```

**Automatic detection**: Nx analyzes imports to build dependency graph.

### 3. **Circular Dependencies**

❌ **Problem**:
```
ui → data-access → ui  (circular!)
```

✅ **Solution**: Extract shared code to utils:
```
ui ↘
     utils
data-access ↗
```

Nx detects circular dependencies:
```sh
npx nx graph
```

## Build Strategies

### 1. **Buildable vs Non-Buildable**

**Buildable Library** (`libs/ui/`):
```json
{
  "targets": {
    "build": {
      "executor": "@nx/angular:ng-packagr-lite"
    }
  }
}
```
- Has its own build target
- Can be built independently
- Cached by Nx
- Used when: shared across many apps, publishable

**Non-Buildable Library** (`libs/features/products/`):
- No build target
- Compiled with consuming app
- Used when: app-specific, rapid iteration

### 2. **Incremental Builds**

Nx builds only what changed:

**Scenario**: You edit `libs/utils/formatCurrency.ts`

```sh
npx nx affected:build
```

**Nx builds**:
1. ✓ `libs/utils` (changed)
2. ✓ `libs/data-access` (depends on utils)
3. ✓ `apps/web-app` (depends on data-access)
4. ✗ `libs/ui` (skipped - doesn't use utils)
5. ✗ `apps/admin-dashboard` (if it doesn't use affected libs)

### 3. **Task Pipelines**

Defined in `nx.json`:
```json
{
  "targetDefaults": {
    "build": {
      "dependsOn": ["^build"]  // Build dependencies first
    }
  }
}
```

**Build order**:
```
1. utils, ui (no dependencies)
2. data-access (depends on utils)
3. features/* (depend on data-access)
4. web-app, admin-dashboard (depend on features)
```

Nx runs steps 1-4 automatically!

### 4. **Computation Caching**

**First build**:
```sh
npx nx build ui
> Building... (10s)
```

**Second build** (no changes):
```sh
npx nx build ui
> [existing outputs match the cache, left as is]  (0.1s)
```

**Cache inputs**: Source files, dependencies, build config  
**Cache outputs**: `dist/libs/ui/`

**Clear cache**:
```sh
npx nx reset
```

## Nx vs npm Workspaces vs Lerna

| Feature | npm Workspaces | Nx | Lerna |
|---------|---------------|-----|-------|
| Dependency hoisting | ✅ | ✅ | ✅ |
| Task running | ❌ | ✅ | ✅ |
| Caching | ❌ | ✅ | ❌ |
| Affected detection | ❌ | ✅ | ❌ |
| Code generation | ❌ | ✅ | ❌ |
| Publishing | ❌ | ✅ | ✅ |
| Best for | Small projects | Large monorepos | Publishing packages |

**This workspace uses**: npm workspaces (package mgmt) + Nx (tooling)

## Best Practices

### 1. **Library Boundaries**

Enforce dependency rules:
```typescript
// ❌ Bad: UI importing from data-access
import { UserService } from '@ecommerce-platform/data-access';  // in ui lib

// ✅ Good: UI receives data via inputs
@Input() user: User;  // passed from smart component
```

### 2. **Barrel Exports**

Expose only public API:
```typescript
// libs/ui/src/index.ts
export * from './lib/button/button.component';
export * from './lib/modal/modal.component';
// Don't export internal helpers
```

### 3. **Consistent Versioning**

Keep Angular version consistent:
```json
{
  "dependencies": {
    "@angular/core": "~20.3.0",  // Same everywhere
    "@angular/material": "~20.3.0"
  }
}
```

### 4. **Single Responsibility**

One library = one purpose:
- ✅ `libs/ui` - UI components
- ✅ `libs/data-access` - API clients
- ❌ `libs/shared` - Everything (too broad!)

## Summary

**Monorepo** = Multiple projects in one repo  
**Workspace** = Organized monorepo with tooling (Nx)  
**Package** = npm package (can be published)  
**Project** = Nx concept (app or library)  
**Library** = Reusable code imported by apps  

**Key Tools**:
- npm workspaces → Dependency management
- Nx → Task running, caching, code generation
- TypeScript → Path mappings

**Core Workflow**:
1. Create libraries for shared code
2. Import via clean paths (`@ecommerce-platform/*`)
3. Let Nx build in correct order
4. Benefit from caching on unchanged code

---

**Next**: Read [Generators & Executors Guide](./GENERATORS-EXECUTORS.md) to learn about workspace extensions!
