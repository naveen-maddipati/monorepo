import { Route } from '@angular/router';
import { Cart } from '@ecommerce-platform/features/cart';
import { NxWelcome } from './nx-welcome';
import { productsRoutes } from '../lib/features/products/products.routes';

export const appRoutes: Route[] = [
  {
    path: '',
    component: NxWelcome,
  },
  {
    path: 'products',
    children: productsRoutes,
  },
  {
    path: 'cart',
    component: Cart,
  },
];
