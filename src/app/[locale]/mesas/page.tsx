'use client';
import type { Restaurant } from '@/components/pos/PosHeader';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import PosHeader from '@/components/pos/PosHeader';
import PosSidebar from '@/components/pos/PosSidebar';
import { globalCache } from '@/utils/GlobalCache';

export default function MesasPage() {
  const router = useRouter();
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [tablesWithCart, setTablesWithCart] = useState<Set<string>>(new Set());

  // Load selected restaurant from localStorage on mount
  useEffect(() => {
    const savedRestaurant = localStorage.getItem('selectedRestaurant');
    if (savedRestaurant) {
      try {
        const restaurant = JSON.parse(savedRestaurant);
        console.log('🏪 [MESAS] Loading selected restaurant from localStorage:', restaurant);
        setSelectedRestaurant(restaurant);
      } catch (error) {
        console.error('❌ [MESAS] Error parsing saved restaurant:', error);
      }
    } else {
      console.log('⚠️ [MESAS] No saved restaurant found in localStorage');
    }
  }, []);

  const tables = useMemo(() => Array.from({ length: 20 }, (_, i) => ({
    id: `1_${i + 1}`,
    name: String(i + 1),
    occupied: false,
  })), []);

  const deliveries = useMemo(() => Array.from({ length: 10 }, (_, i) => ({
    id: `delivery_1_${i + 1}`,
    name: String(i + 1),
    occupied: false,
  })), []);

  // Función para verificar si una mesa tiene productos en el carrito
  const checkTableCart = (tableId: string) => {
    if (!selectedRestaurant || selectedRestaurant.id === 'default-restaurant-id') {
      console.log(`⚠️ [MESAS] No hay restaurante seleccionado para mesa ${tableId}`);
      return false;
    }

    try {
      const cartKey = `cart_${selectedRestaurant.id}_${tableId}`;
      const cartData = localStorage.getItem(cartKey);
      console.log(`🔍 [MESAS] Verificando carrito para mesa ${tableId} del restaurante ${selectedRestaurant.name}:`, cartData);
      if (cartData) {
        const parsed = JSON.parse(cartData);
        const hasItems = parsed && parsed.length > 0;
        console.log(`📦 [MESAS] Mesa ${tableId} tiene ${parsed?.length || 0} productos:`, hasItems);
        return hasItems;
      }
      return false;
    } catch (e) {
      console.error(`❌ [MESAS] Error al verificar carrito de mesa ${tableId}:`, e);
      return false;
    }
  };

  // Función para actualizar el estado de las mesas con carrito
  const updateTablesWithCart = () => {
    console.log('🔄 [MESAS] Actualizando estado de mesas con carrito...');
    const tablesWithItems = new Set<string>();

    // Verificar mesas normales
    tables.forEach((table) => {
      if (checkTableCart(table.id)) {
        tablesWithItems.add(table.id);
        console.log(`✅ [MESAS] Mesa ${table.id} tiene productos`);
      }
    });

    // Verificar domicilios
    deliveries.forEach((delivery) => {
      if (checkTableCart(delivery.id)) {
        tablesWithItems.add(delivery.id);
        console.log(`✅ [MESAS] Domicilio ${delivery.id} tiene productos`);
      }
    });

    console.log('📊 [MESAS] Mesas con productos:', Array.from(tablesWithItems));
    setTablesWithCart(tablesWithItems);
  };

  // Efecto para verificar carritos al cargar la página y cuando cambie el restaurante
  useEffect(() => {
    updateTablesWithCart();

    // Escuchar cambios en localStorage
    const handleStorageChange = () => {
      updateTablesWithCart();
    };

    window.addEventListener('storage', handleStorageChange);

    // También escuchar eventos personalizados de cambio de carrito
    const handleCartChange = () => {
      updateTablesWithCart();
    };

    window.addEventListener('cartChanged', handleCartChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('cartChanged', handleCartChange);
    };
  }, [tables, deliveries, selectedRestaurant]);

  const handleSelect = (tableId: string) => {
    router.push(`/pos/${tableId}`);
  };

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  const handleSelectRestaurant = (restaurant: Restaurant) => {
    console.log('🏪 [MESAS] Selecting restaurant:', restaurant);
    setSelectedRestaurant(restaurant);
    // Save selected restaurant to localStorage for persistence across pages
    localStorage.setItem('selectedRestaurant', JSON.stringify(restaurant));
    console.log('💾 [MESAS] Saved restaurant to localStorage:', restaurant.name);
  };

  const handleClearAll = () => {
    console.log('🗑️ [MESAS] Clearing all cache and localStorage...');

    try {
      // Clear global cache first
      globalCache.clearAllCaches();
      console.log('✅ [MESAS] Global cache cleared');

      // Clear all localStorage items
      localStorage.clear();
      console.log('✅ [MESAS] localStorage cleared');

      // Clear sessionStorage as well
      sessionStorage.clear();
      console.log('✅ [MESAS] sessionStorage cleared');

      // Show confirmation message
      // eslint-disable-next-line no-alert
      alert('🧹 Todo el cache y datos han sido limpiados. La página se reiniciará.');

      // Reload the page
      window.location.reload();
    } catch (error) {
      console.error('❌ [MESAS] Error clearing cache:', error);
      // eslint-disable-next-line no-alert
      alert('⚠️ Error al limpiar algunos datos, pero se procederá con la limpieza básica.');

      // Fallback: clear localStorage and sessionStorage even if global cache fails
      localStorage.clear();
      sessionStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="text-blue-gray-800 bg-blue-gray-50 flex h-screen flex-row text-lg antialiased">
      <PosSidebar active="mesas" onNavigate={handleNavigate} />

      <div className="flex flex-grow">
        <div className="bg-blue-gray-50 flex h-full w-full flex-col py-4">
          <PosHeader
            selectedRestaurant={selectedRestaurant}
            onSelectRestaurant={handleSelectRestaurant}
          />

          {/* Botón de Limpiar Todo */}
          <div className="flex justify-center px-3 py-2">
            <button
              type="button"
              onClick={handleClearAll}
              className="rounded-lg bg-red-600 px-4 py-2 text-white shadow-md transition-colors hover:bg-red-700 focus:ring-2 focus:ring-red-400 focus:outline-none"
              title="Limpiar todo el cache, localStorage y reiniciar la página"
            >
              🧹 Limpiar Todo
            </button>
          </div>

          <div className="flex flex-1 gap-6 px-3">
            <div className="flex-1">
              <h2 className="mb-4 text-center text-2xl font-semibold">Gestión de Mesas</h2>
              <div className="grid grid-cols-4 gap-3">
                {tables.map((table) => {
                  const hasCartItems = tablesWithCart.has(table.id);
                  return (
                    <button
                      className={`rounded-2xl p-4 text-left shadow transition-colors focus:ring-2 focus:ring-cyan-400 focus:outline-none ${
                        hasCartItems
                          ? 'bg-red-500 text-white hover:bg-red-600'
                          : table.occupied
                            ? 'bg-rose-500 text-white hover:bg-rose-600'
                            : 'bg-emerald-500 text-white hover:bg-emerald-600'
                      }`}
                      key={table.id}
                      onClick={() => handleSelect(table.id)}
                      title={hasCartItems ? `Mesa ${table.name} - Productos pendientes` : `Abrir ${table.name}`}
                    >
                      <div className="text-4xl font-bold">{table.name}</div>
                      {hasCartItems && (
                        <div className="mt-1 text-sm font-medium">Pendiente</div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mx-3 w-1 bg-black" />

            <div className="flex-1">
              <h2 className="mb-4 text-center text-2xl font-semibold">Gestión de Domicilios</h2>
              <div className="grid grid-cols-4 gap-3">
                {deliveries.map((delivery) => {
                  const hasCartItems = tablesWithCart.has(delivery.id);
                  return (
                    <button
                      className={`rounded-2xl p-4 text-left shadow transition-colors focus:ring-2 focus:ring-cyan-400 focus:outline-none ${
                        hasCartItems
                          ? 'bg-red-500 text-white hover:bg-red-600'
                          : delivery.occupied
                            ? 'bg-rose-500 text-white hover:bg-rose-600'
                            : 'bg-emerald-500 text-white hover:bg-emerald-600'
                      }`}
                      key={delivery.id}
                      onClick={() => handleSelect(delivery.id)}
                      title={hasCartItems ? `Domicilio ${delivery.name} - Productos pendientes` : `Abrir ${delivery.name}`}
                    >
                      <div className="text-4xl font-bold">{delivery.name}</div>
                      {hasCartItems && (
                        <div className="mt-1 text-sm font-medium">Pendiente</div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
