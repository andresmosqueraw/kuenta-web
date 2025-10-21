'use client';
import type { Restaurant } from '@/components/pos/PosHeader';
import { useRouter } from 'next/navigation';
import React from 'react';
import PosHeader from '@/components/pos/PosHeader';
import PosSidebar from '@/components/pos/PosSidebar';

export default function PosPage() {
  const router = useRouter();

  // Dummy restaurants for now; replace with real data source if needed
  const restaurants: Restaurant[] = [
    {
      id: '1',
      name: 'Restaurante Ejemplo',
      address: 'Av. Principal 123',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '2',
      name: 'Café Central',
      address: 'Calle 10 #5-20',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  return (
    <div className="text-blue-gray-800 bg-blue-gray-50 flex h-screen flex-row text-lg antialiased">
      <PosSidebar active="pos" onNavigate={handleNavigate} />
      <div className="flex flex-grow">
        <div className="bg-blue-gray-50 flex h-full w-full flex-col py-4">
          <PosHeader
            restaurants={restaurants}
            selectedRestaurant={restaurants[0]}
            onSelectRestaurant={() => {}}
            onBack={() => window.history.back()}
            rightSlot={(
              <div className="relative w-96">
                <div className="absolute top-2 left-2 rounded-full bg-gray-300 px-2 py-2 text-white">
                  {/* search icon placeholder to avoid adding client-only code */}
                  <span className="inline-block h-4 w-4">⌕</span>
                </div>
                <input
                  className="h-12 w-96 rounded-3xl bg-white pr-4 pl-12 text-lg shadow focus:shadow-2xl focus:outline-none"
                  placeholder="Buscar productos..."
                  type="text"
                />
              </div>
            )}
          />

          <div className="mt-4 h-full overflow-hidden">
            <div className="h-full overflow-y-auto px-2">
              <div className="bg-blue-gray-100 flex h-full flex-wrap place-content-center rounded-3xl opacity-25 select-none">
                <div className="w-full p-8 text-center">
                  <p className="text-2xl">POS en construcción</p>
                  <p className="mt-2 text-base text-gray-600">Próximamente verás aquí tu catálogo y carrito.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-blue-gray-50 flex h-full w-6/12 flex-col bg-white py-6 pr-6 pl-4">
        <div className="flex h-full flex-col rounded-3xl bg-white shadow">
          <div className="flex w-full flex-1 flex-col flex-wrap place-content-center p-4 opacity-25 select-none">
            <p className="text-xl">CARRITO VACÍO</p>
          </div>
          <div className="h-auto w-full px-4 pt-3 pb-4 text-center select-none">
            <button className="bg-blue-gray-200 w-full rounded-2xl py-3 text-xl text-white transition-colors focus:outline-none" disabled>
              PROCESAR PAGO
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
