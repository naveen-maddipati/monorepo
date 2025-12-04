# Quick Start Guide - Monorepo Learning Path

Welcome to your comprehensive monorepo learning project! This guide will help you explore the workspace step-by-step.

## 📋 Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js v20.19+ (you have v18.19.1 - some features may show warnings but should work)
- ✅ npm v8+ (you have v10.2.4)
- ✅ Git installed
- ✅ VS Code (recommended) with Nx Console extension

## 🚀 Getting Started (5 minutes)

### Step 1: Install Dependencies

```sh
cd /Users/naveen.maddipati/Documents/Practice/monorepo/ecommerce-platform
npm install --legacy-peer-deps
```

### Step 2: Visualize the Workspace

```sh
# Open the dependency graph in your browser
npx nx graph
```

**What you'll see**: Visual representation of how apps depend on libraries.
- Click on nodes to see details
- Notice how `web-app` and `admin-dashboard` share libraries

### Step 3: Run an Application

```sh
# Start the customer-facing storefront
npx nx serve web-app
```

Open http://localhost:4200 in your browser.

```sh
# In another terminal, start the admin dashboard
npx nx serve admin-dashboard
```

Open http://localhost:4201 (or the port shown).

### Step 4: Explore the Code

Open VS Code:
```sh
code .
```

Navigate to:
1. `apps/web-app/src/app/app.ts` - Main storefront component
2. `apps/admin-dashboard/src/app/app.ts` - Admin dashboard component
3. `libs/ui/src/lib/ui/ui.ts` - Shared UI library
4. `libs/utils/src/lib/utils.ts` - Utility functions

## 📚 Learning Path (30-60 minutes)

### Module 1: Understanding the Structure (10 min)

1. **Read**: [Workspace Concepts](./WORKSPACE-CONCEPTS.md)
   - Learn about monorepos, workspaces, packages
   - Understand apps vs libraries
   - Learn about dependency management

2. **Explore**:
   ```sh
   # Show details about a library
   npx nx show project ui --web
   
   # See all projects
   npx nx show projects
   ```

3. **Try**:
   ```sh
   # Build a library
   npx nx build ui
   
   # Build again (notice the cache!)
   npx nx build ui
   ```

### Module 2: Dependency Graph & Caching (10 min)

1. **Visualize dependencies**:
   ```sh
   npx nx graph
   ```
   
   Observe:
   - `web-app` → `features/products` → `data-access` → `utils`
   - `ui` is shared by both apps

2. **Test caching**:
   ```sh
   # First build (compiles)
   npx nx build data-access
   
   # Second build (from cache)
   npx nx build data-access
   
   # Clear cache
   npx nx reset
   
   # Third build (compiles again)
   npx nx build data-access
   ```

3. **Try affected commands**:
   ```sh
   # Make a change to libs/utils/src/lib/utils.ts
   # Then see what's affected:
   npx nx affected:graph
   ```

### Module 3: Workspace Extensions (15 min)

1. **Read**: [Generators & Executors Guide](./GENERATORS-EXECUTORS.md)
   - Learn about generators vs executors vs plugins
   - Understand when to use each

2. **Use built-in generators**:
   ```sh
   # Generate a new component in the UI library
   npx nx g @nx/angular:component test-button --project=ui --standalone=true
   
   # Generate a new service in data-access
   npx nx g @nx/angular:service test --project=data-access
   ```

3. **Explore custom generator**:
   ```sh
   # View the generator code
   cat tools/workspace-plugin/src/generators/feature-crud/feature-crud.ts
   
   # View the schema
   cat tools/workspace-plugin/src/generators/feature-crud/schema.json
   ```

4. **Explore custom executor**:
   ```sh
   # View the executor code
   cat tools/workspace-plugin/src/executors/deploy/deploy.ts
   ```

### Module 4: Practical Exercises (15-20 min)

#### Exercise 1: Create a Shared Component

```sh
# Generate a button component in the UI library
npx nx g @nx/angular:component shared-button --project=ui --standalone=true

# Import it in web-app
# Edit apps/web-app/src/app/app.ts and add:
# import { SharedButtonComponent } from '@ecommerce-platform/ui';
```

#### Exercise 2: Use the Custom Generator

```sh
# Generate a CRUD feature (this might need implementation in the generator)
npx nx g @ecommerce-platform/workspace-plugin:feature-crud inventory
```

**Note**: The generator is scaffolded but needs implementation. Check the template files in `tools/workspace-plugin/src/generators/feature-crud/files/`.

#### Exercise 3: Build & Test Workflow

```sh
# Run tests for a library
npx nx test utils

# Lint a project
npx nx lint ui

# Build all projects
npx nx run-many --target=build --all

# Run affected tests (after making changes)
npx nx affected:test
```

#### Exercise 4: Understand Build Order

```sh
# Build with verbose output to see task order
npx nx build web-app --verbose

# Notice Nx builds in this order:
# 1. utils (no dependencies)
# 2. data-access (depends on utils)
# 3. ui (no dependencies)
# 4. features/* (depend on data-access)
# 5. web-app (depends on features & ui)
```

## 🎯 Key Commands to Remember

### Development
```sh
npx nx serve <app>           # Run dev server
npx nx build <app>           # Production build
npx nx test <project>        # Run tests
npx nx lint <project>        # Lint code
npx nx e2e <app>-e2e        # Run E2E tests
```

### Workspace Exploration
```sh
npx nx graph                 # Visual dependency graph
npx nx show project <name>   # Project details
npx nx show projects         # List all projects
npx nx list                  # List installed plugins
```

### Advanced
```sh
npx nx affected:graph        # See affected projects
npx nx affected:build        # Build affected
npx nx affected:test         # Test affected
npx nx run-many --target=<target> --all  # Run target for all
npx nx reset                 # Clear cache
```

### Generators
```sh
npx nx g @nx/angular:component <name> --project=<project>
npx nx g @nx/angular:service <name> --project=<project>
npx nx g @nx/angular:library <name>
```

## 📖 Dive Deeper

### Advanced Topics to Explore

1. **Module Federation** (Micro-frontends)
   - Split `web-app` into independently deployable modules

2. **Nx Cloud** (Distributed Caching)
   ```sh
   npx nx connect
   ```

3. **Custom Lint Rules**
   - Enforce architectural boundaries with tags

4. **Publishable Libraries**
   - Convert `ui` library to publishable npm package

5. **CI/CD Integration**
   ```sh
   npx nx g ci-workflow
   ```

## 🛠️ Troubleshooting

### Common Issues

**Issue**: `npm ERR! ERESOLVE unable to resolve dependency tree`
```sh
# Solution: Use legacy peer deps
npm install --legacy-peer-deps
```

**Issue**: Port already in use
```sh
# Solution: Specify a different port
npx nx serve web-app --port=4300
```

**Issue**: Cache causing issues
```sh
# Solution: Clear cache
npx nx reset
```

**Issue**: Node version warnings
```sh
# Info: Angular 20 requires Node 20.19+
# You have 18.19.1 - consider upgrading
# Install nvm and run: nvm install 20 && nvm use 20
```

## 📚 Documentation Reference

- **[README.md](../README.md)** - Overview and architecture
- **[Workspace Concepts](./WORKSPACE-CONCEPTS.md)** - Deep dive into monorepo concepts
- **[Generators & Executors](./GENERATORS-EXECUTORS.md)** - Guide to workspace extensions
- **Nx Docs** - https://nx.dev
- **Angular Material** - https://material.angular.io

## 🎉 Next Steps

After completing the learning path:

1. **Customize the generator**: Edit `tools/workspace-plugin/src/generators/feature-crud/`
2. **Implement the executor**: Add actual deployment logic to `tools/workspace-plugin/src/executors/deploy/`
3. **Add real features**: Build product listing, cart, checkout in the apps
4. **Integrate Angular Material**: Add Material components to the UI library
5. **Set up real API**: Connect to a backend API for data-access services

## 🤝 Learning Outcomes

After completing this project, you will understand:

✅ What a monorepo is and when to use one  
✅ How Nx organizes projects and manages dependencies  
✅ The difference between apps and libraries  
✅ How dependency graphs work  
✅ How computation caching speeds up builds  
✅ How to use generators to scaffold code  
✅ How to create custom generators and executors  
✅ The role of plugins in extending Nx  
✅ Best practices for monorepo architecture  
✅ How to leverage affected commands for efficiency  

---

**Happy Learning! 🚀**

Questions? Explore the documentation or run commands with `--help` to learn more!
