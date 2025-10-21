'use client';
import { Menu, Package, Receipt, Settings, Utensils } from 'lucide-react';
import React, { useState } from 'react';

type ActiveKey = 'mesas' | 'pos' | 'orders' | 'products' | 'config';

type NavItem = {
  key: ActiveKey;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
};

type PosSidebarProps = {
  active?: ActiveKey;
  onNavigate?: (path: string) => void;
};

export function PosSidebar({ active = 'pos', onNavigate }: PosSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const items: NavItem[] = [
    { key: 'mesas', label: 'Mesas', icon: Utensils, onClick: () => onNavigate?.('/mesas') },
    { key: 'orders', label: 'Órdenes', icon: Receipt, onClick: () => onNavigate?.('/orders') },
    { key: 'products', label: 'Productos', icon: Package, onClick: () => onNavigate?.('/products') },
  ];

  return (
    <div className="flex w-auto flex-shrink-0 flex-row py-4 pr-2 pl-4">
      <div className={`flex flex-shrink-0 flex-col items-start py-4 ${isOpen ? 'w-64' : 'w-16'} rounded-3xl border-2 border-gray-400 bg-gray-100 shadow-lg transition-all duration-200`}>
        <button
          className="ml-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gray-200 text-gray-700 hover:bg-gray-300"
          onClick={() => setIsOpen(prev => !prev)}
          title={isOpen ? 'Ocultar panel' : 'Mostrar panel'}
          type="button"
        >
          <Menu className="h-5 w-5" />
        </button>

        <ul className="mt-12 flex w-full flex-1 flex-col space-y-2 px-2">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.key;
            return (
              <li key={item.key}>
                <button
                  className={`flex h-12 w-full items-center rounded-2xl px-3 transition-colors ${isActive ? 'bg-gray-300 text-gray-900 shadow-lg' : 'text-gray-600 hover:bg-gray-200'}`}
                  onClick={item.onClick}
                  type="button"
                >
                  {Icon && <Icon className="h-6 w-6" />}
                  <span className={`${isOpen ? 'ml-3 block' : 'hidden'} text-base ${isActive ? 'text-gray-900' : 'text-gray-700'}`}>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-auto w-full px-2">
          <button
            className={`flex h-12 w-full items-center rounded-2xl px-3 transition-colors ${active === 'config' ? 'bg-gray-300 text-gray-900 shadow-lg' : 'text-gray-600 hover:bg-gray-200'}`}
            onClick={() => onNavigate?.('/config')}
            type="button"
          >
            <Settings className="h-6 w-6" />
            <span className={`${isOpen ? 'ml-3 block' : 'hidden'} text-base ${active === 'config' ? 'text-gray-900' : 'text-gray-700'}`}>Configuración</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default PosSidebar;
