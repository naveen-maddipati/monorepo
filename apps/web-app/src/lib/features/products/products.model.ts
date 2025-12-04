/**
 * Product model for e-commerce platform
 */
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category?: string;
  inStock?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * DTO for creating a new product
 */
export type CreateProductDto = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;

/**
 * DTO for updating an existing product
 */
export type UpdateProductDto = Partial<CreateProductDto>;

// Re-export as Products for backward compatibility
export type Products = Product;
