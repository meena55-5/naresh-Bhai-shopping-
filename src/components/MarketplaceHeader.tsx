import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';

export const BrandLogoMark: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'md' }) => (
  <div
    className={`${
      size === 'sm' ? 'w-9 h-9 rounded-lg' : 'w-11 h-11 rounded-xl'
    } bg-primary flex items-center justify-center shadow-sm shrink-0`}
  >
    <svg
      width={size === 'sm' ? 20 : 26}
      height={size === 'sm' ? 20 : 26}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M4 19.5C4 18.1193 5.11929 17 6.5 17H22.5C23.8807 17 25 18.1193 25 19.5V20.5C25 21.3284 24.3284 22 23.5 22H5.5C4.67157 22 4 21.3284 4 20.5V19.5Z"
        fill="#ffffff"
      />
      <path
        d="M6.2 15.5L9.8 7.5C10.1 6.8 10.9 6.5 11.6 6.8L14.5 8.1C15.5 8.6 16.7 8.4 17.5 7.6L19.1 6L23.5 13.8C23.9 14.5 23.4 15.5 22.5 15.5H6.2Z"
        fill="#f59e0b"
      />
    </svg>
  </div>
);

export const MarketplaceHeader: React.FC = () => {
  const {
    route,
    navigate,
    language,
    toggleLanguage,
    searchQuery,
    setSearchQuery,
    totalCartCount,
    wishlistIds,
    setIsBagDrawerOpen,
    user,
    customerProfile,
    isAdminUser,
    isCustomerPhoneUser,
    setIsPhoneAuthModalOpen,
    handleSignOut,
    setActiveCategoryFilter,
    showToast,
  } = useMarketplace();

  const [localSearch, setLocalSearch] = useState(searchQuery);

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

  const scrollToSection = (sectionId: string) => {
    setActiveCategoryFilter(null);
    if (route !== 'home') {
      navigate('home');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Top Utility Bar */}
      <div className="bg-neutral text-on-primary py-2 px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <p className="font-label text-label-sm text-on-primary">
            {language === 'hi'
              ? '₹999 से अधिक के ऑर्डर पर मुफ्त एक्सप्रेस डिलीवरी · 30-दिन आसान रिटर्न'
              : 'Free express shipping on footwear orders over ₹999 · 30-day effortless returns'}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => navigate('orders')}
              className="font-label text-label-sm text-on-primary hover:text-accent transition-colors whitespace-nowrap"
            >
              {language === 'hi' ? 'ऑर्डर ट्रैक करें' : 'Track Order'}
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="font-label text-label-sm text-on-primary hover:text-accent transition-colors whitespace-nowrap"
            >
              {language === 'hi' ? 'संपर्क करें' : 'Contact & Stores'}
            </button>
            <button
              type="button"
              onClick={() => navigate('support')}
              className="font-label text-label-sm text-on-primary hover:text-accent transition-colors whitespace-nowrap"
            >
              {language === 'hi' ? 'सहायता केंद्र' : 'Help Center'}
            </button>
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1 font-label text-label-sm text-accent hover:text-on-primary transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                translate
              </span>
              <span>{language === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}</span>
            </button>
            {user ? (
              <div className="inline-flex items-center gap-3">
                <span className="font-label text-label-sm text-accent whitespace-nowrap tabular-nums">
                  {isAdminUser
                    ? `Admin: ${user.email}`
                    : isCustomerPhoneUser
                    ? `${customerProfile?.displayName || 'Customer'} (${user.phoneNumber})`
                    : user.displayName || user.email}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="font-label text-label-sm text-on-primary/90 hover:text-accent transition-colors whitespace-nowrap"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="inline-flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setIsPhoneAuthModalOpen(true)}
                  className="inline-flex items-center gap-1 font-label text-label-sm text-accent hover:text-on-primary transition-colors whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    smartphone
                  </span>
                  <span>Mobile Login / Register</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="font-label text-label-sm text-on-primary/85 hover:text-accent transition-colors whitespace-nowrap"
                >
                  Admin Login
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-30 bg-surface border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex flex-wrap items-center justify-between gap-5">
          {/* Logo */}
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setLocalSearch('');
              setActiveCategoryFilter(null);
              navigate('home');
            }}
            className="flex items-center gap-3 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
            aria-label="Naresh Bhai Footwear Marketplace Home"
          >
            <BrandLogoMark />
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-text-primary leading-tight tracking-tight">
                Naresh Bhai
              </span>
              <span className="font-label text-label-sm text-text-secondary tracking-wider uppercase">
                Footwear Marketplace
              </span>
            </div>
          </button>

          {/* Search Bar */}
          <div className="flex-1 min-w-[240px] max-w-xl">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="relative flex items-center w-full bg-surface-container border border-border rounded-full focus-within:bg-surface focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-colors"
            >
              <span
                className="material-symbols-outlined text-text-secondary pl-4 pr-2 text-title-lg"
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
                aria-label="Search footwear, brands, or categories"
                placeholder={
                  language === 'hi'
                    ? 'स्नीकर्स, रनिंग शूज़, लोफर्स, सैंडल खोजें...'
                    : 'Search sneakers, running shoes, loafers, sandals...'
                }
                className="w-full bg-transparent border-0 py-2.5 pr-2 font-body text-body-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-0"
              />
              <button
                type="submit"
                className="mr-1.5 inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium px-4 py-1.5 rounded-full transition-colors whitespace-nowrap shrink-0"
              >
                <span>{language === 'hi' ? 'खोजें' : 'Search'}</span>
              </button>
            </form>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('register')}
              className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border bg-surface hover:bg-surface-container text-text-primary font-body text-body-sm font-medium transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                storefront
              </span>
              <span>B2B / Sell</span>
            </button>

            <button
              type="button"
              onClick={() => showToast(`${wishlistIds.length} saved item(s) in Wishlist`)}
              aria-label={`Wishlist (${wishlistIds.length} items)`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface hover:bg-surface-container text-text-primary border border-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                {wishlistIds.length > 0 ? 'favorite' : 'favorite_border'}
              </span>
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-neutral font-label text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsBagDrawerOpen(true)}
              aria-label={`Shopping Bag with ${totalCartCount} items`}
              className="relative inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container hover:bg-surface-dim text-text-primary border border-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                shopping_bag
              </span>
              <span className="font-body text-body-sm font-medium">
                {language === 'hi' ? 'बैग' : 'Bag'}
              </span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm tabular-nums">
                {totalCartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Category & Portal Navigation Strip */}
        <nav aria-label="Footwear Categories and Portals" className="border-t border-border-subtle bg-surface-dim">
          <div className="max-w-7xl mx-auto px-6 py-2.5 flex items-center justify-between gap-6 overflow-x-auto">
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToSection('shop-by-category')}
                className={`font-body text-body-sm whitespace-nowrap transition-colors ${
                  route === 'home' ? 'font-medium text-primary' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Categories
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('latest-products')}
                className="font-body text-body-sm text-text-secondary hover:text-text-primary transition-colors whitespace-nowrap"
              >
                Latest
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('trending-products')}
                className="font-body text-body-sm text-text-secondary hover:text-text-primary transition-colors whitespace-nowrap"
              >
                Trending
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('best-selling')}
                className="font-body text-body-sm text-text-secondary hover:text-text-primary transition-colors whitespace-nowrap"
              >
                Best Sellers
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('discount-products')}
                className="font-body text-body-sm text-text-secondary hover:text-text-primary transition-colors whitespace-nowrap"
              >
                Discounts
              </button>
              <span className="h-4 w-px bg-border shrink-0" aria-hidden="true" />
              <button
                type="button"
                onClick={() => navigate('orders')}
                className={`font-body text-body-sm whitespace-nowrap transition-colors ${
                  route === 'orders' ? 'font-medium text-primary' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Orders &amp; Track
              </button>
              <button
                type="button"
                onClick={() => navigate('seller')}
                className={`font-body text-body-sm whitespace-nowrap transition-colors ${
                  route === 'seller' ? 'font-medium text-primary' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Seller Portal
              </button>
              <button
                type="button"
                onClick={() => navigate('marketing')}
                className={`font-body text-body-sm whitespace-nowrap transition-colors ${
                  route === 'marketing' ? 'font-medium text-primary' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Rewards &amp; Offers
              </button>
              <button
                type="button"
                onClick={() => navigate('drive')}
                className={`inline-flex items-center gap-1 font-body text-body-sm whitespace-nowrap transition-colors ${
                  route === 'drive' ? 'font-medium text-primary' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  add_to_drive
                </span>
                <span>Google Drive</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('admin')}
                className={`font-body text-body-sm whitespace-nowrap transition-colors ${
                  route === 'admin' || route === 'verification'
                    ? 'font-medium text-primary'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Admin Center
              </button>
            </div>
            <span className="hidden lg:inline-flex items-center gap-1.5 font-label text-label-sm text-text-secondary whitespace-nowrap shrink-0">
              <span className="material-symbols-outlined text-body-md text-success" aria-hidden="true">
                verified
              </span>
              100% Authentic Brands
            </span>
          </div>
        </nav>
      </header>
    </>
  );
};
