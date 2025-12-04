# CRUD Feature Generator

This generator creates a complete CRUD (Create, Read, Update, Delete) feature with Angular Material components.

## Generated Files

When you run this generator, it creates:

- **List Component** (`<name>-list.component.ts`) - Table view with Material Table
- **Detail Component** (`<name>-detail.component.ts`) - View single item details
- **Form Component** (`<name>-form.component.ts`) - Create/Edit form with validation
- **Service** (`<name>.service.ts`) - API service with mock data (replace with HTTP calls)
- **Model** (`<name>.model.ts`) - TypeScript interfaces
- **Routes** (`<name>.routes.ts`) - Route configuration

## Usage

### Basic Usage

```bash
npx nx g @ecommerce-platform/workspace-plugin:feature-crud orders --project=web-app
```

### With Custom Directory

```bash
npx nx g @ecommerce-platform/workspace-plugin:feature-crud customers --project=admin-dashboard --directory=app/features
```

## Options

| Option | Type | Required | Default | Description |
|--------|------|----------|---------|-------------|
| `name` | string | Yes | - | Feature name (e.g., 'orders', 'customers') |
| `project` | string | Yes | - | Project to add the feature to |
| `directory` | string | No | `lib/features` | Directory path relative to project src |

## Example

### Generate a "customers" feature:

```bash
npx nx g @ecommerce-platform/workspace-plugin:feature-crud customers --project=web-app
```

**Generates:**
```
apps/web-app/src/lib/features/customers/
├── customers-list.component.ts      ← List view with table
├── customers-detail.component.ts    ← Detail view
├── customers-form.component.ts      ← Create/Edit form
├── customers.service.ts             ← API service (with mock data)
├── customers.model.ts               ← TypeScript interfaces
├── customers.routes.ts              ← Routes configuration
└── index.ts                         ← Barrel export
```

## Integration Steps

### 1. Import the routes in your app:

```typescript
// apps/web-app/src/app/app.routes.ts
import { customersRoutes } from '../lib/features/customers/customers.routes';

export const appRoutes: Route[] = [
  // ... other routes
  {
    path: 'customers',
    children: customersRoutes
  }
];
```

### 2. Update the service with real API calls:

Replace mock data in `customers.service.ts`:

```typescript
import { HttpClient } from '@angular/common/http';

constructor(private http: HttpClient) {}

getAll(): Observable<Customer[]> {
  return this.http.get<Customer[]>('/api/customers');
}
```

### 3. Customize the model:

Update `customers.model.ts` with your actual data structure:

```typescript
export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### 4. Update list component columns:

Modify `displayedColumns` and table template in `customers-list.component.ts`:

```typescript
displayedColumns: string[] = ['id', 'name', 'email', 'phone', 'actions'];
```

## Features

✅ **List View**
- Material Table with sorting
- View, Edit, Delete actions
- Empty state message
- Loading indicator

✅ **Detail View**
- Display all item properties
- Edit and Delete buttons
- Back navigation

✅ **Form View**
- Create and Edit modes
- Form validation
- Material form fields
- Cancel and Save actions

✅ **Service**
- Mock data for quick testing
- Observable-based API
- All CRUD operations
- Ready to replace with HTTP calls

✅ **Routes**
- `/` - List view
- `/new` - Create new item
- `/:id` - Detail view
- `/:id/edit` - Edit item

## Customization

### Add New Form Fields

1. Add property to model interface
2. Add form control in `FormComponent`:
```typescript
this.form = this.fb.group({
  name: ['', Validators.required],
  email: ['', [Validators.required, Validators.email]],
  phone: [''],
});
```

3. Add template field:
```html
<mat-form-field appearance="outline">
  <mat-label>Email</mat-label>
  <input matInput formControlName="email" type="email" />
</mat-form-field>
```

### Add Table Columns

1. Add column definition in list component template
2. Update `displayedColumns` array

## Tips

- Start with the generated mock data to test the UI
- Replace service methods one at a time with real HTTP calls
- Customize validation rules in the form component
- Add more fields to the model as needed
- Use the routes file to integrate into your app navigation

## Example: Adding to Running App

Let's add a "reviews" feature to the e-commerce app:

```bash
# Generate the feature
npx nx g @ecommerce-platform/workspace-plugin:feature-crud reviews --project=web-app

# Add to app routes
# Edit: apps/web-app/src/app/app.routes.ts
import { reviewsRoutes } from '../lib/features/reviews/reviews.routes';

export const appRoutes: Route[] = [
  { path: '', component: NxWelcome },
  { path: 'shop', component: Products },
  { path: 'cart', component: Cart },
  { 
    path: 'reviews',
    children: reviewsRoutes  // ← Add this
  }
];
```

Navigate to `http://localhost:4200/reviews` to see your new CRUD feature!
