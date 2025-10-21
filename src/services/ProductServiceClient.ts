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
      console.log('📦 ProductServiceClient: Fetching products for restaurant:', restaurantId);
      const response = await fetch(`${this.baseUrl}/products?restaurantId=${restaurantId}`);
      console.log('📦 ProductServiceClient: API response status:', response.status);

      const result = await response.json();
      console.log('📦 ProductServiceClient: API response data:', result);

      if (!result.success) {
        console.error('📦 ProductServiceClient: API returned error:', result.message);
        throw new Error(result.message || 'Error fetching products');
      }

      console.log('📦 ProductServiceClient: Successfully fetched products:', result.data?.length || 0, 'products');
      return result.data;
    } catch (error) {
      console.error('📦 ProductServiceClient: Error fetching products:', error);
      throw new Error('Failed to fetch products');
    }
  }

  // Get available products only
  async getAvailableProducts(restaurantId: string): Promise<ProductWithCategory[]> {
    try {
      console.log('📦 ProductServiceClient: Fetching available products for restaurant:', restaurantId);
      const response = await fetch(`${this.baseUrl}/products?restaurantId=${restaurantId}&availableOnly=true`);
      console.log('📦 ProductServiceClient: API response status:', response.status);

      const result = await response.json();
      console.log('📦 ProductServiceClient: API response data:', result);

      if (!result.success) {
        console.error('📦 ProductServiceClient: API returned error:', result.message);
        throw new Error(result.message || 'Error fetching available products');
      }

      console.log('📦 ProductServiceClient: Successfully fetched available products:', result.data?.length || 0, 'products');
      return result.data;
    } catch (error) {
      console.error('📦 ProductServiceClient: Error fetching available products:', error);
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
    } catch (error) {
      console.error('Error fetching products by category:', error);
      throw new Error('Failed to fetch products by category');
    }
  }

  // Get all categories
  async getCategories(): Promise<Category[]> {
    try {
      console.log('📂 ProductServiceClient: Fetching categories from API...');
      const response = await fetch(`${this.baseUrl}/categories`);
      console.log('📂 ProductServiceClient: API response status:', response.status);

      const result = await response.json();
      console.log('📂 ProductServiceClient: API response data:', result);

      if (!result.success) {
        console.error('📂 ProductServiceClient: API returned error:', result.message);
        throw new Error(result.message || 'Error fetching categories');
      }

      console.log('📂 ProductServiceClient: Successfully fetched categories:', result.data?.length || 0, 'categories');
      return result.data;
    } catch (error) {
      console.error('📂 ProductServiceClient: Error fetching categories:', error);
      throw new Error('Failed to fetch categories');
    }
  }

  // Create a new product
  async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    try {
      console.log('➕ ProductServiceClient: Creating new product:', productData);
      const response = await fetch(`${this.baseUrl}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });

      console.log('➕ ProductServiceClient: API response status:', response.status);
      const result = await response.json();
      console.log('➕ ProductServiceClient: API response data:', result);

      if (!result.success) {
        console.error('➕ ProductServiceClient: API returned error:', result.message);
        throw new Error(result.message || 'Error creating product');
      }

      console.log('➕ ProductServiceClient: Successfully created product:', result.data);
      return result.data;
    } catch (error) {
      console.error('➕ ProductServiceClient: Error creating product:', error);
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
    } catch (error) {
      console.error('Error updating product:', error);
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
    } catch (error) {
      console.error('Error deleting product:', error);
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
    } catch (error) {
      console.error('Error searching products:', error);
      throw new Error('Failed to search products');
    }
  }
}

// Export singleton instance
export const productServiceClient = new ProductServiceClient();
