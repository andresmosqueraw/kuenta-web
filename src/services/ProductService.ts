import { and, asc, eq } from 'drizzle-orm';
import { categoriesSchema, productsSchema } from '@/models/Schema';
import { createSupabaseConnection } from '@/utils/SupabaseConnection';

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

export class ProductService {
  private db = createSupabaseConnection();

  // Get all products for a restaurant
  async getProducts(restaurantId: string): Promise<ProductWithCategory[]> {
    try {
      const products = await this.db
        .select({
          id: productsSchema.id,
          restaurantId: productsSchema.restaurantId,
          name: productsSchema.name,
          price: productsSchema.price,
          imageUrl: productsSchema.imageUrl,
          categoryId: productsSchema.categoryId,
          available: productsSchema.available,
          description: productsSchema.description,
          category: productsSchema.category,
          createdAt: productsSchema.createdAt,
          updatedAt: productsSchema.updatedAt,
          categoryName: categoriesSchema.name,
        })
        .from(productsSchema)
        .leftJoin(categoriesSchema, eq(productsSchema.categoryId, categoriesSchema.id))
        .where(eq(productsSchema.restaurantId, restaurantId))
        .orderBy(asc(productsSchema.name));

      return products.map(product => ({
        ...product,
        price: Number(product.price),
        imageUrl: product.imageUrl || undefined,
        categoryId: product.categoryId || undefined,
        description: product.description || undefined,
        category: product.category || undefined,
        categoryName: product.categoryName || undefined,
      }));
    } catch (error) {
      console.error('Error fetching products:', error);
      throw new Error('Failed to fetch products');
    }
  }

  // Get available products only
  async getAvailableProducts(restaurantId: string): Promise<ProductWithCategory[]> {
    try {
      const products = await this.db
        .select({
          id: productsSchema.id,
          restaurantId: productsSchema.restaurantId,
          name: productsSchema.name,
          price: productsSchema.price,
          imageUrl: productsSchema.imageUrl,
          categoryId: productsSchema.categoryId,
          available: productsSchema.available,
          description: productsSchema.description,
          category: productsSchema.category,
          createdAt: productsSchema.createdAt,
          updatedAt: productsSchema.updatedAt,
          categoryName: categoriesSchema.name,
        })
        .from(productsSchema)
        .leftJoin(categoriesSchema, eq(productsSchema.categoryId, categoriesSchema.id))
        .where(
          and(
            eq(productsSchema.restaurantId, restaurantId),
            eq(productsSchema.available, true),
          ),
        )
        .orderBy(asc(productsSchema.name));

      return products.map(product => ({
        ...product,
        price: Number(product.price),
        imageUrl: product.imageUrl || undefined,
        categoryId: product.categoryId || undefined,
        description: product.description || undefined,
        category: product.category || undefined,
        categoryName: product.categoryName || undefined,
      }));
    } catch (error) {
      console.error('Error fetching available products:', error);
      throw new Error('Failed to fetch available products');
    }
  }

  // Get products by category
  async getProductsByCategory(restaurantId: string, categoryId: string): Promise<ProductWithCategory[]> {
    try {
      const products = await this.db
        .select({
          id: productsSchema.id,
          restaurantId: productsSchema.restaurantId,
          name: productsSchema.name,
          price: productsSchema.price,
          imageUrl: productsSchema.imageUrl,
          categoryId: productsSchema.categoryId,
          available: productsSchema.available,
          description: productsSchema.description,
          category: productsSchema.category,
          createdAt: productsSchema.createdAt,
          updatedAt: productsSchema.updatedAt,
          categoryName: categoriesSchema.name,
        })
        .from(productsSchema)
        .leftJoin(categoriesSchema, eq(productsSchema.categoryId, categoriesSchema.id))
        .where(
          and(
            eq(productsSchema.restaurantId, restaurantId),
            eq(productsSchema.categoryId, categoryId),
            eq(productsSchema.available, true),
          ),
        )
        .orderBy(asc(productsSchema.name));

      return products.map(product => ({
        ...product,
        price: Number(product.price),
        imageUrl: product.imageUrl || undefined,
        categoryId: product.categoryId || undefined,
        description: product.description || undefined,
        category: product.category || undefined,
        categoryName: product.categoryName || undefined,
      }));
    } catch (error) {
      console.error('Error fetching products by category:', error);
      throw new Error('Failed to fetch products by category');
    }
  }

  // Get all categories
  async getCategories(): Promise<Category[]> {
    try {
      const categories = await this.db
        .select()
        .from(categoriesSchema)
        .orderBy(asc(categoriesSchema.name));

      return categories.map(category => ({
        ...category,
        description: category.description || undefined,
      }));
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw new Error('Failed to fetch categories');
    }
  }

  // Create a new product
  async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    try {
      const [newProduct] = await this.db
        .insert(productsSchema)
        .values({
          ...productData,
          price: productData.price.toString(),
        })
        .returning();

      if (!newProduct) {
        throw new Error('Failed to create product');
      }

      return {
        ...newProduct,
        price: Number(newProduct.price),
        imageUrl: newProduct.imageUrl || undefined,
        categoryId: newProduct.categoryId || undefined,
        description: newProduct.description || undefined,
        category: newProduct.category || undefined,
      };
    } catch (error) {
      console.error('Error creating product:', error);
      throw new Error('Failed to create product');
    }
  }

  // Update a product
  async updateProduct(productId: string, productData: Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Product> {
    try {
      const [updatedProduct] = await this.db
        .update(productsSchema)
        .set({
          ...productData,
          price: productData.price?.toString(),
        })
        .where(eq(productsSchema.id, productId))
        .returning();

      if (!updatedProduct) {
        throw new Error('Product not found');
      }

      return {
        ...updatedProduct,
        price: Number(updatedProduct.price),
        imageUrl: updatedProduct.imageUrl || undefined,
        categoryId: updatedProduct.categoryId || undefined,
        description: updatedProduct.description || undefined,
        category: updatedProduct.category || undefined,
      };
    } catch (error) {
      console.error('Error updating product:', error);
      throw new Error('Failed to update product');
    }
  }

  // Delete a product
  async deleteProduct(productId: string): Promise<void> {
    try {
      await this.db
        .delete(productsSchema)
        .where(eq(productsSchema.id, productId));
    } catch (error) {
      console.error('Error deleting product:', error);
      throw new Error('Failed to delete product');
    }
  }

  // Search products
  async searchProducts(restaurantId: string, searchTerm: string): Promise<ProductWithCategory[]> {
    try {
      const products = await this.db
        .select({
          id: productsSchema.id,
          restaurantId: productsSchema.restaurantId,
          name: productsSchema.name,
          price: productsSchema.price,
          imageUrl: productsSchema.imageUrl,
          categoryId: productsSchema.categoryId,
          available: productsSchema.available,
          description: productsSchema.description,
          category: productsSchema.category,
          createdAt: productsSchema.createdAt,
          updatedAt: productsSchema.updatedAt,
          categoryName: categoriesSchema.name,
        })
        .from(productsSchema)
        .leftJoin(categoriesSchema, eq(productsSchema.categoryId, categoriesSchema.id))
        .where(
          and(
            eq(productsSchema.restaurantId, restaurantId),
            eq(productsSchema.available, true),
          ),
        )
        .orderBy(asc(productsSchema.name));

      // Filter by search term (case insensitive)
      const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
        || product.description?.toLowerCase().includes(searchTerm.toLowerCase())
        || product.categoryName?.toLowerCase().includes(searchTerm.toLowerCase()),
      );

      return filteredProducts.map(product => ({
        ...product,
        price: Number(product.price),
        imageUrl: product.imageUrl || undefined,
        categoryId: product.categoryId || undefined,
        description: product.description || undefined,
        category: product.category || undefined,
        categoryName: product.categoryName || undefined,
      }));
    } catch (error) {
      console.error('Error searching products:', error);
      throw new Error('Failed to search products');
    }
  }
}

// Export singleton instance
export const productService = new ProductService();
