import React, { useEffect, useRef, useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';

export const BrandLogoMark: React.FC<{ size?: 'sm' | 'md'; onDark?: boolean }> = ({
  size = 'md',
  onDark = true,
}) => (
  <div
    className={`${
      size === 'sm' ? 'w-9 h-9 rounded-lg' : 'w-10 h-10 sm:w-11 sm:h-11 rounded-xl'
    } ${
      onDark
        ? 'bg-white/15 border border-white/25 backdrop-blur-sm'
        : 'bg-[#1d4ed8]'
    } flex items-center justify-center shadow-sm shrink-0`}
  >
    <svg
      width={size === 'sm' ? 20 : 24}
      height={size === 'sm' ? 20 : 24}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Original Naresh Bhai Shopping Crest: stylized sneaker sole + gold crown arc */}
      <path
        d="M3.5 19.5C3.5 18.1193 4.61929 17 6 17H22C23.3807 17 24.5 18.1193 24.5 19.5V20.5C24.5 21.3284 23.8284 22 23 22H5C4.17157 22 3.5 21.3284 3.5 20.5V19.5Z"
        fill="#ffffff"
      />
      <path
        d="M5.8 15.5L9.4 7.6C9.7 6.9 10.5 6.6 11.2 6.9L14.2 8.2C15.2 8.6 16.4 8.4 17.2 7.6L18.9 6L23.2 13.8C23.6 14.5 23.1 15.5 22.2 15.5H5.8Z"
        fill="#fbbf24"
      />
      <circle cx="14" cy="4.2" r="1.4" fill="#fbbf24" />
    </svg>
  </div>
);

export const MarketplaceHeader: React.FC = () => {
  const {
    route,
    navigate,
    language,
    toggleLanguage,
    shoppingMode,
    setShoppingMode,
    searchQuery,
    setSearchQuery,
    totalCartCount,
    setIsBagDrawerOpen,
    user,
    customerProfile,
    isAdminUser,
    isCustomerPhoneUser,
    setIsPhoneAuthModalOpen,
    setActiveCategoryFilter,
    selectedAddress,
    setIsAddressModalOpen,
    notifications,
    unreadNotificationCount,
    markAllNotificationsRead,
    markNotificationRead,
    showToast,
  } = useMarketplace();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    if (notifOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(localSearch.trim());
    if (route !== 'home') {
      navigate('home');
    }
    if (localSearch.trim()) {
      showToast(`Showing results for "${localSearch.trim()}"`);
    }
  };

  return (
    <>
      {/* Sticky Top Royal Blue Primary Header (compact <=54px on mobile) */}
      <header className="sticky top-0 z-30 bg-gradient-to-r from-[#1e40af] via-[#2563eb] to-[#1d4ed8] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-[54px] md:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Naresh Bhai Shopping Logo & Brand */}
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setLocalSearch('');
              setActiveCategoryFilter(null);
              navigate('home');
            }}
            className="flex items-center gap-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-lg shrink-0"
            aria-label="Naresh Bhai Shopping Home"
          >
            <BrandLogoMark size="sm" onDark />
            <div className="flex flex-col">
              <span className="font-headline text-[16px] sm:text-[19px] font-bold text-white leading-none tracking-tight">
                Naresh Bhai Shopping
              </span>
              <span className="font-label text-[10px] sm:text-[11px] text-amber-300 font-medium tracking-wide mt-0.5">
                {shoppingMode === 'wholesale' ? 'B2B Wholesale Hub' : 'Footwear Marketplace'}
              </span>
            </div>
          </button>

          {/* Desktop Search Bar inline inside royal-blue header */}
          <div className="hidden md:flex flex-1 max-w-xl mx-2">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="relative flex items-center w-full bg-white rounded-xl shadow-sm focus-within:ring-2 focus-within:ring-amber-300 transition-shadow overflow-hidden"
            >
              <span
                className="material-symbols-outlined text-[#2563eb] pl-3.5 pr-2 text-[22px]"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={localSearch}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  setSearchQuery(e.target.value);
                }}
                aria-label="प्रोडक्ट ढूंढें — Search footwear"
                placeholder="प्रोडक्ट ढूंढें"
                className="w-full bg-transparent border-0 py-2.5 pr-2 font-body text-body-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-0"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalSearch('');
                    setSearchQuery('');
                  }}
                  aria-label="Clear search"
                  className="px-2 text-text-secondary hover:text-text-primary"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              )}
              <button
                type="submit"
                className="bg-amber-400 hover:bg-amber-300 text-neutral font-body text-body-sm font-semibold px-4 py-2.5 transition-colors whitespace-nowrap shrink-0"
              >
                {language === 'hi' ? 'खोजें' : 'Search'}
              </button>
            </form>
          </div>

          {/* Right Header Actions: Delivery Pill (desktop), Rewards, Notifications, Account, Cart */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Desktop Delivery Selector */}
            <button
              type="button"
              onClick={() => setIsAddressModalOpen(true)}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors text-left"
              aria-label="Select delivery location and address"
            >
              <span className="material-symbols-outlined text-[18px] text-amber-300" aria-hidden="true">
                location_on
              </span>
              <div className="leading-tight">
                <p className="font-label text-[10px] text-blue-100">Deliver to</p>
                <p className="font-body text-[12px] font-semibold text-white truncate max-w-[125px] tabular-nums">
                  {selectedAddress.city} - {selectedAddress.pinCode}
                </p>
              </div>
              <span className="material-symbols-outlined text-[16px] text-blue-100" aria-hidden="true">
                expand_more
              </span>
            </button>

            {/* Language Toggle */}
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Switch English or Hindi"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-label text-label-sm transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                translate
              </span>
              <span>{language === 'en' ? 'हिंदी' : 'EN'}</span>
            </button>

            {/* Shopping Rewards Icon */}
            <button
              type="button"
              onClick={() => navigate('marketing')}
              aria-label="Shopping Rewards & Coins"
              title="Shopping Rewards & Coupons"
              className="relative min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-amber-300 transition-colors"
            >
              <span className="material-symbols-outlined text-[21px]" aria-hidden="true">
                stars
              </span>
              <span className="hidden xl:inline ml-1 mr-1.5 font-label text-[12px] font-semibold text-white">
                Rewards
              </span>
            </button>

            {/* Notification Bell Icon + Popover */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label={`Notifications (${unreadNotificationCount} unread)`}
                className="relative min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <span className="material-symbols-outlined text-[21px]" aria-hidden="true">
                  notifications
                </span>
                {unreadNotificationCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-amber-400 text-neutral font-label text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-surface text-text-primary rounded-2xl shadow-2xl border border-border overflow-hidden z-50">
                  <div className="px-4 py-3 bg-surface-dim border-b border-border flex items-center justify-between">
                    <span className="font-title text-body-md font-semibold text-text-primary">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        markAllNotificationsRead();
                        showToast('All notifications marked read');
                      }}
                      className="font-label text-label-sm text-primary hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-border-subtle">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          if (n.targetRoute) navigate(n.targetRoute);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-surface-container transition-colors flex flex-col gap-0.5 ${
                          n.read ? 'opacity-75' : 'bg-blue-50/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-body text-body-sm font-semibold text-text-primary">
                            {n.title}
                          </span>
                          <span className="font-label text-[11px] text-text-secondary shrink-0">
                            {n.timeLabel}
                          </span>
                        </div>
                        <p className="font-label text-label-sm text-text-secondary line-clamp-2">
                          {n.message}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Account Quick Login / Profile Chip */}
            {user ? (
              <button
                type="button"
                onClick={() => navigate('account')}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-body text-body-sm font-medium transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  account_circle
                </span>
                <span className="max-w-[110px] truncate tabular-nums">
                  {isAdminUser
                    ? 'Admin'
                    : isCustomerPhoneUser
                    ? customerProfile?.displayName || user.phoneNumber
                    : user.displayName || 'Account'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsPhoneAuthModalOpen(true)}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-[#1d4ed8] hover:bg-blue-50 font-body text-body-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  smartphone
                </span>
                <span>Login (+91)</span>
              </button>
            )}

            {/* Cart / Bag Trigger */}
            <button
              type="button"
              onClick={() => setIsBagDrawerOpen(true)}
              aria-label={`Cart with ${totalCartCount} items`}
              className="relative min-w-[40px] min-h-[40px] sm:min-h-[42px] inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 transition-colors"
            >
              <span className="material-symbols-outlined text-[21px]" aria-hidden="true">
                shopping_cart
              </span>
              <span className="hidden sm:inline font-body text-body-sm font-semibold">Cart</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-amber-400 text-neutral font-label text-[11px] font-bold tabular-nums">
                {totalCartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Royal Blue Sub-Header: Delivery Location (Mobile/Tablet) + Large Search Bar "प्रोडक्ट ढूंढें" */}
      <div className="bg-gradient-to-b from-[#1d4ed8] to-[#2563eb] text-white px-3.5 sm:px-6 pb-3.5 pt-1 md:hidden border-b border-blue-700/40">
        <div className="max-w-7xl mx-auto flex flex-col gap-2.5">
          {/* Delivery Location Selector Bar */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setIsAddressModalOpen(true)}
              className="flex items-center gap-1.5 text-left min-w-0 py-1"
            >
              <span
                className="material-symbols-outlined text-[17px] text-amber-300 shrink-0"
                aria-hidden="true"
              >
                location_on
              </span>
              <span className="font-body text-[12px] text-blue-50 truncate tabular-nums">
                Deliver to <strong className="text-white">{selectedAddress.recipientName}</strong> —{' '}
                {selectedAddress.city} ({selectedAddress.pinCode})
              </span>
              <span
                className="material-symbols-outlined text-[16px] text-blue-100 shrink-0"
                aria-hidden="true"
              >
                keyboard_arrow_down
              </span>
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              className="px-2 py-0.5 rounded bg-white/15 text-[11px] font-medium text-white shrink-0"
            >
              {language === 'en' ? 'हिंदी' : 'EN'}
            </button>
          </div>

          {/* Large Mobile Search Bar with Hindi Placeholder "प्रोडक्ट ढूंढें" */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="relative flex items-center w-full bg-white rounded-xl shadow-md overflow-hidden"
          >
            <span
              className="material-symbols-outlined text-[#2563eb] pl-3.5 pr-2 text-[22px]"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                setSearchQuery(e.target.value);
              }}
              aria-label="प्रोडक्ट ढूंढें"
              placeholder="प्रोडक्ट ढूंढें"
              className="w-full bg-transparent border-0 py-3 pr-2 font-body text-[15px] text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-0"
            />
            {localSearch ? (
              <button
                type="button"
                onClick={() => {
                  setLocalSearch('');
                  setSearchQuery('');
                }}
                className="px-3 text-text-secondary"
                aria-label="Clear search"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            ) : (
              <button
                type="submit"
                className="px-3.5 py-2.5 mr-1 rounded-lg bg-blue-50 text-[#1d4ed8] font-label text-label-sm font-semibold shrink-0"
              >
                Search
              </button>
            )}
          </form>
        </div>
      </div>

      {/* Desktop Secondary Utility & Mode Strip */}
      <nav
        aria-label="Primary Navigation & Portals"
        className="hidden md:block bg-[#eff6ff] border-b border-blue-100"
      >
        <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigate('home')}
              className={`font-body text-body-sm whitespace-nowrap transition-colors ${
                route === 'home' ? 'font-semibold text-[#1d4ed8]' : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigate('categories')}
              className={`font-body text-body-sm whitespace-nowrap transition-colors ${
                route === 'categories'
                  ? 'font-semibold text-[#1d4ed8]'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              All 10 Categories
            </button>
            <button
              type="button"
              onClick={() => navigate('deals')}
              className={`font-body text-body-sm whitespace-nowrap transition-colors ${
                route === 'deals'
                  ? 'font-semibold text-[#1d4ed8]'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Best Deals
            </button>
            <button
              type="button"
              onClick={() => navigate('orders')}
              className={`font-body text-body-sm whitespace-nowrap transition-colors ${
                route === 'orders'
                  ? 'font-semibold text-[#1d4ed8]'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Orders &amp; Track
            </button>
            <button
              type="button"
              onClick={() => navigate('register')}
              className={`font-body text-body-sm whitespace-nowrap transition-colors ${
                route === 'register'
                  ? 'font-semibold text-[#1d4ed8]'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Business KYC (B2B)
            </button>
            <button
              type="button"
              onClick={() => navigate('seller')}
              className={`font-body text-body-sm whitespace-nowrap transition-colors ${
                route === 'seller'
                  ? 'font-semibold text-[#1d4ed8]'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Seller Portal
            </button>
            <button
              type="button"
              onClick={() => navigate('drive')}
              className={`inline-flex items-center gap-1 font-body text-body-sm whitespace-nowrap transition-colors ${
                route === 'drive'
                  ? 'font-semibold text-[#1d4ed8]'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                add_to_drive
              </span>
              <span>Drive Vault</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className={`font-body text-body-sm whitespace-nowrap transition-colors ${
                route === 'admin' || route === 'verification'
                  ? 'font-semibold text-[#1d4ed8]'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Admin Control
            </button>
          </div>

          {/* Retail / Wholesale Quick Switcher */}
          <div className="inline-flex items-center bg-white border border-blue-200 rounded-lg p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShoppingMode('retail');
                showToast('Retail Shopping Mode active');
              }}
              className={`px-3 py-1 rounded-md font-label text-label-sm font-medium transition-colors ${
                shoppingMode === 'retail'
                  ? 'bg-[#2563eb] text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Retail
            </button>
            <button
              type="button"
              onClick={() => {
                setShoppingMode('wholesale');
                showToast('Wholesale B2B Mode active');
              }}
              className={`px-3 py-1 rounded-md font-label text-label-sm font-medium transition-colors ${
                shoppingMode === 'wholesale'
                  ? 'bg-neutral text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Wholesale (B2B)
            </button>
          </div>
        </div>
      </nav>
    </>
  );
};
