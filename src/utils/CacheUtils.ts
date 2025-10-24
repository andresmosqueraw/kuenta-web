/**
 * Utility functions for managing product cache
 */

export const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Clear product cache for a specific restaurant
 */
export const clearProductCache = (restaurantId: string) => {
  const cacheKey = `products_${restaurantId}`;
  const categoriesCacheKey = `categories_${restaurantId}`;
  const cacheTimestamp = `products_timestamp_${restaurantId}`;

  localStorage.removeItem(cacheKey);
  localStorage.removeItem(categoriesCacheKey);
  localStorage.removeItem(cacheTimestamp);

  console.log('🗑️ CacheUtils: Product cache cleared for restaurant:', restaurantId);
};

/**
 * Check if cache is valid for a specific restaurant
 */
export const isCacheValid = (restaurantId: string): boolean => {
  const cacheTimestamp = `products_timestamp_${restaurantId}`;
  const cachedTimestamp = localStorage.getItem(cacheTimestamp);

  if (!cachedTimestamp) {
    return false;
  }

  const now = Date.now();
  const cacheAge = now - Number.parseInt(cachedTimestamp);

  return cacheAge < CACHE_DURATION;
};

/**
 * Get cached products for a specific restaurant
 */
export const getCachedProducts = (restaurantId: string) => {
  const cacheKey = `products_${restaurantId}`;
  const cachedProducts = localStorage.getItem(cacheKey);

  if (cachedProducts) {
    try {
      return JSON.parse(cachedProducts);
    } catch (err) {
      console.warn('⚠️ CacheUtils: Error parsing cached products:', err);
      return null;
    }
  }

  return null;
};

/**
 * Get cached categories for a specific restaurant
 */
export const getCachedCategories = (restaurantId: string) => {
  const categoriesCacheKey = `categories_${restaurantId}`;
  const cachedCategories = localStorage.getItem(categoriesCacheKey);

  if (cachedCategories) {
    try {
      return JSON.parse(cachedCategories);
    } catch (err) {
      console.warn('⚠️ CacheUtils: Error parsing cached categories:', err);
      return null;
    }
  }

  return null;
};

/**
 * Save products to cache for a specific restaurant
 */
export const saveProductsToCache = (restaurantId: string, products: any[], categories: any[]) => {
  const cacheKey = `products_${restaurantId}`;
  const categoriesCacheKey = `categories_${restaurantId}`;
  const cacheTimestamp = `products_timestamp_${restaurantId}`;

  localStorage.setItem(cacheKey, JSON.stringify(products));
  localStorage.setItem(categoriesCacheKey, JSON.stringify(categories));
  localStorage.setItem(cacheTimestamp, Date.now().toString());

  console.log('💾 CacheUtils: Products cached for restaurant:', restaurantId, {
    products: products.length,
    categories: categories.length,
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

  // Also store in localStorage for cross-tab communication
  localStorage.setItem('productChangeNotification', JSON.stringify({
    restaurantId,
    action,
    timestamp: Date.now(),
  }));

  console.log('📢 CacheUtils: Product change notification sent:', { restaurantId, action });
};

/**
 * Clear product cache and notify about changes
 */
export const clearProductCacheAndNotify = (restaurantId: string, action: 'create' | 'update' | 'delete') => {
  clearProductCache(restaurantId);
  notifyProductChange(restaurantId, action);
};
