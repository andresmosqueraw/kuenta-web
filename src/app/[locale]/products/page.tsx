'use client';

import type { Restaurant } from '@/components/pos/PosHeader';
import type { Category, ProductWithCategory } from '@/services/ProductServiceClient';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import PosHeader from '@/components/pos/PosHeader';
import PosSidebar from '@/components/pos/PosSidebar';
import { productServiceClient } from '@/services/ProductServiceClient';
import { clearProductCache, clearProductCacheAndNotify, getCachedCategories, getCachedProducts, isCacheValid, saveProductsToCache } from '@/utils/CacheUtils';

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<ProductWithCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductWithCategory | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    imageUrl: '',
    categoryId: '',
    description: '',
    available: true,
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);

  // Load selected restaurant from localStorage on mount
  useEffect(() => {
    const savedRestaurant = localStorage.getItem('selectedRestaurant');
    if (savedRestaurant) {
      try {
        const restaurant = JSON.parse(savedRestaurant);
        console.log('📦 [PRODUCTS] Loading selected restaurant from localStorage:', restaurant);
        setSelectedRestaurant(restaurant);
      } catch (error) {
        console.error('❌ [PRODUCTS] Error parsing saved restaurant:', error);
      }
    } else {
      console.log('⚠️ [PRODUCTS] No saved restaurant found in localStorage');
    }
  }, []);

  // Default restaurant ID - in a real app, this would come from user context
  const restaurantId = selectedRestaurant?.id || 'default-restaurant-id';

  // Debug log for selectedRestaurant changes
  useEffect(() => {
    console.log('📦 ProductsPage: selectedRestaurant changed:', selectedRestaurant?.name || 'undefined');
    console.log('📦 ProductsPage: restaurantId:', restaurantId);
  }, [selectedRestaurant, restaurantId]);

  // Debug log for loading states
  useEffect(() => {
    console.log('📦 ProductsPage: Loading states:', { loading, actionLoading, productsCount: products.length });
  }, [loading, actionLoading, products.length]);

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  const handleSelectRestaurant = (restaurant: Restaurant) => {
    console.log('📦 ProductsPage: handleSelectRestaurant called with:', restaurant.name);
    setSelectedRestaurant(restaurant);
    // Save selected restaurant to localStorage for persistence across pages
    localStorage.setItem('selectedRestaurant', JSON.stringify(restaurant));
    console.log('💾 [PRODUCTS] Saved restaurant to localStorage:', restaurant.name);
  };

  // Function to force reload data from Supabase (bypass cache)
  const forceReloadFromSupabase = async () => {
    try {
      console.log('🔄 [PRODUCTS] Force reloading from Supabase...');
      setActionLoading(true);

      // Clear cache first
      clearProductCache(restaurantId);

      // Load fresh data from Supabase
      const [freshProducts, freshCategories] = await Promise.all([
        productServiceClient.getProducts(restaurantId),
        productServiceClient.getCategories(),
      ]);

      // Update state
      setProducts(freshProducts);
      setCategories(freshCategories);

      // Save to cache
      saveProductsToCache(restaurantId, freshProducts, freshCategories);

      console.log('✅ [PRODUCTS] Force reload completed:', {
        products: freshProducts.length,
        categories: freshCategories.length,
      });
    } catch (err) {
      console.error('❌ [PRODUCTS] Error force reloading:', err);
      setError('Error al recargar los datos');
    } finally {
      setActionLoading(false);
    }
  };

  // Load products and categories from cache or Supabase
  useEffect(() => {
    const loadData = async () => {
      // Don't load if restaurantId is still default
      if (restaurantId === 'default-restaurant-id') {
        console.log('📦 ProductsPage: Skipping load - restaurant not selected yet');
        return;
      }

      // Check cache first
      console.log('🔍 ProductsPage: Checking cache for products...', {
        restaurantId,
        cacheValid: isCacheValid(restaurantId),
      });

      // Try to load from cache first
      if (isCacheValid(restaurantId)) {
        const cachedProducts = getCachedProducts(restaurantId);
        const cachedCategories = getCachedCategories(restaurantId);

        if (cachedProducts && cachedCategories) {
          console.log('📦 ProductsPage: Loading from cache...');
          setProducts(cachedProducts);
          setCategories(cachedCategories);
          setLoading(false); // Asegurar que loading se establezca en false
          console.log('✅ ProductsPage: Data loaded from cache successfully', {
            products: cachedProducts.length,
            categories: cachedCategories.length,
          });
          return;
        }
      }

      // Load from Supabase if cache is invalid or doesn't exist
      try {
        console.log('📦 ProductsPage: Loading from Supabase...');
        console.log('📦 ProductsPage: Restaurant ID:', restaurantId);
        setLoading(true);
        setError(null);

        const [productsData, categoriesData] = await Promise.all([
          productServiceClient.getProducts(restaurantId),
          productServiceClient.getCategories(),
        ]);

        // Save to cache
        saveProductsToCache(restaurantId, productsData, categoriesData);

        console.log('📦 ProductsPage: Products loaded:', productsData.length, 'products');
        console.log('📦 ProductsPage: Categories loaded:', categoriesData.length, 'categories');
        setProducts(productsData);
        setCategories(categoriesData);
      } catch (err) {
        console.error('📦 ProductsPage: Error loading data:', err);
        setError('Error al cargar los datos. Verifica la conexión a la base de datos.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [restaurantId]);

  // Auto-select first restaurant if none is selected
  useEffect(() => {
    if (!selectedRestaurant) {
      console.log('📦 ProductsPage: No restaurant selected, will wait for PosHeader to select one');
    }
  }, [selectedRestaurant]);

  const categoryOptions = useMemo(() => [
    { value: '', label: 'Todas las categorías' },
    ...categories.map(cat => ({ value: cat.id, label: cat.name })),
  ], [categories]);

  useEffect(() => {
    let list = [...products];
    if (searchTerm) {
      list = list.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
        || p.description?.toLowerCase().includes(searchTerm.toLowerCase())
        || p.categoryName?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }
    if (categoryFilter) {
      list = list.filter(p => p.categoryId === categoryFilter);
    }
    setFilteredProducts(list);
  }, [products, searchTerm, categoryFilter]);

  const formatPrice = (price: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(price);

  const handleSaveProduct = async () => {
    try {
      setActionLoading(true);

      if (editingProduct) {
        await productServiceClient.updateProduct(editingProduct.id, {
          name: formData.name,
          price: formData.price,
          imageUrl: formData.imageUrl,
          categoryId: formData.categoryId || undefined,
          description: formData.description,
          available: formData.available,
        });
      } else {
        await productServiceClient.createProduct({
          restaurantId,
          name: formData.name,
          price: formData.price,
          imageUrl: formData.imageUrl,
          categoryId: formData.categoryId || undefined,
          description: formData.description,
          available: formData.available,
        });
      }

      // Clear cache and notify other components
      clearProductCacheAndNotify(restaurantId, editingProduct ? 'update' : 'create');
      console.log('🗑️ [PRODUCTS] Cache cleared and notification sent after product update');

      // Reload products and categories from Supabase
      console.log('📡 [PRODUCTS] Reloading data from Supabase...');
      const [updatedProducts, updatedCategories] = await Promise.all([
        productServiceClient.getProducts(restaurantId),
        productServiceClient.getCategories(),
      ]);

      // Update state with fresh data from Supabase
      setProducts(updatedProducts);
      setCategories(updatedCategories);

      // Save to cache for future use
      saveProductsToCache(restaurantId, updatedProducts, updatedCategories);
      console.log('✅ [PRODUCTS] Data reloaded from Supabase:', {
        products: updatedProducts.length,
        categories: updatedCategories.length,
      });

      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving product:', err);
      setError('Error al guardar el producto');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      setActionLoading(true);
      await productServiceClient.deleteProduct(productId);

      // Clear cache and notify other components
      clearProductCacheAndNotify(restaurantId, 'delete');
      console.log('🗑️ [PRODUCTS] Cache cleared and notification sent after product deletion');

      // Reload products and categories from Supabase
      console.log('📡 [PRODUCTS] Reloading data from Supabase after deletion...');
      const [updatedProducts, updatedCategories] = await Promise.all([
        productServiceClient.getProducts(restaurantId),
        productServiceClient.getCategories(),
      ]);

      // Update state with fresh data from Supabase
      setProducts(updatedProducts);
      setCategories(updatedCategories);

      // Save to cache for future use
      saveProductsToCache(restaurantId, updatedProducts, updatedCategories);
      console.log('✅ [PRODUCTS] Data reloaded from Supabase after deletion:', {
        products: updatedProducts.length,
        categories: updatedCategories.length,
      });
    } catch (err) {
      console.error('Error deleting product:', err);
      setError('Error al eliminar el producto');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && products.length === 0) {
    return (
      <div className="text-blue-gray-800 bg-blue-gray-50 flex h-screen flex-row text-lg antialiased">
        <PosSidebar active="products" onNavigate={handleNavigate} />
        <div className="flex flex-grow">
          <div className="bg-blue-gray-50 flex h-full w-full flex-col py-4">
            <PosHeader
              selectedRestaurant={selectedRestaurant}
              onSelectRestaurant={handleSelectRestaurant}
            />
            <div className="flex flex-1 items-center justify-center">
              <div className="text-center">
                <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-cyan-500"></div>
                <p className="text-gray-600">Cargando productos...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-blue-gray-800 bg-blue-gray-50 flex h-screen flex-row text-lg antialiased">
      <PosSidebar active="products" onNavigate={handleNavigate} />
      <div className="flex flex-grow">
        <div className="bg-blue-gray-50 flex h-full w-full flex-col py-4">
          <PosHeader
            selectedRestaurant={selectedRestaurant}
            onSelectRestaurant={handleSelectRestaurant}
          />

          {error && (
            <div className="mx-6 mb-4 rounded-lg border border-red-400 bg-red-100 p-4 text-red-700">
              {error}
            </div>
          )}

          {actionLoading && (
            <div className="mx-6 mb-4 rounded-lg border border-blue-400 bg-blue-100 p-4 text-blue-700">
              <div className="flex items-center">
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-blue-600"></div>
                Procesando acción...
              </div>
            </div>
          )}

          <div className="mt-4 flex-1 overflow-hidden">
            <div className="flex h-full flex-col overflow-hidden">
              <div className="mb-6 px-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="mb-2 text-3xl font-bold text-gray-800">Gestión de Productos</h2>
                    <p className="text-gray-600">Administra el catálogo de productos del restaurante</p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      className="rounded-lg bg-gray-500 px-4 py-3 text-white transition-colors hover:bg-gray-600 disabled:opacity-50"
                      onClick={forceReloadFromSupabase}
                      disabled={actionLoading}
                      title="Recargar datos desde Supabase"
                    >
                      🔄 Recargar
                    </button>
                    <button
                      className="rounded-lg bg-cyan-500 px-6 py-3 text-white transition-colors hover:bg-cyan-600 disabled:opacity-50"
                      onClick={() => {
                        setEditingProduct(null);
                        setFormData({
                          name: '',
                          price: 0,
                          imageUrl: '',
                          categoryId: '',
                          description: '',
                          available: true,
                        });
                        setIsModalOpen(true);
                      }}
                      disabled={actionLoading}
                    >
                      Nuevo Producto
                    </button>
                  </div>
                </div>
              </div>

              <div className="mb-6 px-6">
                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <input className="w-full rounded-lg border border-gray-300 px-4 py-3" placeholder="Buscar productos..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    <select className="w-full rounded-lg border border-gray-300 px-4 py-3" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                      {categoryOptions.map(c => (<option key={c.value} value={c.value}>{c.label}</option>))}
                    </select>
                    <button
                      className="rounded-lg bg-gray-200 px-6 py-3 text-gray-700"
                      onClick={() => {
                        setSearchTerm('');
                        setCategoryFilter('');
                      }}
                    >
                      Limpiar Filtros
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-hidden px-6 pb-6">
                <div className="h-full overflow-y-auto rounded-2xl bg-white shadow-lg">
                  {filteredProducts.length === 0
                    ? (
                        <div className="flex h-64 items-center justify-center">
                          <div className="text-center text-gray-500">
                            <div className="mx-auto mb-4 h-16 w-16 text-gray-300">📦</div>
                            <p className="text-xl">No se encontraron productos</p>
                          </div>
                        </div>
                      )
                    : (
                        <div className="grid min-h-full grid-cols-1 gap-6 p-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                          {filteredProducts.map(product => (
                            <div className="rounded-xl bg-gray-50 p-4 transition-shadow hover:shadow-lg" key={product.id}>
                              <div className="relative mb-4">
                                <img
                                  alt={product.name}
                                  className="h-32 w-full rounded-lg object-cover"
                                  src={product.imageUrl || '/assets/images/placeholder.jpg'}
                                  onError={(e) => {
                                    e.currentTarget.src = '/assets/images/placeholder.jpg';
                                  }}
                                />
                                <div className="absolute top-2 right-2">
                                  <span className={`rounded-full px-2 py-1 text-xs font-medium ${product.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {product.available ? 'Disponible' : 'No disponible'}
                                  </span>
                                </div>
                              </div>
                              <div className="mb-4">
                                <h3 className="mb-1 line-clamp-2 text-lg font-semibold">{product.name}</h3>
                                <p className="text-xl font-bold text-cyan-600">{formatPrice(product.price)}</p>
                                <p className="text-sm text-gray-500 capitalize">{product.categoryName || 'Sin categoría'}</p>
                                {product.description && (
                                  <p className="mt-1 line-clamp-2 text-sm text-gray-600">{product.description}</p>
                                )}
                              </div>
                              <div className="flex gap-2">
                                <button
                                  className="flex-1 rounded-lg bg-blue-500 px-3 py-2 text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
                                  onClick={() => {
                                    setEditingProduct(product);
                                    setFormData({
                                      name: product.name,
                                      price: product.price,
                                      imageUrl: product.imageUrl || '',
                                      categoryId: product.categoryId || '',
                                      description: product.description || '',
                                      available: product.available,
                                    });
                                    setIsModalOpen(true);
                                  }}
                                  disabled={actionLoading}
                                >
                                  {actionLoading ? '⏳' : '✏️'}
                                  {' '}
                                  Editar
                                </button>
                                <button
                                  className="flex-1 rounded-lg bg-red-500 px-3 py-2 text-white transition-colors hover:bg-red-600 disabled:opacity-50"
                                  onClick={() => handleDeleteProduct(product.id)}
                                  disabled={actionLoading}
                                >
                                  {actionLoading ? '⏳' : '🗑️'}
                                  {' '}
                                  Eliminar
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="bg-opacity-20 fixed inset-0 z-50 flex items-center justify-center bg-white">
          <div className="mx-4 w-full max-w-md rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-800">{editingProduct ? 'Editar Producto' : 'Nuevo Producto'}</h2>
              <button className="text-gray-400 transition-colors hover:text-gray-600" onClick={() => setIsModalOpen(false)} type="button">✕</button>
            </div>
            <div className="space-y-4 p-6">
              <div>
                <label htmlFor="product-name" className="mb-2 block text-sm font-medium text-gray-700">Nombre del Producto</label>
                <input
                  id="product-name"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  value={formData.name}
                  onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label htmlFor="product-price" className="mb-2 block text-sm font-medium text-gray-700">Precio</label>
                <input
                  id="product-price"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={e => setFormData(p => ({ ...p, price: Number(e.target.value) }))}
                  required
                />
              </div>
              <div>
                <label htmlFor="product-image" className="mb-2 block text-sm font-medium text-gray-700">Imagen (URL)</label>
                <input
                  id="product-image"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  value={formData.imageUrl}
                  onChange={e => setFormData(p => ({ ...p, imageUrl: e.target.value }))}
                  placeholder="https://ejemplo.com/imagen.jpg"
                />
              </div>
              <div>
                <label htmlFor="product-category" className="mb-2 block text-sm font-medium text-gray-700">Categoría</label>
                <select
                  id="product-category"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  value={formData.categoryId}
                  onChange={e => setFormData(p => ({ ...p, categoryId: e.target.value }))}
                >
                  <option value="">Seleccionar categoría</option>
                  {categories.map(c => (<option key={c.id} value={c.id}>{c.name}</option>))}
                </select>
              </div>
              <div>
                <label htmlFor="product-description" className="mb-2 block text-sm font-medium text-gray-700">Descripción</label>
                <textarea
                  id="product-description"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  value={formData.description}
                  onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                  rows={3}
                  placeholder="Descripción del producto..."
                />
              </div>
              <div className="flex items-center">
                <input
                  id="product-available"
                  className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                  type="checkbox"
                  checked={formData.available}
                  onChange={e => setFormData(p => ({ ...p, available: e.target.checked }))}
                />
                <label htmlFor="product-available" className="ml-2 text-sm text-gray-700">Producto disponible</label>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-gray-200 p-6">
              <button
                className="px-4 py-2 text-gray-600 transition-colors hover:text-gray-800"
                onClick={() => setIsModalOpen(false)}
                type="button"
                disabled={actionLoading}
              >
                Cancelar
              </button>
              <button
                className="rounded-lg bg-cyan-500 px-6 py-2 text-white transition-colors hover:bg-cyan-600 disabled:opacity-50"
                onClick={handleSaveProduct}
                type="button"
                disabled={actionLoading || !formData.name || formData.price <= 0}
              >
                {actionLoading ? 'Guardando...' : (editingProduct ? 'Actualizar' : 'Guardar')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
