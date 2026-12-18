import React from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { PageRoute } from '../types';

export const BottomNav: React.FC = () => {
  const { route, navigate, totalCartCount, setIsBagDrawerOpen } = useMarketplace();

  const items: Array<{
    id: string;
    label: string;
    icon: string;
    active: boolean;
    badge?: number;
    onClick: () => void;
  }> = [
    {
      id: 'home',
      label: 'Home',
      icon: 'home',
      active: route === 'home',
      onClick: () => navigate('home'),
    },
    {
      id: 'categories',
      label: 'Categories',
      icon: 'grid_view',
      active: route === 'categories',
      onClick: () => navigate('categories'),
    },
    {
      id: 'deals',
      label: 'Best Deals',
      icon: 'local_offer',
      active: route === 'deals',
      onClick: () => navigate('deals'),
    },
    {
      id: 'account',
      label: 'Account',
      icon: 'person',
      active: route === 'account' || route === 'orders',
      onClick: () => navigate('account' as PageRoute),
    },
    {
      id: 'cart',
      label: 'Cart',
      icon: 'shopping_cart',
      active: route === 'checkout',
      badge: totalCartCount,
      onClick: () => setIsBagDrawerOpen(true),
    },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 backdrop-blur-md border-t border-border shadow-[0_-4px_20px_rgba(15,23,42,0.08)]"
    >
      <div className="grid grid-cols-5 items-center h-[58px] px-1">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className={`relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors ${
              item.active ? 'text-[#1d4ed8]' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {item.active && (
              <span
                className="absolute top-0 w-8 h-0.5 rounded-full bg-[#2563eb]"
                aria-hidden="true"
              />
            )}
            <div className="relative">
              <span
                className="material-symbols-outlined text-[22px]"
                style={item.active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#2563eb] text-white font-label text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {item.badge}
                </span>
              )}
            </div>
            <span
              className={`font-label text-[10px] tracking-tight leading-none ${
                item.active ? 'font-bold text-[#1d4ed8]' : 'font-medium'
              }`}
            >
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
};
