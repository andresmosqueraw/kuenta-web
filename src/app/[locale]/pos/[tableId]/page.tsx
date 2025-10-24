'use client';
import type { Restaurant } from '@/components/pos/PosHeader';
import type { Category, ProductWithCategory } from '@/services/ProductServiceClient';
import {
  Minus,
  Package,
  Plus,
  Receipt,
  Search,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import PosHeader from '@/components/pos/PosHeader';
import PosSidebar from '@/components/pos/PosSidebar';
import { productServiceClient } from '@/services/ProductServiceClient';
import { saleServiceClient } from '@/services/SaleServiceClient';
import { getCachedCategories, getCachedProducts, isCacheValid, saveProductsToCache } from '@/utils/CacheUtils';
import { globalCache } from '@/utils/GlobalCache';

type PosTablePageProps = {
  params: Promise<{ locale: string; tableId: string }>;
};

type CartItem = {
  productId: string;
  name: string;
  price: number;
  qty: number;
  image: string;
  option?: string;
};

export default function PosTablePage(props: PosTablePageProps) {
  const router = useRouter();

  // Get table ID from URL params
  const [tableId, setTableId] = useState<string>('');
  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<ProductWithCategory[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Load selected restaurant from localStorage on mount
  useEffect(() => {
    console.log('🚀 [POS] ===== INICIANDO CARGA DE RESTAURANTE =====');
    const savedRestaurant = localStorage.getItem('selectedRestaurant');
    console.log('🔍 [POS] Saved restaurant from localStorage:', savedRestaurant);

    if (savedRestaurant) {
      try {
        const restaurant = JSON.parse(savedRestaurant);
        console.log('🏪 [POS] Loading selected restaurant from localStorage:', restaurant);
        console.log('🏪 [POS] Restaurant details:', {
          id: restaurant.id,
          name: restaurant.name,
          address: restaurant.address,
        });
        setSelectedRestaurant(restaurant);
        console.log('✅ [POS] Restaurant set in state successfully');
      } catch (error) {
        console.error('❌ [POS] Error parsing saved restaurant:', error);
      }
    } else {
      console.log('⚠️ [POS] No saved restaurant found in localStorage');
    }
    console.log('🏁 [POS] Setting isInitializing to false');
    setIsInitializing(false);
    console.log('🏁 [POS] ===== FIN CARGA DE RESTAURANTE =====');
  }, []);

  // Payment states
  const [cash, setCash] = useState(0);
  const [change, setChange] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('EFECTIVO');

  const moneys = [2000, 5000, 10000, 20000, 50000, 100000];
  const paymentMethods = ['EFECTIVO', 'NEQUI', 'BANCOLOMBIA', 'DAVIPLATA'];

  // Default restaurant ID - in a real app, this would come from user context
  const restaurantId = selectedRestaurant?.id || 'default-restaurant-id';

  // Debug log for restaurant ID
  console.log('🏪 [POS] Current restaurant ID:', restaurantId, 'Selected restaurant:', selectedRestaurant?.name);
  console.log('🏪 [POS] State details:', {
    isInitializing,
    restaurantId,
    selectedRestaurant: selectedRestaurant?.name,
    selectedRestaurantId: selectedRestaurant?.id,
    tableId,
  });

  useEffect(() => {
    props.params.then(({ tableId: id }) => {
      setTableId(id);
    });
  }, [props.params]);

  // Force reload when selectedRestaurant changes
  useEffect(() => {
    console.log('🔄 [POS] ===== SELECTED RESTAURANT CHANGED =====');
    console.log('🔄 [POS] Selected restaurant changed:', selectedRestaurant?.name);
    console.log('🔄 [POS] Restaurant details:', {
      id: selectedRestaurant?.id,
      name: selectedRestaurant?.name,
      address: selectedRestaurant?.address,
    });
    if (selectedRestaurant) {
      console.log('🔄 [POS] Forcing product reload for restaurant:', selectedRestaurant.name);
      console.log('🔄 [POS] Restaurant ID for reload:', selectedRestaurant.id);
    } else {
      console.log('⚠️ [POS] No restaurant selected yet');
    }
    console.log('🔄 [POS] ===== END SELECTED RESTAURANT CHANGED =====');
  }, [selectedRestaurant]);

  // Load products and categories
  useEffect(() => {
    console.log('🛒 [POS] ===== INICIANDO CARGA DE PRODUCTOS =====');
    console.log('🛒 [POS] useEffect triggered with dependencies:', {
      isInitializing,
      restaurantId,
      selectedRestaurant: selectedRestaurant?.name,
      tableId,
    });

    const loadData = async () => {
      console.log('🛒 [POS] loadData function called');
      console.log('🛒 [POS] Checking conditions:', {
        isInitializing,
        restaurantId,
        selectedRestaurant: selectedRestaurant?.name,
        isDefaultRestaurant: restaurantId === 'default-restaurant-id',
        hasSelectedRestaurant: !!selectedRestaurant,
      });

      // Don't load if still initializing or if restaurantId is still default or if selectedRestaurant is not loaded yet
      if (isInitializing || restaurantId === 'default-restaurant-id' || !selectedRestaurant) {
        console.log('🛒 PosTablePage: Skipping load - not ready yet', {
          isInitializing,
          restaurantId,
          selectedRestaurant: selectedRestaurant?.name,
        });
        console.log('🛒 [POS] ===== SKIPPING LOAD - NOT READY =====');
        return;
      }

      console.log('✅ [POS] All conditions met, proceeding with load');

      // Check global cache first
      console.log('🔍 [POS] Checking global cache for products...', {
        restaurantId,
      });

      const cachedData = globalCache.getCachedData(restaurantId);
      console.log('🔍 [POS] Global cache result:', {
        hasCachedData: !!cachedData,
        productsCount: cachedData?.products?.length || 0,
        categoriesCount: cachedData?.categories?.length || 0,
      });

      if (cachedData) {
        console.log('📦 [POS] Loading from global cache...');
        console.log('📦 [POS] Cached data details:', {
          products: cachedData.products.length,
          categories: cachedData.categories.length,
          firstProduct: cachedData.products[0]?.name || 'No products',
        });
        setProducts(cachedData.products);
        setCategories(cachedData.categories);
        setFilteredProducts(cachedData.products);
        setLoading(false); // IMPORTANTE: Poner loading en false
        console.log('🏁 [POS] Setting loading to false (global cache)');
        console.log('✅ [POS] Data loaded from global cache successfully', {
          products: cachedData.products.length,
          categories: cachedData.categories.length,
        });
        console.log('🛒 [POS] ===== END LOAD FROM GLOBAL CACHE =====');
        return;
      }

      console.log('⚠️ [POS] No global cache data found, checking localStorage...');

      // Fallback to localStorage cache
      console.log('🔍 [POS] Checking localStorage cache...', {
        restaurantId,
        cacheValid: isCacheValid(restaurantId),
      });

      if (isCacheValid(restaurantId)) {
        console.log('✅ [POS] localStorage cache is valid, getting data...');
        const cachedProducts = getCachedProducts(restaurantId);
        const cachedCategories = getCachedCategories(restaurantId);

        console.log('🔍 [POS] localStorage cache data:', {
          hasProducts: !!cachedProducts,
          hasCategories: !!cachedCategories,
          productsCount: cachedProducts?.length || 0,
          categoriesCount: cachedCategories?.length || 0,
        });

        if (cachedProducts && cachedCategories) {
          console.log('📦 [POS] Loading from localStorage cache...');
          console.log('📦 [POS] localStorage data details:', {
            products: cachedProducts.length,
            categories: cachedCategories.length,
            firstProduct: cachedProducts[0]?.name || 'No products',
          });
          setProducts(cachedProducts);
          setCategories(cachedCategories);
          setFilteredProducts(cachedProducts);
          setLoading(false); // IMPORTANTE: Poner loading en false
          console.log('🏁 [POS] Setting loading to false (localStorage cache)');
          console.log('✅ [POS] Data loaded from localStorage cache successfully', {
            products: cachedProducts.length,
            categories: cachedCategories.length,
          });
          console.log('🛒 [POS] ===== END LOAD FROM LOCALSTORAGE CACHE =====');
          return;
        } else {
          console.log('⚠️ [POS] localStorage cache data incomplete');
        }
      } else {
        console.log('⚠️ [POS] localStorage cache is invalid or expired');
      }

      // Load from Supabase if cache is invalid or doesn't exist
      try {
        console.log('🛒 [POS] ===== LOADING FROM SUPABASE =====');
        console.log('🛒 [POS] Loading from Supabase...');
        console.log('🛒 [POS] Restaurant ID:', restaurantId);
        setLoading(true);
        setError(null);

        console.log('🔄 [POS] Calling productServiceClient.getAvailableProducts...');
        const [productsData, categoriesData] = await Promise.all([
          productServiceClient.getAvailableProducts(restaurantId),
          productServiceClient.getCategories(),
        ]);

        console.log('📦 [POS] Supabase data received:', {
          products: productsData.length,
          categories: categoriesData.length,
          firstProduct: productsData[0]?.name || 'No products',
        });

        // Save to both caches
        console.log('💾 [POS] Saving to localStorage cache...');
        saveProductsToCache(restaurantId, productsData, categoriesData);

        // Also update global cache
        console.log('💾 [POS] Updating global cache...');
        globalCache.clearRestaurantCache(restaurantId);
        await globalCache.preloadRestaurantData(restaurantId);

        console.log('🛒 [POS] Available products loaded:', productsData.length, 'products');
        console.log('🛒 [POS] Categories loaded:', categoriesData.length, 'categories');
        setProducts(productsData);
        setCategories(categoriesData);
        setFilteredProducts(productsData);
        console.log('✅ [POS] Products set in state successfully');
        console.log('🛒 [POS] ===== END LOAD FROM SUPABASE =====');
      } catch (err) {
        console.error('❌ [POS] Error loading data:', err);
        setError('Error al cargar los productos. Verifica la conexión a la base de datos.');
      } finally {
        console.log('🏁 [POS] Setting loading to false');
        setLoading(false);
      }
    };

    console.log('🔄 [POS] Calling loadData function...');
    loadData();
    console.log('🏁 [POS] ===== END PRODUCT LOADING USEEFFECT =====');
  }, [restaurantId, selectedRestaurant, isInitializing]);

  // Filter products based on search and category
  useEffect(() => {
    console.log('🔍 [POS] ===== FILTERING PRODUCTS =====');
    console.log('🔍 [POS] Products to filter:', {
      totalProducts: products.length,
      searchTerm,
      selectedCategory,
      firstProduct: products[0]?.name || 'No products',
    });

    let filtered = [...products];

    if (searchTerm) {
      console.log('🔍 [POS] Filtering by search term:', searchTerm);
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
        || product.description?.toLowerCase().includes(searchTerm.toLowerCase())
        || product.categoryName?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
      console.log('🔍 [POS] Products after search filter:', filtered.length);
    }

    if (selectedCategory) {
      console.log('🔍 [POS] Filtering by category:', selectedCategory);
      filtered = filtered.filter(product => product.categoryId === selectedCategory);
      console.log('🔍 [POS] Products after category filter:', filtered.length);
    }

    console.log('🔍 [POS] Final filtered products:', filtered.length);
    setFilteredProducts(filtered);
    console.log('🔍 [POS] ===== END FILTERING PRODUCTS =====');
  }, [products, searchTerm, selectedCategory]);

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.qty * item.price, 0);
  };

  const updateChange = () => {
    setChange(cash - getTotalPrice());
  };

  // Update change when cash or cart changes
  useEffect(() => {
    updateChange();
  }, [cart, cash]);

  // Listen for product changes from other components
  useEffect(() => {
    const handleProductChange = (event: CustomEvent) => {
      const { restaurantId: changedRestaurantId, action } = event.detail;

      // Only reload if the change is for the current restaurant
      if (changedRestaurantId === restaurantId) {
        console.log('🔄 [POS] Product change detected:', { action, restaurantId: changedRestaurantId });

        // Clear cache and reload products
        const loadData = async () => {
          try {
            console.log('🔄 [POS] Reloading products due to external change...');
            setLoading(true);
            setError(null);

            const [productsData, categoriesData] = await Promise.all([
              productServiceClient.getAvailableProducts(restaurantId),
              productServiceClient.getCategories(),
            ]);

            // Update caches
            saveProductsToCache(restaurantId, productsData, categoriesData);
            globalCache.clearRestaurantCache(restaurantId);
            await globalCache.preloadRestaurantData(restaurantId);

            setProducts(productsData);
            setCategories(categoriesData);
            setFilteredProducts(productsData);

            console.log('✅ [POS] Products reloaded due to external change:', productsData.length);
          } catch (err) {
            console.error('❌ [POS] Error reloading products:', err);
            setError('Error al recargar los productos');
          } finally {
            setLoading(false);
          }
        };

        loadData();
      }
    };

    // Listen for custom events
    window.addEventListener('productChange', handleProductChange as EventListener);

    // Also check localStorage for cross-tab notifications
    const checkForNotifications = () => {
      const notification = localStorage.getItem('productChangeNotification');
      if (notification) {
        try {
          const { restaurantId: changedRestaurantId, action } = JSON.parse(notification);
          if (changedRestaurantId === restaurantId) {
            console.log('🔄 [POS] Cross-tab product change detected:', { action, restaurantId: changedRestaurantId });
            handleProductChange({ detail: { restaurantId: changedRestaurantId, action } } as CustomEvent);
            // Clear the notification to avoid duplicate processing
            localStorage.removeItem('productChangeNotification');
          }
        } catch (err) {
          console.warn('⚠️ [POS] Error parsing product change notification:', err);
        }
      }
    };

    // Check for notifications on mount
    checkForNotifications();

    // Set up interval to check for cross-tab notifications
    const interval = setInterval(checkForNotifications, 1000);

    return () => {
      window.removeEventListener('productChange', handleProductChange as EventListener);
      clearInterval(interval);
    };
  }, [restaurantId]);

  // Cargar carrito desde localStorage al montar el componente
  useEffect(() => {
    if (!restaurantId || restaurantId === 'default-restaurant-id') {
      console.log('⚠️ [POS] No hay restaurante seleccionado, no se puede cargar carrito');
      return;
    }

    const cartKey = `cart_${restaurantId}_${tableId}`;
    console.log('🛒 [POS] Cargando carrito desde localStorage para mesa:', tableId, 'restaurante:', restaurantId);
    try {
      const savedCart = localStorage.getItem(cartKey);
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        console.log('🛒 [POS] Carrito cargado desde localStorage:', parsedCart);
        setCart(parsedCart);
      }
    } catch (error) {
      console.error('❌ [POS] Error al cargar carrito desde localStorage:', error);
    }
  }, [tableId, restaurantId]);

  // Guardar carrito en localStorage cuando cambie
  useEffect(() => {
    if (!restaurantId || restaurantId === 'default-restaurant-id') {
      console.log('⚠️ [POS] No hay restaurante seleccionado, no se puede guardar carrito');
      return;
    }

    const cartKey = `cart_${restaurantId}_${tableId}`;
    console.log('💾 [POS] Guardando carrito en localStorage para mesa:', tableId, 'restaurante:', restaurantId, 'Carrito:', cart);
    try {
      if (cart.length > 0) {
        localStorage.setItem(cartKey, JSON.stringify(cart));
        console.log('✅ [POS] Carrito guardado en localStorage');
      } else {
        localStorage.removeItem(cartKey);
        console.log('🗑️ [POS] Carrito eliminado de localStorage (vacío)');
      }
    } catch (error) {
      console.error('❌ [POS] Error al guardar carrito en localStorage:', error);
    }
  }, [cart, tableId, restaurantId]);

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  const handleBack = () => {
    router.push('/mesas');
  };

  const handleSelectRestaurant = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
  };

  const numberFormat = (number: number) => {
    return (number || 0)
      .toString()
      .replace(/^0|\./g, '')
      .replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
  };

  const priceFormat = (number: number) => {
    return number ? `$ ${numberFormat(number)}` : `$ 0`;
  };

  const beep = () => {
    // Simple beep sound using Web Audio API
    try {
      const audioContext = new (
        window.AudioContext || (window as any).webkitAudioContext
      )();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.1,
      );

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch {
      console.log('Audio not supported');
    }
  };

  const clearSound = () => {
    // Different sound for clear action
    try {
      const audioContext = new (
        window.AudioContext || (window as any).webkitAudioContext
      )();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 400;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.15,
      );

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.15);
    } catch {
      console.log('Audio not supported');
    }
  };

  const addToCart = (product: ProductWithCategory) => {
    const index = cart.findIndex(item => item.productId === product.id);
    if (index === -1) {
      // Ensure we have a valid image URL
      const productImage = product.imageUrl && product.imageUrl !== 'null' && product.imageUrl !== 'undefined'
        ? product.imageUrl
        : '/assets/images/placeholder.jpg';

      setCart(prev => [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          qty: 1,
          image: productImage,
        },
      ]);
    } else {
      setCart(prev =>
        prev.map((item, i) =>
          i === index ? { ...item, qty: item.qty + 1 } : item,
        ),
      );
    }
    beep();

    // Emitir evento para notificar cambio en el carrito
    window.dispatchEvent(new CustomEvent('cartChanged', {
      detail: { tableId },
    }));
  };

  const addQty = (item: CartItem, qty: number) => {
    const index = cart.findIndex(i => i.productId === item.productId);
    if (index === -1) {
      return;
    }

    const afterAdd = item.qty + qty;
    if (afterAdd === 0) {
      setCart(prev => prev.filter((_, i) => i !== index));
      clearSound();
    } else {
      setCart(prev =>
        prev.map((cartItem, i) =>
          i === index ? { ...cartItem, qty: afterAdd } : cartItem,
        ),
      );
      beep();
    }

    // Emitir evento para notificar cambio en el carrito
    window.dispatchEvent(new CustomEvent('cartChanged', {
      detail: { tableId },
    }));
  };

  const clearCart = () => {
    setCash(0);
    setCart([]);
    clearSound();

    // Emitir evento para notificar cambio en el carrito
    window.dispatchEvent(new CustomEvent('cartChanged', {
      detail: { tableId },
    }));
  };

  const getItemsCount = () => {
    return cart.reduce((count, item) => count + item.qty, 0);
  };

  const submitable = () => {
    return change >= 0 && cart.length > 0;
  };

  const addCash = (amount: number) => {
    setCash(prev => (prev || 0) + amount);
    beep();
  };

  const updateCash = (value: string) => {
    const numValue = Number.parseFloat(value.replace(/\D+/g, '')) || 0;
    setCash(numValue);
  };

  const submit = async () => {
    console.log('🚀 [POS] ===== INICIANDO PROCESAMIENTO DE PAGO =====');

    if (!selectedRestaurant) {
      console.error('❌ [POS] No hay restaurante seleccionado para procesar el pago');
      return;
    }

    if (cart.length === 0) {
      console.error('❌ [POS] No hay productos en el carrito para procesar');
      return;
    }

    console.log('💳 [POS] Procesando pago...', {
      restaurant: selectedRestaurant.name,
      restaurantId: selectedRestaurant.id,
      tableId,
      tableIdType: typeof tableId,
      cartItems: cart.length,
      total: getTotalPrice(),
      cash,
      change,
      paymentMethod,
    });

    console.log('📦 [POS] Detalles del carrito:', cart.map(item => ({
      productId: item.productId,
      name: item.name,
      price: item.price,
      qty: item.qty,
      subtotal: item.qty * item.price,
    })));

    try {
      // Generar número de recibo único
      const receiptNumber = `POS-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
      console.log('🧾 [POS] Número de recibo generado:', receiptNumber);

      // Determinar el tipo de venta basado en el tableId
      const saleType = tableId?.startsWith('delivery_') ? 'DOMICILIO' : 'MESA';
      console.log('🏷️ [POS] Tipo de venta determinado:', saleType, 'para tableId:', tableId);

      // Crear la venta
      const saleData = {
        restaurant_id: selectedRestaurant.id,
        receipt_number: receiptNumber,
        table_id: null, // Enviar null en lugar del string
        customer_name: null,
        customer_phone: null,
        sale_type: saleType,
        payment_method: paymentMethod,
        subtotal: getTotalPrice(),
        tax_amount: 0, // Por ahora sin impuestos
        discount_amount: 0, // Por ahora sin descuentos
        total_amount: getTotalPrice(),
        cash_received: cash,
        change_given: change,
        status: 'completed',
        notes: null,
      };

      console.log('🛒 [POS] Datos de venta a enviar a Supabase:', {
        ...saleData,
        table_id_type: typeof saleData.table_id,
        table_id_value: saleData.table_id,
      });

      console.log('🔄 [POS] Llamando a saleServiceClient.createSale...');
      const sale = await saleServiceClient.createSale(saleData);
      console.log('✅ [POS] Venta creada exitosamente:', {
        saleId: sale.id,
        receiptNumber: sale.receipt_number,
        tableId: sale.table_id,
        total: sale.total_amount,
      });

      // Crear los items de la venta
      const saleItems = cart.map(item => ({
        sale_id: sale.id,
        product_id: item.productId,
        product_name: item.name,
        product_price: item.price,
        quantity: item.qty,
        subtotal: item.qty * item.price,
        notes: null,
      }));

      console.log('🛒 [POS] Items de venta a crear:', saleItems.map(item => ({
        sale_id: item.sale_id,
        product_name: item.product_name,
        quantity: item.quantity,
        subtotal: item.subtotal,
      })));

      console.log('🔄 [POS] Llamando a saleServiceClient.createSaleItems...');
      const createdItems = await saleServiceClient.createSaleItems(saleItems);
      console.log('✅ [POS] Items de venta creados exitosamente:', {
        count: createdItems.length,
        items: createdItems.map(item => ({
          id: item.id,
          product_name: item.product_name,
          quantity: item.quantity,
        })),
      });

      // Limpiar el carrito y el localStorage
      console.log('🧹 [POS] Limpiando carrito y estados...');
      setCart([]);
      setCash(0);
      setChange(0);

      // Limpiar el localStorage
      if (selectedRestaurant && tableId) {
        const cartKey = `cart_${selectedRestaurant.id}_${tableId}`;
        localStorage.removeItem(cartKey);
        console.log('🗑️ [POS] Carrito limpiado del localStorage:', cartKey);
      }

      // Emitir evento para notificar a otros componentes
      console.log('📢 [POS] Emitiendo evento cartChanged...');
      window.dispatchEvent(new CustomEvent('cartChanged', {
        detail: { tableId, restaurantId: selectedRestaurant.id },
      }));

      console.log('🎉 [POS] ===== PAGO PROCESADO EXITOSAMENTE =====');
      console.log('📊 [POS] Resumen de la transacción:', {
        receiptNumber,
        tableId,
        restaurant: selectedRestaurant.name,
        total: getTotalPrice(),
        itemsCount: cart.length,
        paymentMethod,
        cash,
        change,
      });

      // Mostrar mensaje de éxito y redirigir a mesas
      // eslint-disable-next-line no-alert
      alert(`¡Pago procesado exitosamente!\nRecibo: ${receiptNumber}\nTotal: $${getTotalPrice().toLocaleString()}`);

      // Redirigir a la sección de mesas del restaurante específico
      console.log('🔄 [POS] Redirigiendo a la sección de mesas...');
      router.push('/mesas');
    } catch (error: any) {
      console.error('❌ [POS] ===== ERROR EN PROCESAMIENTO DE PAGO =====');
      console.error('❌ [POS] Error completo:', error);
      console.error('❌ [POS] Error code:', error?.code);
      console.error('❌ [POS] Error message:', error?.message);
      console.error('❌ [POS] Error details:', error?.details);
      console.error('❌ [POS] Error hint:', error?.hint);

      console.log('🔍 [POS] Información de debug:', {
        tableId,
        tableIdType: typeof tableId,
        selectedRestaurant: selectedRestaurant?.name,
        cartLength: cart.length,
        total: getTotalPrice(),
      });

      // eslint-disable-next-line no-alert
      alert(`Error al procesar el pago: ${error?.message || 'Error desconocido'}\n\nPor favor, inténtalo de nuevo.`);
    }
  };

  // Debug logs for render state
  console.log('🎨 [POS] ===== RENDER STATE =====');
  console.log('🎨 [POS] Render state:', {
    isInitializing,
    loading,
    error,
    selectedRestaurant: selectedRestaurant?.name,
    restaurantId,
    tableId,
    productsCount: products.length,
    filteredProductsCount: filteredProducts.length,
    categoriesCount: categories.length,
  });
  console.log('🎨 [POS] ===== END RENDER STATE =====');

  // Show loading screen while initializing
  if (isInitializing) {
    return (
      <div className="text-blue-gray-800 bg-blue-gray-50 flex h-screen flex-row text-lg antialiased">
        <PosSidebar active="pos" onNavigate={handleNavigate} />
        <div className="flex flex-grow">
          <div className="bg-blue-gray-50 flex h-full w-full flex-col py-4">
            <PosHeader
              title={`Mesa ${tableId}`}
              subtitle={selectedRestaurant?.address || 'Dirección'}
              onBack={handleBack}
            />
            <div className="flex flex-1 items-center justify-center">
              <div className="text-center">
                <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-cyan-500"></div>
                <p className="text-gray-600">Inicializando...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-blue-gray-800 bg-blue-gray-50 flex h-screen flex-row text-lg antialiased">
      <PosSidebar active="pos" onNavigate={handleNavigate} />
      <div className="flex flex-grow">
        <div className="bg-blue-gray-50 flex h-full w-full flex-col py-4">
          <PosHeader
            selectedRestaurant={selectedRestaurant}
            onSelectRestaurant={handleSelectRestaurant}
            onBack={handleBack}
            title={`Mesa ${tableId}`}
            rightSlot={(
              <div className="relative w-96">
                <div className="absolute top-2 left-2 rounded-full bg-gray-300 px-2 py-2 text-white">
                  <Search className="h-5 w-5" />
                </div>
                <input
                  className="h-12 w-96 rounded-3xl bg-white pr-4 pl-12 text-lg shadow focus:shadow-2xl focus:outline-none"
                  placeholder="Buscar productos..."
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            )}
          />

          <div className="mt-4 h-full overflow-hidden">
            <div className="h-full overflow-y-auto px-2">
              {error && (
                <div className="mb-4 rounded-lg border border-red-400 bg-red-100 p-4 text-red-700">
                  {error}
                </div>
              )}

              {loading
                ? (
                    <div className="flex h-full items-center justify-center">
                      <div className="text-center">
                        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-cyan-500"></div>
                        <p className="text-gray-600">Cargando productos...</p>
                      </div>
                    </div>
                  )
                : (
                    <div className="space-y-4">
                      {/* Category Filter */}
                      <div className="rounded-2xl bg-white p-4 shadow-lg">
                        <div className="flex gap-2 overflow-x-auto">
                          <button
                            className={`rounded-lg px-4 py-2 whitespace-nowrap transition-colors ${
                              selectedCategory === ''
                                ? 'bg-cyan-500 text-white'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                            onClick={() => setSelectedCategory('')}
                          >
                            Todas
                          </button>
                          {categories.map(category => (
                            <button
                              key={category.id}
                              className={`rounded-lg px-4 py-2 whitespace-nowrap transition-colors ${
                                selectedCategory === category.id
                                  ? 'bg-cyan-500 text-white'
                                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                              }`}
                              onClick={() => setSelectedCategory(category.id)}
                            >
                              {category.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Products Grid */}
                      <div className="rounded-2xl bg-white p-4 shadow-lg">
                        {filteredProducts.length === 0
                          ? (
                              <div className="py-8 text-center">
                                <div className="mb-4 text-4xl">🔍</div>
                                <p className="text-gray-500">No se encontraron productos</p>
                              </div>
                            )
                          : (
                              <div className="grid grid-cols-2 gap-10 md:grid-cols-3 lg:grid-cols-4">
                                {filteredProducts.map(product => (
                                  <button
                                    className="flex h-48 cursor-pointer flex-col overflow-hidden rounded-2xl border-2 border-gray-800 bg-white text-left shadow transition-shadow select-none hover:shadow-lg"
                                    key={product.id}
                                    onClick={() => addToCart(product)}
                                    title={product.name}
                                    type="button"
                                  >
                                    <div className="relative h-16 w-full">
                                      <img
                                        alt={product.name}
                                        className="h-16 w-full object-cover"
                                        src={product.imageUrl || '/assets/images/placeholder.jpg'}
                                        onError={(e) => {
                                          e.currentTarget.src = '/assets/images/placeholder.jpg';
                                        }}
                                      />
                                      <div className="absolute top-2 right-2 rounded-xl border border-black bg-white px-3 py-1 text-xl font-bold text-black shadow">
                                        {priceFormat(product.price)}
                                      </div>
                                    </div>
                                    <div className="flex flex-1 flex-col justify-center px-4 pt-3 pb-4 text-base">
                                      <p className="mb-1 line-clamp-3 text-2xl leading-tight break-words">
                                        {product.name}
                                      </p>
                                    </div>
                                  </button>
                                ))}
                              </div>
                            )}
                      </div>
                    </div>
                  )}
            </div>
          </div>
        </div>
      </div>

      {/* Right sidebar - Cart */}
      <div className="bg-blue-gray-50 flex h-full w-6/12 flex-col bg-white py-6 pr-6 pl-4">
        <div className="flex h-full flex-col rounded-3xl bg-white shadow">
          {/* Empty cart */}
          {cart.length === 0 && (
            <div className="flex w-full flex-1 flex-col flex-wrap place-content-center p-4 opacity-25 select-none">
              <ShoppingCart className="inline-block h-16" />
              <p className="text-xl">CARRITO VACÍO</p>
            </div>
          )}

          {/* Cart items */}
          {cart.length > 0 && (
            <div className="flex flex-1 flex-col overflow-auto">
              <div className="flex h-16 justify-center text-center">
                <div className="relative py-4 pl-8 text-left text-xl">
                  <ShoppingCart className="inline-block h-8" />
                  {getItemsCount() > 0 && (
                    <div className="absolute top-3 -right-2 h-5 w-5 rounded-full bg-cyan-500 p-0 text-center text-xs leading-5 text-white">
                      {getItemsCount()}
                    </div>
                  )}
                </div>
                <div className="relative flex-grow px-8 py-4 text-right text-xl">
                  <button
                    className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 focus:outline-none"
                    onClick={clearCart}
                    title="Limpiar carrito"
                  >
                    <Trash2 className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="w-full flex-1 overflow-auto px-4">
                {cart.map(item => (
                  <div
                    className="bg-blue-gray-50 text-blue-gray-700 mb-3 flex w-full justify-center rounded-lg px-2 py-2 select-none"
                    key={item.productId}
                  >
                    {item.image && item.image !== '/assets/images/placeholder.jpg'
                      ? (
                          <img
                            alt={item.name}
                            className="mr-2 h-10 w-10 rounded-lg bg-white object-cover shadow"
                            src={item.image}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                        )
                      : null}
                    <div className={`mr-2 flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 shadow ${item.image && item.image !== '/assets/images/placeholder.jpg' ? 'hidden' : ''}`}>
                      <Package className="h-5 w-5 text-gray-500" />
                    </div>
                    <div className="flex-grow">
                      <h5 className="text-lg">{item.name}</h5>
                      <p className="block text-lg">
                        {priceFormat(item.price)}
                      </p>
                    </div>
                    <div className="py-1">
                      <div className="ml-2 grid w-28 grid-cols-3 gap-2">
                        <button
                          className="flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg bg-gray-600 px-2 py-2 text-center text-white hover:bg-gray-700 focus:outline-none"
                          onClick={() => addQty(item, -1)}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <input
                          className="rounded-lg border border-gray-300 bg-white text-center text-base shadow-lg focus:border-gray-400 focus:shadow-xl focus:outline-none"
                          onChange={(e) => {
                            const newQty = Number.parseInt(e.target.value) || 0;
                            if (newQty <= 0) {
                              setCart(prev =>
                                prev.filter(
                                  cartItem =>
                                    cartItem.productId !== item.productId,
                                ),
                              );
                            } else {
                              setCart(prev =>
                                prev.map(cartItem =>
                                  cartItem.productId === item.productId
                                    ? { ...cartItem, qty: newQty }
                                    : cartItem,
                                ),
                              );
                            }
                          }}
                          type="text"
                          value={item.qty}
                        />
                        <button
                          className="flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg bg-gray-600 px-2 py-2 text-center text-white hover:bg-gray-700 focus:outline-none"
                          onClick={() => addQty(item, 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Payment info */}
          <div className="h-auto w-full px-4 pt-3 pb-4 text-center select-none">
            <div className="text-blue-gray-700 mb-3 flex text-xl font-semibold">
              <div>TOTAL</div>
              <div className="w-full text-right">
                {priceFormat(getTotalPrice())}
              </div>
            </div>
            <div
              className="text-blue-gray-700 bg-blue-gray-50 mb-3 rounded-lg px-3 pt-4 pb-6"
              style={{ minHeight: '120px' }}
            >
              <div className="flex text-xl font-semibold">
                <div className="flex-grow text-left">
                  <select
                    className="h-12 rounded-lg border border-gray-300 bg-white px-3 py-2 text-lg shadow-lg focus:border-gray-400 focus:bg-white focus:shadow-xl focus:outline-none"
                    onChange={e => setPaymentMethod(e.target.value)}
                    value={paymentMethod}
                  >
                    {paymentMethods.map(method => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex text-right">
                  <div className="mr-2">$</div>
                  <input
                    className="h-12 w-44 rounded-lg border border-gray-300 bg-white px-4 text-right text-lg shadow-lg focus:border-gray-400 focus:bg-white focus:shadow-xl focus:outline-none"
                    onChange={e => updateCash(e.target.value)}
                    type="text"
                    value={numberFormat(cash)}
                  />
                </div>
              </div>
              <hr className="my-2" />
              <div className="mt-4 grid grid-cols-3 gap-3">
                {moneys.map(money => (
                  <button
                    className="inline-block rounded-lg border border-gray-300 bg-white px-2 py-3 text-base shadow-lg transition-colors hover:border-cyan-400 hover:bg-cyan-50 hover:shadow-xl focus:outline-none"
                    key={money}
                    onClick={() => addCash(money)}
                  >
                    +
                    {numberFormat(money)}
                  </button>
                ))}
              </div>
            </div>

            {change > 0 && (
              <div className="text-blue-gray-700 mb-3 flex rounded-lg bg-cyan-50 px-3 py-2 text-xl font-semibold">
                <div className="text-cyan-800">CAMBIO</div>
                <div className="flex-grow text-right text-cyan-600">
                  {priceFormat(change)}
                </div>
              </div>
            )}

            {change < 0 && (
              <div className="text-blue-gray-700 mb-3 flex rounded-lg bg-pink-100 px-3 py-2 text-xl font-semibold">
                <div className="flex-grow text-right text-pink-600">
                  {priceFormat(change)}
                </div>
              </div>
            )}

            {change === 0 && cart.length > 0 && (
              <div className="mb-3 flex justify-center rounded-lg bg-cyan-50 px-3 py-2 text-xl font-semibold text-cyan-700">
                <Receipt className="inline-block h-6 w-6" />
              </div>
            )}

            <button
              className={`w-full rounded-2xl py-3 text-xl transition-colors focus:outline-none ${
                submitable()
                  ? 'bg-cyan-500 text-white hover:bg-cyan-600'
                  : 'cursor-not-allowed bg-gray-300 text-gray-500'
              }`}
              disabled={!submitable()}
              onClick={submit}
            >
              PROCESAR PAGO
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
