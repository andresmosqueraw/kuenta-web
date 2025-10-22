/**
 * Global cache manager for pre-loading and managing application data
 */

import { productServiceClient } from '@/services/ProductServiceClient';

export type CachedRestaurantData = {
  products: any[];
  categories: any[];
  timestamp: number;
};

class GlobalCacheManager {
  private static instance: GlobalCacheManager;
  private cache: Map<string, CachedRestaurantData> = new Map();
  private loadingPromises: Map<string, Promise<void>> = new Map();

  static getInstance(): GlobalCacheManager {
    if (!GlobalCacheManager.instance) {
      GlobalCacheManager.instance = new GlobalCacheManager();
    }
    return GlobalCacheManager.instance;
  }

  /**
   * Pre-load products and categories for a restaurant
   */
  async preloadRestaurantData(restaurantId: string): Promise<void> {
    console.log('🚀 GlobalCache: Pre-loading data for restaurant:', restaurantId);

    // Check if already loading
    if (this.loadingPromises.has(restaurantId)) {
      console.log('⏳ GlobalCache: Already loading data for restaurant:', restaurantId);
      return this.loadingPromises.get(restaurantId);
    }

    // Check if already cached
    if (this.cache.has(restaurantId)) {
      const cached = this.cache.get(restaurantId)!;
      const now = Date.now();
      const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

      if (now - cached.timestamp < CACHE_DURATION) {
        console.log('✅ GlobalCache: Data already cached for restaurant:', restaurantId);
        return Promise.resolve();
      }
    }

    // Start loading
    const loadingPromise = this.loadRestaurantData(restaurantId);
    this.loadingPromises.set(restaurantId, loadingPromise);

    try {
      await loadingPromise;
    } finally {
      this.loadingPromises.delete(restaurantId);
    }
  }

  private async loadRestaurantData(restaurantId: string): Promise<void> {
    try {
      console.log('📡 GlobalCache: Loading data from Supabase for restaurant:', restaurantId);

      const [products, categories] = await Promise.all([
        productServiceClient.getAvailableProducts(restaurantId),
        productServiceClient.getCategories(),
      ]);

      this.cache.set(restaurantId, {
        products,
        categories,
        timestamp: Date.now(),
      });

      // Also save to localStorage for persistence
      localStorage.setItem(`products_${restaurantId}`, JSON.stringify(products));
      localStorage.setItem(`categories_${restaurantId}`, JSON.stringify(categories));
      localStorage.setItem(`products_timestamp_${restaurantId}`, Date.now().toString());

      console.log('✅ GlobalCache: Data loaded and cached for restaurant:', restaurantId, {
        products: products.length,
        categories: categories.length,
      });
    } catch (error) {
      console.error('❌ GlobalCache: Error loading data for restaurant:', restaurantId, error);
      throw error;
    }
  }

  /**
   * Get cached data for a restaurant
   */
  getCachedData(restaurantId: string): CachedRestaurantData | null {
    const cached = this.cache.get(restaurantId);
    if (cached) {
      const now = Date.now();
      const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

      if (now - cached.timestamp < CACHE_DURATION) {
        console.log('📦 GlobalCache: Returning cached data for restaurant:', restaurantId);
        return cached;
      } else {
        console.log('⏰ GlobalCache: Cache expired for restaurant:', restaurantId);
        this.cache.delete(restaurantId);
      }
    }
    return null;
  }

  /**
   * Clear cache for a restaurant (when products are modified)
   */
  clearRestaurantCache(restaurantId: string): void {
    console.log('🗑️ GlobalCache: Clearing cache for restaurant:', restaurantId);
    this.cache.delete(restaurantId);

    // Also clear localStorage
    localStorage.removeItem(`products_${restaurantId}`);
    localStorage.removeItem(`categories_${restaurantId}`);
    localStorage.removeItem(`products_timestamp_${restaurantId}`);
  }

  /**
   * Clear all caches (for complete reset)
   */
  clearAllCaches(): void {
    console.log('🗑️ GlobalCache: Clearing all caches...');
    this.cache.clear();

    // Clear all localStorage items related to products and categories
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('products_') || key.startsWith('categories_') || key.startsWith('products_timestamp_'))) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach(key => localStorage.removeItem(key));
    console.log('✅ GlobalCache: All caches cleared');
  }

  /**
   * Initialize cache from localStorage on app start
   */
  initializeFromLocalStorage(): void {
    console.log('🔄 GlobalCache: Initializing from localStorage...');

    // Find all restaurant data in localStorage
    const keys = Object.keys(localStorage);
    const restaurantIds = new Set<string>();

    keys.forEach((key) => {
      if (key.startsWith('products_') && !key.includes('timestamp')) {
        const restaurantId = key.replace('products_', '');
        restaurantIds.add(restaurantId);
      }
    });

    restaurantIds.forEach((restaurantId) => {
      try {
        const products = localStorage.getItem(`products_${restaurantId}`);
        const categories = localStorage.getItem(`categories_${restaurantId}`);
        const timestamp = localStorage.getItem(`products_timestamp_${restaurantId}`);

        if (products && categories && timestamp) {
          const parsedProducts = JSON.parse(products);
          const parsedCategories = JSON.parse(categories);
          const parsedTimestamp = Number.parseInt(timestamp);

          this.cache.set(restaurantId, {
            products: parsedProducts,
            categories: parsedCategories,
            timestamp: parsedTimestamp,
          });

          console.log('📦 GlobalCache: Loaded from localStorage for restaurant:', restaurantId, {
            products: parsedProducts.length,
            categories: parsedCategories.length,
          });
        }
      } catch (error) {
        console.warn('⚠️ GlobalCache: Error loading from localStorage for restaurant:', restaurantId, error);
      }
    });
  }
}

export const globalCache = GlobalCacheManager.getInstance();
