# Workspace Extensions: Generators & Executors Guide

## Table of Contents
1. [What Are Workspace Extensions?](#what-are-workspace-extensions)
2. [Generators (Code Scaffolding)](#generators)
3. [Executors (Task Runners)](#executors)
4. [Plugins (Bundled Extensions)](#plugins)
5. [Creating Custom Extensions](#creating-custom-extensions)
6. [Practical Examples](#practical-examples)

## What Are Workspace Extensions?

**Workspace Extensions** are tools that customize and extend your Nx workspace. They come in three types:

### Extension Types

| Type | Purpose | Example |
|------|---------|---------|
| **Generator** | Scaffold new code following patterns | `nx g component button` |
| **Executor** | Run tasks on your code | `nx build`, `nx test`, `nx deploy` |
| **Plugin** | Package of generators + executors | `@nx/angular`, `@nx/jest` |

### Extension Architecture

```
@nx/angular (Plugin)
  ├── Generators/
  │   ├── application      → Creates Angular app
  │   ├── library          → Creates Angular library
  │   ├── component        → Creates component
  │   └── service          → Creates service
  │
  └── Executors/
      ├── build            → Builds Angular app
      ├── serve            → Dev server
      ├── test             → Runs tests
      └── lint             → Lints code
```

## Generators

### What is a Generator?

A **generator** is a code scaffolding tool that creates files following your team's conventions.

**Think of it as**: A smart template that asks questions and generates consistent code.

### Using Built-in Generators

```sh
# Generate an Angular component
npx nx g @nx/angular:component button --project=ui

# Generate an Angular library
npx nx g @nx/angular:library my-lib --directory=libs/my-lib

# Generate a service
npx nx g @nx/angular:service user --project=data-access
```

**What happens**:
1. Generator asks questions (or uses flags)
2. Generates files from templates
3. Updates configuration files
4. Formats code with Prettier

### Generator Anatomy

Located in: `tools/workspace-plugin/src/generators/feature-crud/`

```
feature-crud/
├── feature-crud.ts          # Generator logic
├── schema.json              # CLI options schema
├── schema.d.ts              # TypeScript types
├── feature-crud.spec.ts     # Tests
└── files/                   # Template files
    └── src/
        ├── list.component.ts.template
        ├── detail.component.ts.template
        └── form.component.ts.template
```

### Generator Schema

**`schema.json`** defines CLI options:
```json
{
  "$schema": "http://json-schema.org/schema",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Feature name (e.g., 'products')"
    },
    "project": {
      "type": "string",
      "description": "Which app to add feature to"
    }
  },
  "required": ["name"]
}
```

**`schema.d.ts`** provides TypeScript types:
```typescript
export interface FeatureCrudGeneratorSchema {
  name: string;
  project?: string;
}
```

### Generator Implementation

**`feature-crud.ts`**:
```typescript
import { Tree, formatFiles, installPackagesTask } from '@nx/devkit';
import { FeatureCrudGeneratorSchema } from './schema';

export async function featureCrudGenerator(
  tree: Tree,
  options: FeatureCrudGeneratorSchema
) {
  // 1. Validate options
  const project = options.project || 'web-app';
  const featureName = options.name;

  // 2. Generate files from templates
  generateFiles(
    tree,
    path.join(__dirname, 'files'),
    `apps/${project}/src/app/features/${featureName}`,
    {
      ...options,
      tmpl: '',
      className: capitalize(featureName),
    }
  );

  // 3. Update routes
  updateRoutes(tree, project, featureName);

  // 4. Format files
  await formatFiles(tree);

  return () => {
    installPackagesTask(tree);
  };
}

export default featureCrudGenerator;
```

### Template Files

**`files/list.component.ts.template`**:
```typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-<%= name %>-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2><%= className %> List</h2>
    <table>
      <!-- Add Material Table here -->
    </table>
  `
})
export class <%= className %>ListComponent {
  // TODO: Add list logic
}
```

**Template variables**: `<%= name %>`, `<%= className %>`  
**Replaced with**: Actual values from options

### Running Your Custom Generator

```sh
# Generate a products CRUD feature
npx nx g @ecommerce-platform/workspace-plugin:feature-crud products

# With options
npx nx g @ecommerce-platform/workspace-plugin:feature-crud orders \
  --project=admin-dashboard \
  --includeTests=true
```

**Generated files**:
```
apps/admin-dashboard/src/app/features/orders/
├── orders-list.component.ts
├── orders-detail.component.ts
├── orders-form.component.ts
├── orders.service.ts
├── orders.model.ts
└── orders.routes.ts
```

## Executors

### What is an Executor?

An **executor** is a task runner that performs operations on your code (build, test, deploy, etc.).

**Think of it as**: A script with defined inputs/outputs and Nx caching support.

### Using Built-in Executors

```sh
# Build executor
npx nx build web-app

# Test executor
npx nx test ui

# Lint executor
npx nx lint admin-dashboard

# Custom deploy executor
npx nx run web-app:deploy --environment=production
```

### Executor Anatomy

Located in: `tools/workspace-plugin/src/executors/deploy/`

```
deploy/
├── deploy.ts              # Executor logic
├── schema.json            # Options schema
├── schema.d.ts            # TypeScript types
└── deploy.spec.ts         # Tests
```

### Executor Schema

**`schema.json`**:
```json
{
  "$schema": "http://json-schema.org/schema",
  "type": "object",
  "properties": {
    "environment": {
      "type": "string",
      "enum": ["development", "staging", "production"],
      "description": "Target environment"
    },
    "buildTarget": {
      "type": "string",
      "description": "Build target to run before deploy"
    }
  },
  "required": ["environment"]
}
```

**`schema.d.ts`**:
```typescript
export interface DeployExecutorSchema {
  environment: 'development' | 'staging' | 'production';
  buildTarget?: string;
}
```

### Executor Implementation

**`deploy.ts`**:
```typescript
import { ExecutorContext } from '@nx/devkit';
import { DeployExecutorSchema } from './schema';

export default async function deployExecutor(
  options: DeployExecutorSchema,
  context: ExecutorContext
): Promise<{ success: boolean }> {
  console.log(`Deploying to ${options.environment}...`);

  try {
    // 1. Build the application first
    if (options.buildTarget) {
      await runBuild(options.buildTarget, context);
    }

    // 2. Upload files to S3/CDN
    const distPath = `dist/apps/${context.projectName}`;
    await uploadToS3(distPath, options.environment);

    // 3. Invalidate CDN cache
    await invalidateCDN(options.environment);

    // 4. Send notification
    console.log(`✅ Deployed successfully to ${options.environment}`);

    return { success: true };
  } catch (error) {
    console.error('❌ Deployment failed:', error);
    return { success: false };
  }
}
```

### Registering the Executor

**`tools/workspace-plugin/executors.json`**:
```json
{
  "executors": {
    "deploy": {
      "implementation": "./src/executors/deploy/deploy",
      "schema": "./src/executors/deploy/schema.json",
      "description": "Deploy application to specified environment"
    }
  }
}
```

### Using the Executor in project.json

**`apps/web-app/project.json`**:
```json
{
  "targets": {
    "deploy": {
      "executor": "@ecommerce-platform/workspace-plugin:deploy",
      "options": {
        "buildTarget": "web-app:build:production"
      },
      "configurations": {
        "staging": {
          "environment": "staging"
        },
        "production": {
          "environment": "production"
        }
      }
    }
  }
}
```

**Run it**:
```sh
# Deploy to staging
npx nx run web-app:deploy:staging

# Deploy to production
npx nx run web-app:deploy:production
```

## Plugins

### What is a Plugin?

A **plugin** is a package that bundles generators and executors together.

**Structure**:
```
@nx/angular/
├── package.json
├── generators.json       # List of generators
├── executors.json        # List of executors
├── src/generators/
│   ├── application/
│   ├── library/
│   └── component/
└── src/executors/
    ├── build/
    ├── serve/
    └── test/
```

### Plugin Types

#### 1. Official Plugins (from Nx team)
- `@nx/angular` - Angular apps and libraries
- `@nx/react` - React apps and libraries
- `@nx/jest` - Jest testing
- `@nx/playwright` - E2E testing
- `@nx/eslint` - Linting

#### 2. Community Plugins
- `@nrwl/storybook` - Storybook integration
- Third-party plugins from npm

#### 3. Local Plugins (your workspace)
- `@ecommerce-platform/workspace-plugin` - Custom generators/executors

### Listing Available Plugins

```sh
# List installed plugins
npx nx list

# Show plugin capabilities
npx nx list @nx/angular

# Browse plugin registry
npx nx list --all
```

### Installing a Plugin

```sh
# Install React plugin
npm install @nx/react --save-dev

# Install Storybook plugin
npm install @nx/storybook --save-dev
```

### Your Local Plugin

**`tools/workspace-plugin/package.json`**:
```json
{
  "name": "@ecommerce-platform/workspace-plugin",
  "version": "0.0.1",
  "generators": "./generators.json",
  "executors": "./executors.json"
}
```

**`generators.json`**:
```json
{
  "generators": {
    "feature-crud": {
      "factory": "./src/generators/feature-crud/feature-crud",
      "schema": "./src/generators/feature-crud/schema.json",
      "description": "Generate a CRUD feature"
    }
  }
}
```

**`executors.json`**:
```json
{
  "executors": {
    "deploy": {
      "implementation": "./src/executors/deploy/deploy",
      "schema": "./src/executors/deploy/schema.json",
      "description": "Deploy to environment"
    }
  }
}
```

## Creating Custom Extensions

### Step 1: Create a Plugin

```sh
# Install plugin package
npm install @nx/plugin --save-dev

# Generate plugin
npx nx g @nx/plugin:plugin workspace-plugin \
  --directory=tools/workspace-plugin
```

### Step 2: Add a Generator

```sh
npx nx g @nx/plugin:generator \
  tools/workspace-plugin/src/generators/my-generator \
  --name=my-generator
```

### Step 3: Add an Executor

```sh
npx nx g @nx/plugin:executor \
  tools/workspace-plugin/src/executors/my-executor \
  --name=my-executor
```

### Step 4: Test Your Extension

**Generator test**:
```typescript
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { featureCrudGenerator } from './feature-crud';

describe('feature-crud generator', () => {
  it('should generate files', async () => {
    const tree = createTreeWithEmptyWorkspace();
    await featureCrudGenerator(tree, { name: 'test' });
    
    expect(tree.exists('apps/web-app/src/app/features/test')).toBeTruthy();
  });
});
```

**Executor test**:
```typescript
import deployExecutor from './deploy';

describe('Deploy Executor', () => {
  it('should deploy successfully', async () => {
    const result = await deployExecutor(
      { environment: 'staging' },
      {} as any
    );
    
    expect(result.success).toBe(true);
  });
});
```

## Practical Examples

### Example 1: Component Generator

**Use case**: Generate components with Material UI imports

```sh
npx nx g @ecommerce-platform/workspace-plugin:material-component \
  product-card \
  --project=ui
```

**Generated**:
```typescript
import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [MatCardModule, MatButtonModule],
  template: `
    <mat-card>
      <mat-card-content>
        <!-- Your content -->
      </mat-card-content>
      <mat-card-actions>
        <button mat-button>Action</button>
      </mat-card-actions>
    </mat-card>
  `
})
export class ProductCardComponent {}
```

### Example 2: API Service Generator

**Use case**: Generate services with HttpClient and error handling

```sh
npx nx g @ecommerce-platform/workspace-plugin:api-service \
  product \
  --project=data-access
```

**Generated**:
```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { Product } from './product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private apiUrl = '/api/products';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl).pipe(
      catchError(this.handleError)
    );
  }

  getById(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  create(product: Product): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product);
  }

  // ... other methods
}
```

### Example 3: Test Data Generator

**Use case**: Generate mock data for tests

```sh
npx nx g @ecommerce-platform/workspace-plugin:mock-data \
  products \
  --count=10
```

**Generated**: `libs/data-access/src/testing/products.mock.ts`

### Example 4: Docker Build Executor

**Use case**: Build and push Docker images

```sh
npx nx run web-app:docker --tag=v1.0.0
```

**Executor logic**:
```typescript
export async function dockerExecutor(options, context) {
  const projectName = context.projectName;
  const tag = options.tag || 'latest';
  
  // Build Docker image
  await exec(`docker build -t ${projectName}:${tag} .`);
  
  // Push to registry
  if (options.push) {
    await exec(`docker push ${projectName}:${tag}`);
  }
  
  return { success: true };
}
```

## Best Practices

### Generator Best Practices

1. **Use schemas for validation**
   ```json
   { "required": ["name", "project"] }
   ```

2. **Provide good defaults**
   ```json
   { "default": "web-app" }
   ```

3. **Format generated code**
   ```typescript
   await formatFiles(tree);
   ```

4. **Update related files** (routes, modules, exports)

5. **Add tests for generated code**

### Executor Best Practices

1. **Return success/failure**
   ```typescript
   return { success: true };
   ```

2. **Support Nx caching** (make tasks cacheable)

3. **Use proper logging**
   ```typescript
   console.log('Building...');
   console.error('Failed!');
   ```

4. **Handle errors gracefully**
   ```typescript
   try { ... } catch (e) { return { success: false }; }
   ```

5. **Support configurations**
   ```json
   { "configurations": { "production": {...} } }
   ```

## Summary

| Concept | Purpose | Example |
|---------|---------|---------|
| **Generator** | Create code from templates | `nx g component button` |
| **Executor** | Run tasks on code | `nx build app` |
| **Plugin** | Bundle of generators + executors | `@nx/angular` |
| **Schema** | Define options for extensions | `schema.json` |
| **Template** | Code template with variables | `component.ts.template` |

**Key Workflows**:
1. Use built-in generators for standard tasks
2. Create custom generators for team patterns
3. Create custom executors for deployment/CI tasks
4. Bundle related extensions into a plugin

---

**Next**: Experiment with the generators in `tools/workspace-plugin/`!
