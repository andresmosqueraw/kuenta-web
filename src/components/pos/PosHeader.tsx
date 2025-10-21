'use client';
import type { Restaurant as RestaurantType } from '@/services/RestaurantServiceClient';
import React, { useEffect, useState } from 'react';
import { restaurantServiceClient } from '@/services/RestaurantServiceClient';
import { globalCache } from '@/utils/GlobalCache';

export type Restaurant = RestaurantType;

type PosHeaderProps = {
  title?: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  onBack?: () => void;
  restaurants?: Restaurant[];
  selectedRestaurant?: Restaurant | null;
  onSelectRestaurant?: (restaurant: Restaurant) => void;
};

export function PosHeader(props: PosHeaderProps) {
  const {
    title,
    subtitle,
    rightSlot,
    onBack,
    restaurants: propRestaurants = [],
    selectedRestaurant = null,
    onSelectRestaurant,
  } = props;

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [restaurants, setRestaurants] = useState<RestaurantType[]>(propRestaurants);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  // Load restaurants from Supabase if not provided
  useEffect(() => {
    console.log('🏪 PosHeader: useEffect triggered', {
      propRestaurantsLength: propRestaurants.length,
      hasLoaded,
      loading,
      currentRestaurantsCount: restaurants.length,
    });

    // Prevent multiple loads only if we already have restaurants or are currently loading
    if ((hasLoaded && restaurants.length > 0) || loading) {
      console.log('🏪 PosHeader: Skipping load - already loaded or loading');
      return;
    }

    if (propRestaurants.length === 0) {
      const loadRestaurants = async () => {
        try {
          console.log('🏪 PosHeader: Loading restaurants from Supabase...');
          setLoading(true);
          setError(null);
          const data = await restaurantServiceClient.getRestaurants();
          console.log('🏪 PosHeader: Restaurants loaded successfully:', data.length, 'restaurants');
          console.log('🏪 PosHeader: Setting restaurants state with:', data);
          setRestaurants(data);
          setHasLoaded(true);

          // Pre-load products for all restaurants
          console.log('🚀 PosHeader: Pre-loading products for all restaurants...');
          data.forEach(async (restaurant) => {
            try {
              await globalCache.preloadRestaurantData(restaurant.id);
              console.log('✅ PosHeader: Products pre-loaded for restaurant:', restaurant.name);
            } catch (_error) {
              console.error('❌ PosHeader: Error pre-loading products for restaurant:', restaurant.name, _error);
            }
          });
        } catch (_err) {
          console.error('🏪 PosHeader: Error loading restaurants:', _err);
          setError('Error al cargar los restaurantes');
        } finally {
          console.log('🏪 PosHeader: Setting loading to false');
          setLoading(false);
        }
      };

      loadRestaurants();
    } else {
      console.log('🏪 PosHeader: Using prop restaurants:', propRestaurants);
      setRestaurants(propRestaurants);
      setHasLoaded(true);

      // Pre-load products for all restaurants
      console.log('🚀 PosHeader: Pre-loading products for all prop restaurants...');
      propRestaurants.forEach(async (restaurant) => {
        try {
          await globalCache.preloadRestaurantData(restaurant.id);
          console.log('✅ PosHeader: Products pre-loaded for restaurant:', restaurant.name);
        } catch (_error) {
          console.error('❌ PosHeader: Error pre-loading products for restaurant:', restaurant.name, _error);
        }
      });
    }
  }, [propRestaurants]);

  // Auto-select first restaurant when restaurants are loaded (only if not in POS context)
  useEffect(() => {
    if (restaurants.length > 0 && !selectedRestaurant && !title) {
      const firstRestaurant = restaurants[0];
      if (firstRestaurant) {
        console.log('🏪 PosHeader: Auto-selecting first restaurant:', firstRestaurant.name);
        console.log('🏪 PosHeader: onSelectRestaurant function:', typeof onSelectRestaurant);
        if (onSelectRestaurant) {
          console.log('🏪 PosHeader: Calling onSelectRestaurant with:', firstRestaurant);
          onSelectRestaurant(firstRestaurant);
        } else {
          console.log('🏪 PosHeader: onSelectRestaurant is not provided');
        }
      }
    } else if (title) {
      console.log('🏪 PosHeader: Skipping auto-selection - in POS context with title:', title);
    }
  }, [restaurants, selectedRestaurant, onSelectRestaurant, title]);

  const displayTitle = title || selectedRestaurant?.name || 'Restaurante';
  const displaySubtitle = subtitle || selectedRestaurant?.address || 'Dirección';

  // Debug logs for render state
  console.log('🏪 PosHeader: Render state:', {
    loading,
    error,
    restaurantsCount: restaurants.length,
    selectedRestaurant: selectedRestaurant?.name,
    isDropdownOpen,
    displayTitle,
    displaySubtitle,
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.restaurant-dropdown')) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  return (
    <div className="flex w-full items-center justify-between px-4 py-3">
      <div className="flex items-center space-x-3">
        {onBack && (
          <button
            className="mr-2 inline-flex items-center justify-center rounded-xl bg-gray-900 px-3 py-2 text-white hover:bg-gray-800"
            onClick={onBack}
            title="Volver"
            type="button"
          >
            <span className="mr-1 h-4 w-4">←</span>
            Volver
          </button>
        )}
        <div className="inline-flex h-auto w-auto items-center justify-center rounded-xl px-4 py-2 font-bold text-black">
          Kuenta
        </div>

        {/* Si hay un title específico (como "Mesa X"), solo mostrar info del restaurante sin dropdown */}
        {title
          ? (
              <div className="flex items-center space-x-2 rounded-lg bg-gray-50 px-3 py-2">
                <div className="text-left">
                  <div className="text-blue-gray-800 font-semibold">{displayTitle}</div>
                  {displaySubtitle && (
                    <div className="text-blue-gray-500 text-sm">{displaySubtitle}</div>
                  )}
                </div>
              </div>
            )
          : (
              <div className="restaurant-dropdown relative">
                <button
                  className="flex items-center space-x-2 rounded-lg px-3 py-2 transition-colors hover:bg-gray-100"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  type="button"
                >
                  <div className="text-left">
                    <div className="text-blue-gray-800 font-semibold">{displayTitle}</div>
                    {displaySubtitle && (
                      <div className="text-blue-gray-500 text-sm">{displaySubtitle}</div>
                    )}
                  </div>
                  <span className="h-4 w-4 text-gray-500">▾</span>
                </button>

                {isDropdownOpen && (
                  <div className="absolute top-full left-0 z-50 mt-1 w-80 rounded-lg border border-gray-200 bg-white shadow-lg">
                    <div className="p-2">
                      <div className="mb-2 px-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                        Seleccionar Restaurante
                      </div>

                      {(() => {
                        console.log('🏪 PosHeader: Dropdown render logic:', { loading, error, restaurantsLength: restaurants.length });
                        return null;
                      })()}
                      {loading
                        ? (
                            <div className="flex items-center justify-center py-4">
                              <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-cyan-500"></div>
                              <span className="ml-2 text-sm text-gray-500">Cargando...</span>
                            </div>
                          )
                        : error
                          ? (
                              <div className="py-4 text-center">
                                <div className="text-sm text-red-500">{error}</div>
                                <button
                                  className="mt-2 text-xs text-cyan-600 hover:text-cyan-700"
                                  onClick={() => {
                                    setError(null);
                                    // Retry loading
                                    const loadRestaurants = async () => {
                                      try {
                                        setLoading(true);
                                        const data = await restaurantServiceClient.getRestaurants();
                                        setRestaurants(data);
                                      } catch {
                                        setError('Error al cargar los restaurantes');
                                      } finally {
                                        setLoading(false);
                                      }
                                    };
                                    loadRestaurants();
                                  }}
                                  type="button"
                                >
                                  Reintentar
                                </button>
                              </div>
                            )
                          : restaurants.length === 0
                            ? (
                                <div className="py-4 text-center">
                                  <div className="text-sm text-gray-500">No hay restaurantes disponibles</div>
                                </div>
                              )
                            : (
                                (() => {
                                  console.log('🏪 PosHeader: Rendering restaurants list:', restaurants);
                                  return restaurants.map(restaurant => (
                                    <button
                                      className={`w-full rounded-lg px-3 py-3 text-left transition-colors ${
                                        selectedRestaurant?.id === restaurant.id
                                          ? 'border border-cyan-200 bg-cyan-50 text-cyan-700'
                                          : 'text-gray-700 hover:bg-gray-50'
                                      }`}
                                      key={restaurant.id}
                                      onClick={() => {
                                        onSelectRestaurant?.(restaurant);
                                        setIsDropdownOpen(false);
                                      }}
                                      type="button"
                                    >
                                      <div className="font-semibold">{restaurant.name}</div>
                                      {restaurant.address && (
                                        <div className="text-sm text-gray-500">{restaurant.address}</div>
                                      )}
                                      {restaurant.phone && (
                                        <div className="text-xs text-gray-400">{restaurant.phone}</div>
                                      )}
                                    </button>
                                  ));
                                })()
                              )}
                    </div>
                  </div>
                )}
              </div>
            )}
      </div>
      <div className="flex items-center space-x-2">{rightSlot}</div>
    </div>
  );
}

export default PosHeader;
