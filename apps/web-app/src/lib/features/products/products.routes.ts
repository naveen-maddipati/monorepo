import { Route } from '@angular/router';
import { ProductsListComponent } from './products-list.component';
import { ProductsDetailComponent } from './products-detail.component';
import { ProductsFormComponent } from './products-form.component';

/**
 * Routes for Products feature
 *
 * Usage in your app routes:
 *
 * import { productsRoutes } from './features/products/products.routes';
 *
 * export const appRoutes: Route[] = [
 *   {
 *     path: 'products',
 *     children: productsRoutes
 *   }
 * ];
 */
export const productsRoutes: Route[] = [
  {
    path: '',
    component: ProductsListComponent,
  },
  {
    path: 'new',
    component: ProductsFormComponent,
  },
  {
    path: ':id',
    component: ProductsDetailComponent,
  },
  {
    path: ':id/edit',
    component: ProductsFormComponent,
  },
];
