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
    // Check if already loading
    if (this.loadingPromises.has(restaurantId)) {
      return this.loadingPromises.get(restaurantId);
    }

    // Check if already cached
    if (this.cache.has(restaurantId)) {
      const cached = this.cache.get(restaurantId)!;
      const now = Date.now();
      const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

      if (now - cached.timestamp < CACHE_DURATION) {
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
    const [products, categories] = await Promise.all([
      productServiceClient.getAvailableProducts(restaurantId),
      productServiceClient.getCategories(),
    ]);

    this.cache.set(restaurantId, {
      products,
      categories,
      timestamp: Date.now(),
    });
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
        return cached;
      } else {
        this.cache.delete(restaurantId);
      }
    }
    return null;
  }

  /**
   * Clear cache for a restaurant (when products are modified)
   */
  clearRestaurantCache(restaurantId: string): void {
    this.cache.delete(restaurantId);
  }

  /**
   * Clear all caches (for complete reset)
   */
  clearAllCaches(): void {
    this.cache.clear();
  }

  /**
   * Initialize cache from localStorage on app start
   */
  initializeFromLocalStorage(): void {
    // No-op: persistence in localStorage removed
  }
}

export const globalCache = GlobalCacheManager.getInstance();
