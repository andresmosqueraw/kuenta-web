// Client-side service for products - uses API routes instead of direct database access

export type Product = {
  id: string;
  restaurantId: string;
  name: string;
  price: number;
  imageUrl?: string;
  categoryId?: string;
  available: boolean;
  description?: string;
  category?: string;
  createdAt: Date;
  updatedAt: Date;
};

export type Category = {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
};

export type ProductWithCategory = {
  categoryName?: string;
} & Product;

export class ProductServiceClient {
  private baseUrl = '/api';

  // Get all products for a restaurant
  async getProducts(restaurantId: string): Promise<ProductWithCategory[]> {
    try {
      const response = await fetch(`${this.baseUrl}/products?restaurantId=${restaurantId}`);

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Error fetching products');
      }

      return result.data;
    } catch {
      throw new Error('Failed to fetch products');
    }
  }

  // Get available products only
  async getAvailableProducts(restaurantId: string): Promise<ProductWithCategory[]> {
    try {
      const response = await fetch(`${this.baseUrl}/products?restaurantId=${restaurantId}&availableOnly=true`);

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Error fetching available products');
      }

      return result.data;
    } catch {
      throw new Error('Failed to fetch available products');
    }
  }

  // Get products by category
  async getProductsByCategory(restaurantId: string, categoryId: string): Promise<ProductWithCategory[]> {
    try {
      const response = await fetch(`${this.baseUrl}/products?restaurantId=${restaurantId}&categoryId=${categoryId}`);
      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Error fetching products by category');
      }

      return result.data;
    } catch {
      throw new Error('Failed to fetch products by category');
    }
  }

  // Get all categories
  async getCategories(): Promise<Category[]> {
    try {
      const response = await fetch(`${this.baseUrl}/categories`);

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Error fetching categories');
      }

      return result.data;
    } catch {
      throw new Error('Failed to fetch categories');
    }
  }

  // Create a new product
  async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    try {
      const response = await fetch(`${this.baseUrl}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Error creating product');
      }

      return result.data;
    } catch {
      throw new Error('Failed to create product');
    }
  }

  // Update a product
  async updateProduct(productId: string, productData: Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Product> {
    try {
      const response = await fetch(`${this.baseUrl}/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Error updating product');
      }

      return result.data;
    } catch {
      throw new Error('Failed to update product');
    }
  }

  // Delete a product
  async deleteProduct(productId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/products/${productId}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Error deleting product');
      }
    } catch {
      throw new Error('Failed to delete product');
    }
  }

  // Search products
  async searchProducts(restaurantId: string, searchTerm: string): Promise<ProductWithCategory[]> {
    try {
      const response = await fetch(`${this.baseUrl}/products?restaurantId=${restaurantId}&search=${encodeURIComponent(searchTerm)}&availableOnly=true`);
      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Error searching products');
      }

      return result.data;
    } catch {
      throw new Error('Failed to search products');
    }
  }
}

// Export singleton instance
export const productServiceClient = new ProductServiceClient();
