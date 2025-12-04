import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Product } from './products.model';

@Injectable({
  providedIn: 'root',
})
export class ProductsService {
  // Mock data store - replace with actual HTTP calls
  private mockData: Product[] = [
    {
      id: 1,
      name: 'Wireless Headphones',
      description: 'Premium noise-cancelling headphones with 30-hour battery life',
      price: 199.99,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop',
      category: 'Electronics',
      inStock: true,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: 2,
      name: 'Smart Watch',
      description: 'Fitness tracker with heart rate monitor and GPS',
      price: 299.99,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop',
      category: 'Electronics',
      inStock: true,
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02'),
    },
    {
      id: 3,
      name: 'Laptop Stand',
      description: 'Ergonomic aluminum laptop stand for better posture',
      price: 49.99,
      image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop',
      category: 'Accessories',
      inStock: true,
      createdAt: new Date('2024-01-03'),
      updatedAt: new Date('2024-01-03'),
    },
    {
      id: 4,
      name: 'Mechanical Keyboard',
      description: 'RGB backlit mechanical keyboard with tactile switches',
      price: 149.99,
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=300&fit=crop',
      category: 'Electronics',
      inStock: true,
      createdAt: new Date('2024-01-04'),
      updatedAt: new Date('2024-01-04'),
    },
    {
      id: 5,
      name: 'Wireless Mouse',
      description: 'Ergonomic wireless mouse with precision tracking',
      price: 59.99,
      image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=400&h=300&fit=crop',
      category: 'Accessories',
      inStock: true,
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-01-05'),
    },
    {
      id: 6,
      name: 'USB-C Hub',
      description: 'Multi-port USB-C hub with HDMI and SD card reader',
      price: 79.99,
      image: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=400&h=300&fit=crop',
      category: 'Accessories',
      inStock: true,
      createdAt: new Date('2024-01-06'),
      updatedAt: new Date('2024-01-06'),
    },
  ];

  private nextId = 7;

  constructor() {}

  getAll(): Observable<Product[]> {
    return of([...this.mockData]).pipe(delay(500));
  }

  getById(id: number): Observable<Product> {
    const item = this.mockData.find((item) => item.id === id);
    if (!item) {
      throw new Error('Product not found');
    }
    return of({ ...item }).pipe(delay(300));
  }

  create(data: Partial<Product>): Observable<Product> {
    const newItem: Product = {
      id: this.nextId++,
      name: data.name || '',
      description: data.description || '',
      price: data.price || 0,
      image: data.image || 'https://via.placeholder.com/400x300',
      category: data.category,
      inStock: data.inStock ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.mockData.push(newItem);
    return of(newItem).pipe(delay(500));
  }

  update(id: number, data: Partial<Product>): Observable<Product> {
    const index = this.mockData.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new Error('Product not found');
    }
    
    this.mockData[index] = {
      ...this.mockData[index],
      ...data,
      updatedAt: new Date(),
    };
    
    return of(this.mockData[index]).pipe(delay(500));
  }

  delete(id: number): Observable<void> {
    const index = this.mockData.findIndex((item) => item.id === id);
    if (index !== -1) {
      this.mockData.splice(index, 1);
    }
    return of(void 0).pipe(delay(300));
  }
}
