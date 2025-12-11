/**
 * Utility functions for managing product cache
 */

export const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// In-memory cache storage (no localStorage)
const productCache = new Map<string, {
  products: any[];
  categories: any[];
  timestamp: number;
}>();

/**
 * Clear product cache for a specific restaurant
 */
export const clearProductCache = (restaurantId: string) => {
  productCache.delete(restaurantId);
};
/**
 * Check if cache is valid for a specific restaurant
 */
export const isCacheValid = (restaurantId: string): boolean => {
  const cached = productCache.get(restaurantId);
  if (!cached) {
    return false;
  }
  const now = Date.now();
  const cacheAge = now - cached.timestamp;
  return cacheAge < CACHE_DURATION;
};

/**
 * Get cached products for a specific restaurant
 */
export const getCachedProducts = (restaurantId: string) => {
  const cached = productCache.get(restaurantId);
  return cached?.products ?? null;
};

/**
 * Get cached categories for a specific restaurant
 */
export const getCachedCategories = (restaurantId: string) => {
  const cached = productCache.get(restaurantId);
  return cached?.categories ?? null;
};

/**
 * Save products to cache for a specific restaurant
 */
export const saveProductsToCache = (restaurantId: string, products: any[], categories: any[]) => {
  productCache.set(restaurantId, {
    products,
    categories,
    timestamp: Date.now(),
  });
};
/**
 * Notify other components about product changes
 */
export const notifyProductChange = (restaurantId: string, action: 'create' | 'update' | 'delete') => {
  const event = new CustomEvent('productChange', {
    detail: {
      restaurantId,
      action,
      timestamp: Date.now(),
    },
  });

  // Dispatch the event to the window
  window.dispatchEvent(event);
};
/**
 * Clear product cache and notify about changes
 */
export const clearProductCacheAndNotify = (restaurantId: string, action: 'create' | 'update' | 'delete') => {
  clearProductCache(restaurantId);
  notifyProductChange(restaurantId, action);
};
