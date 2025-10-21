'use client';
import type { Restaurant } from '@/components/pos/PosHeader';
import type { SaleWithItems } from '@/services/SaleServiceClient';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import PosHeader from '@/components/pos/PosHeader';
import PosSidebar from '@/components/pos/PosSidebar';

export default function OrdersPage() {
  const router = useRouter();
  const [sales, setSales] = useState<SaleWithItems[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [saleTypeFilter, setSaleTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [selectedSale, setSelectedSale] = useState<SaleWithItems | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Load selected restaurant from localStorage on mount
  useEffect(() => {
    const savedRestaurant = localStorage.getItem('selectedRestaurant');
    if (savedRestaurant) {
      try {
        const restaurant = JSON.parse(savedRestaurant);
        console.log('🛒 [ORDERS] Loading selected restaurant from localStorage:', restaurant);
        setSelectedRestaurant(restaurant);
      } catch (error) {
        console.error('❌ [ORDERS] Error parsing saved restaurant:', error);
      }
    } else {
      console.log('⚠️ [ORDERS] No saved restaurant found in localStorage');
    }
  }, []);

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  const handleSelectRestaurant = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    // Save selected restaurant to localStorage for persistence across pages
    localStorage.setItem('selectedRestaurant', JSON.stringify(restaurant));
    console.log('💾 [ORDERS] Saved restaurant to localStorage:', restaurant.name);
  };

  const handleSelectSale = (sale: SaleWithItems) => {
    console.log('🛒 [Orders] Seleccionando orden:', sale.receipt_number);
    setSelectedSale(sale);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedSale(null);
  };

  // Cargar ventas cuando cambie el restaurante seleccionado
  useEffect(() => {
    const loadSales = async () => {
      if (!selectedRestaurant || selectedRestaurant.id === 'default-restaurant-id') {
        console.log('⚠️ [Orders] No hay restaurante seleccionado, no se pueden cargar ventas');
        setSales([]);
        setLoading(false);
        return;
      }

      console.log('🛒 [Orders] Cargando ventas para restaurante:', selectedRestaurant.name);
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/sales?restaurantId=${selectedRestaurant.id}`);

        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        const salesData = await response.json();
        console.log('✅ [Orders] Ventas cargadas:', salesData.length);
        setSales(salesData);
      } catch (err) {
        console.error('❌ [Orders] Error al cargar ventas:', err);
        setError('Error al cargar las ventas. Verifica la conexión.');
        setSales([]);
      } finally {
        setLoading(false);
      }
    };

    loadSales();
  }, [selectedRestaurant]);

  const filteredSales = useMemo(() => {
    let list = [...sales];
    if (searchTerm) {
      list = list.filter(s => s.receipt_number.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (paymentFilter) {
      list = list.filter(s => s.payment_method === paymentFilter);
    }
    if (saleTypeFilter) {
      list = list.filter(s => s.sale_type === saleTypeFilter);
    }
    // Basic date filter demo
    if (dateFilter === 'today') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      list = list.filter(s => new Date(s.created_at) >= today);
    }
    return list;
  }, [sales, searchTerm, paymentFilter, saleTypeFilter, dateFilter]);

  const formatDate = (dateString: string) => new Date(dateString).toLocaleString('es-ES');
  const formatPrice = (price: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(price);

  return (
    <div className="text-blue-gray-800 bg-blue-gray-50 flex h-screen flex-row text-lg antialiased">
      <PosSidebar active="orders" onNavigate={handleNavigate} />
      <div className="flex flex-grow">
        <div className="bg-blue-gray-50 flex h-full w-full flex-col py-4">
          <PosHeader
            selectedRestaurant={selectedRestaurant}
            onSelectRestaurant={handleSelectRestaurant}
          />

          <div className="mt-4 flex-1 overflow-hidden">
            <div className="flex h-full flex-col">
              <div className="mb-6 px-6">
                <h2 className="mb-2 text-3xl font-bold text-gray-800">Gestión de Órdenes</h2>
                <p className="text-gray-600">Administra y consulta todas las ventas realizadas</p>
              </div>

              <div className="mb-6 px-6">
                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
                    <input className="w-full rounded-lg border border-gray-300 px-4 py-3" placeholder="Buscar por número de orden..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    <select className="w-full rounded-lg border border-gray-300 px-4 py-3" value={paymentFilter} onChange={e => setPaymentFilter(e.target.value)}>
                      <option value="">Todos los medios de pago</option>
                      <option value="EFECTIVO">EFECTIVO</option>
                      <option value="NEQUI">NEQUI</option>
                      <option value="BANCOLOMBIA">BANCOLOMBIA</option>
                      <option value="DAVIPLATA">DAVIPLATA</option>
                    </select>
                    <select className="w-full rounded-lg border border-gray-300 px-4 py-3" value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
                      <option value="">Todas las fechas</option>
                      <option value="today">Hoy</option>
                    </select>
                    <select className="w-full rounded-lg border border-gray-300 px-4 py-3" value={saleTypeFilter} onChange={e => setSaleTypeFilter(e.target.value)}>
                      <option value="">Todos los tipos</option>
                      <option value="MESA">Mesa</option>
                      <option value="DOMICILIO">Domicilio</option>
                    </select>
                    <button
                      className="rounded-lg bg-gray-200 px-6 py-3 text-gray-700 transition-colors hover:bg-gray-300"
                      onClick={() => {
                        setSearchTerm('');
                        setPaymentFilter('');
                        setDateFilter('');
                        setSaleTypeFilter('');
                      }}
                    >
                      Limpiar Filtros
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-hidden px-6 pb-6">
                <div className="h-full overflow-y-auto rounded-2xl bg-white shadow-lg">
                  {loading
                    ? (
                        <div className="flex h-64 items-center justify-center">
                          <div className="text-gray-500">Cargando ventas...</div>
                        </div>
                      )
                    : error
                      ? (
                          <div className="flex h-64 items-center justify-center">
                            <div className="text-center text-red-500">
                              <div className="mx-auto mb-4 h-16 w-16 text-red-300">⚠️</div>
                              <p className="text-xl">Error al cargar las ventas</p>
                              <p className="text-sm">{error}</p>
                            </div>
                          </div>
                        )
                      : filteredSales.length === 0
                        ? (
                            <div className="flex h-64 items-center justify-center">
                              <div className="text-center text-gray-500">
                                <div className="mx-auto mb-4 h-16 w-16 text-gray-300">🧾</div>
                                <p className="text-xl">No se encontraron ventas</p>
                                <p className="text-sm">Intenta ajustar los filtros</p>
                              </div>
                            </div>
                          )
                        : (
                            <div className="overflow-x-auto">
                              <table className="w-full">
                                <thead className="bg-gray-50">
                                  <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Número de Orden</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Total Venta</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Medio de Pago</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Tipo de Venta</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Fecha y Hora</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                  {filteredSales.map(sale => (
                                    <tr
                                      className="cursor-pointer transition-colors hover:bg-gray-50"
                                      key={sale.id}
                                      onClick={() => handleSelectSale(sale)}
                                    >
                                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{sale.receipt_number}</td>
                                      <td className="px-6 py-4 text-sm text-gray-900">{formatPrice(sale.total_amount)}</td>
                                      <td className="px-6 py-4 text-sm text-gray-900">{sale.payment_method}</td>
                                      <td className="px-6 py-4 text-sm text-gray-900">{sale.sale_type}</td>
                                      <td className="px-6 py-4 text-sm text-gray-900">{formatDate(sale.created_at)}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de detalles de la orden */}
      {showModal && selectedSale && (
        <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black p-4">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-xl">
            {/* Header del modal */}
            <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    Detalles de la Orden #
                    {selectedSale.receipt_number}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {formatDate(selectedSale.created_at)}
                    {' '}
                    •
                    {selectedSale.sale_type}
                  </p>
                </div>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-400 transition-colors hover:text-gray-600"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Contenido del modal */}
            <div className="max-h-[calc(90vh-120px)] overflow-y-auto p-6">
              {/* Información general de la orden */}
              <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-lg bg-gray-50 p-4">
                  <h4 className="mb-3 font-semibold text-gray-900">Información de la Venta</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Método de Pago:</span>
                      <span className="font-medium">{selectedSale.payment_method}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total:</span>
                      <span className="font-medium">{formatPrice(selectedSale.total_amount)}</span>
                    </div>
                    {selectedSale.cash_received > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Efectivo Recibido:</span>
                        <span className="font-medium">{formatPrice(selectedSale.cash_received)}</span>
                      </div>
                    )}
                    {selectedSale.change_given > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Cambio:</span>
                        <span className="font-medium">{formatPrice(selectedSale.change_given)}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-lg bg-gray-50 p-4">
                  <h4 className="mb-3 font-semibold text-gray-900">Información del Cliente</h4>
                  <div className="space-y-2 text-sm">
                    {selectedSale.customer_name && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Nombre:</span>
                        <span className="font-medium">{selectedSale.customer_name}</span>
                      </div>
                    )}
                    {selectedSale.customer_phone && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Teléfono:</span>
                        <span className="font-medium">{selectedSale.customer_phone}</span>
                      </div>
                    )}
                    {selectedSale.table_id && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Mesa:</span>
                        <span className="font-medium">{selectedSale.table_id}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Estado:</span>
                      <span className={`font-medium ${
                        selectedSale.status === 'completed' ? 'text-green-600' : 'text-yellow-600'
                      }`}
                      >
                        {selectedSale.status === 'completed' ? 'Completada' : 'Pendiente'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lista de productos vendidos */}
              <div>
                <h4 className="mb-4 font-semibold text-gray-900">Productos Vendidos</h4>
                {selectedSale.sale_items && selectedSale.sale_items.length > 0
                  ? (
                      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                        <table className="w-full">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Producto</th>
                              <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Cantidad</th>
                              <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Precio Unit.</th>
                              <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Subtotal</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {selectedSale.sale_items.map((item, index) => (
                              <tr key={item.id || index} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm text-gray-900">
                                  <div>
                                    <div className="font-medium">{item.product_name}</div>
                                    {item.notes && (
                                      <div className="mt-1 text-xs text-gray-500">{item.notes}</div>
                                    )}
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-center text-sm text-gray-900">
                                  {item.quantity}
                                </td>
                                <td className="px-4 py-3 text-right text-sm text-gray-900">
                                  {formatPrice(item.product_price)}
                                </td>
                                <td className="px-4 py-3 text-right text-sm font-medium text-gray-900">
                                  {formatPrice(item.subtotal)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot className="bg-gray-50">
                            <tr>
                              <td colSpan={3} className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                                Total:
                              </td>
                              <td className="px-4 py-3 text-right text-sm font-semibold text-gray-900">
                                {formatPrice(selectedSale.total_amount)}
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    )
                  : (
                      <div className="py-8 text-center text-gray-500">
                        <div className="mb-2 text-4xl">📦</div>
                        <p>No se encontraron productos en esta orden</p>
                      </div>
                    )}
              </div>

              {/* Notas adicionales */}
              {selectedSale.notes && (
                <div className="mt-6">
                  <h4 className="mb-2 font-semibold text-gray-900">Notas</h4>
                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-sm text-gray-700">{selectedSale.notes}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer del modal */}
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
              <div className="flex justify-end">
                <button
                  onClick={handleCloseModal}
                  className="rounded-lg bg-gray-600 px-4 py-2 text-white transition-colors hover:bg-gray-700"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
