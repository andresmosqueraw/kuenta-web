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
      return this.cache;
    }

    // Return existing promise if already loading
    if (this.loadingPromise) {
      return this.loadingPromise;
    }

    // Create new loading promise
    this.loadingPromise = this.fetchRestaurants();
    return this.loadingPromise;
  }

  private async fetchRestaurants(): Promise<Restaurant[]> {
    try {
      const response = await fetch(`${this.baseUrl}/restaurants`);

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Error fetching restaurants');
      }

      // Cache the result
      this.cache = result.data;
      this.loadingPromise = null;

      return result.data;
    } catch {
      this.loadingPromise = null;
      throw new Error('Failed to fetch restaurants');
    }
  }
}

// Export singleton instance
export const restaurantServiceClient = new RestaurantServiceClient();
