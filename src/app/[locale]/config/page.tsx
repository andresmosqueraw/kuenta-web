'use client';
import type { Restaurant } from '@/components/pos/PosHeader';
import { Building, Mail, MapPin, Phone, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import PosHeader from '@/components/pos/PosHeader';
import PosSidebar from '@/components/pos/PosSidebar';

export default function ConfigPage() {
  const router = useRouter();

  // Restaurant state
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([
    {
      id: '1',
      name: 'Restaurante Ejemplo',
      address: 'Av. Principal 123',
      phone: '300-123-4567',
      email: 'info@restaurante.com',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '2',
      name: 'Café Central',
      address: 'Calle 10 #5-20',
      phone: '300-987-6543',
      email: 'contacto@cafecentral.com',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);

  // Form state
  const [restaurantName, setRestaurantName] = useState('');
  const [restaurantAddress, setRestaurantAddress] = useState('');
  const [restaurantPhone, setRestaurantPhone] = useState('');
  const [restaurantEmail, setRestaurantEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  const handleBack = () => {
    router.back();
  };

  // Load restaurant data when selected restaurant changes
  useEffect(() => {
    if (selectedRestaurant) {
      setRestaurantName(selectedRestaurant.name || '');
      setRestaurantAddress(selectedRestaurant.address || '');
      setRestaurantPhone(selectedRestaurant.phone || '');
      setRestaurantEmail(selectedRestaurant.email || '');
    }
  }, [selectedRestaurant]);

  // Set default restaurant on mount
  useEffect(() => {
    if (restaurants.length > 0 && !selectedRestaurant) {
      setSelectedRestaurant(restaurants[0] || null);
    }
  }, [restaurants, selectedRestaurant]);

  const handleSave = async () => {
    if (!selectedRestaurant) {
      return;
    }

    setIsLoading(true);
    setIsSaved(false);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Update restaurant in local state
      const updatedRestaurant = {
        ...selectedRestaurant,
        name: restaurantName,
        address: restaurantAddress,
        phone: restaurantPhone,
        email: restaurantEmail,
      };

      setSelectedRestaurant(updatedRestaurant);

      // Update in restaurants list
      setRestaurants(prev =>
        prev.map(r => r.id === selectedRestaurant.id ? updatedRestaurant : r),
      );

      // Save to localStorage
      localStorage.setItem('selectedRestaurant', JSON.stringify(updatedRestaurant));

      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (error) {
      console.error('Error saving configuration:', error);
      // eslint-disable-next-line no-alert
      alert('Error al guardar la configuración. Por favor, inténtalo de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestaurantChange = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
  };

  return (
    <div className="text-blue-gray-800 bg-blue-gray-50 flex h-screen flex-row text-lg antialiased">
      <PosSidebar active="config" onNavigate={handleNavigate} />

      <div className="flex flex-grow">
        <div className="bg-blue-gray-50 flex h-full w-full flex-col overflow-hidden py-4">
          <PosHeader
            onBack={handleBack}
            rightSlot={(
              <div className="flex items-center gap-4">
                <div className="text-sm text-gray-600">
                  Configuración del Sistema
                </div>
              </div>
            )}
          />

          <div className="mt-4 flex-1 overflow-y-auto">
            <div className="flex min-h-full flex-col">
              {/* Header */}
              <div className="mb-6 px-6">
                <h2 className="mb-2 flex items-center text-3xl font-bold text-gray-800">
                  <Building className="mr-3 h-8 w-8 text-cyan-600" />
                  Configuración del Restaurante
                </h2>
                <p className="text-gray-600">
                  Administra la información de tu restaurante
                </p>
              </div>

              {/* Success Message */}
              {isSaved && (
                <div className="mb-4 px-6">
                  <div className="rounded-lg border border-green-400 bg-green-100 px-4 py-3 text-green-700">
                    ✅ Configuración guardada exitosamente
                  </div>
                </div>
              )}

              {/* Main Content */}
              <div className="flex-1 px-6 pb-6">
                <div className="rounded-2xl bg-white p-8 shadow-lg">
                  {/* Restaurant Selector */}
                  <div className="mb-8">
                    <h3 className="mb-4 text-xl font-semibold text-gray-800">
                      Seleccionar Restaurante
                    </h3>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {restaurants.map(restaurant => (
                        <button
                          className={`rounded-lg border-2 p-4 text-left transition-colors ${
                            selectedRestaurant?.id === restaurant.id
                              ? 'border-cyan-500 bg-cyan-50 text-cyan-700'
                              : 'border-gray-200 text-gray-700 hover:border-gray-300'
                          }`}
                          key={restaurant.id}
                          onClick={() => handleRestaurantChange(restaurant)}
                        >
                          <div className="font-semibold">{restaurant.name}</div>
                          <div className="mt-1 text-sm text-gray-500">
                            {restaurant.address}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Configuration Form */}
                  <div className="space-y-6">
                    <h3 className="mb-4 text-xl font-semibold text-gray-800">
                      Información del Restaurante
                    </h3>

                    {/* Restaurant Name */}
                    <div>
                      <label htmlFor="restaurant-name" className="mb-2 block text-sm font-medium text-gray-700">
                        <Building className="mr-2 inline h-4 w-4" />
                        Nombre del Restaurante
                      </label>
                      <input
                        id="restaurant-name"
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-cyan-500"
                        onChange={e => setRestaurantName(e.target.value)}
                        placeholder="Ingresa el nombre del restaurante"
                        type="text"
                        value={restaurantName}
                      />
                    </div>

                    {/* Restaurant Address */}
                    <div>
                      <label htmlFor="restaurant-address" className="mb-2 block text-sm font-medium text-gray-700">
                        <MapPin className="mr-2 inline h-4 w-4" />
                        Dirección
                      </label>
                      <textarea
                        id="restaurant-address"
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-cyan-500"
                        onChange={e => setRestaurantAddress(e.target.value)}
                        placeholder="Ingresa la dirección del restaurante"
                        rows={3}
                        value={restaurantAddress}
                      />
                    </div>

                    {/* Restaurant Phone */}
                    <div>
                      <label htmlFor="restaurant-phone" className="mb-2 block text-sm font-medium text-gray-700">
                        <Phone className="mr-2 inline h-4 w-4" />
                        Teléfono
                      </label>
                      <input
                        id="restaurant-phone"
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-cyan-500"
                        onChange={e => setRestaurantPhone(e.target.value)}
                        placeholder="Ingresa el teléfono del restaurante"
                        type="tel"
                        value={restaurantPhone}
                      />
                    </div>

                    {/* Restaurant Email */}
                    <div>
                      <label htmlFor="restaurant-email" className="mb-2 block text-sm font-medium text-gray-700">
                        <Mail className="mr-2 inline h-4 w-4" />
                        Email
                      </label>
                      <input
                        id="restaurant-email"
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-cyan-500"
                        onChange={e => setRestaurantEmail(e.target.value)}
                        placeholder="Ingresa el email del restaurante"
                        type="email"
                        value={restaurantEmail}
                      />
                    </div>
                  </div>

                  {/* Save Button */}
                  <div className="mt-8 border-t border-gray-200 pt-6">
                    <button
                      className={`flex w-full items-center justify-center rounded-lg px-6 py-4 text-lg font-semibold transition-colors ${
                        isLoading
                          ? 'cursor-not-allowed bg-gray-400 text-gray-600'
                          : 'bg-cyan-500 text-white hover:bg-cyan-600'
                      }`}
                      disabled={isLoading}
                      onClick={handleSave}
                    >
                      {isLoading
                        ? (
                            <>
                              <div className="mr-2 h-5 w-5 animate-spin rounded-full border-b-2 border-white"></div>
                              Guardando...
                            </>
                          )
                        : (
                            <>
                              <Save className="mr-2 h-5 w-5" />
                              Guardar Configuración
                            </>
                          )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
