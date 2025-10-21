// Client-side service for restaurants - uses API routes instead of direct database access

export type Restaurant = {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  createdAt: Date;
  updatedAt: Date;
};

export class RestaurantServiceClient {
  private baseUrl = '/api';
  private cache: Restaurant[] | null = null;
  private loadingPromise: Promise<Restaurant[]> | null = null;

  // Get all restaurants
  async getRestaurants(): Promise<Restaurant[]> {
    // Return cached data if available
    if (this.cache) {
      console.log('🍽️ RestaurantServiceClient: Returning cached restaurants:', this.cache.length, 'restaurants');
      return this.cache;
    }

    // Return existing promise if already loading
    if (this.loadingPromise) {
      console.log('🍽️ RestaurantServiceClient: Returning existing loading promise');
      return this.loadingPromise;
    }

    // Create new loading promise
    this.loadingPromise = this.fetchRestaurants();
    return this.loadingPromise;
  }

  private async fetchRestaurants(): Promise<Restaurant[]> {
    try {
      console.log('🍽️ RestaurantServiceClient: Fetching restaurants from API...');
      const response = await fetch(`${this.baseUrl}/restaurants`);
      console.log('🍽️ RestaurantServiceClient: API response status:', response.status);

      const result = await response.json();
      console.log('🍽️ RestaurantServiceClient: API response data:', result);

      if (!result.success) {
        console.error('🍽️ RestaurantServiceClient: API returned error:', result.message);
        throw new Error(result.message || 'Error fetching restaurants');
      }

      console.log('🍽️ RestaurantServiceClient: Successfully fetched restaurants:', result.data?.length || 0, 'restaurants');

      // Cache the result
      this.cache = result.data;
      this.loadingPromise = null;

      return result.data;
    } catch (error) {
      console.error('🍽️ RestaurantServiceClient: Error fetching restaurants:', error);
      this.loadingPromise = null;
      throw new Error('Failed to fetch restaurants');
    }
  }
}

// Export singleton instance
export const restaurantServiceClient = new RestaurantServiceClient();
