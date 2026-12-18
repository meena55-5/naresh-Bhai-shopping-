import React, { useEffect, useMemo, useState } from 'react';
import { MARKETPLACE_CATEGORIES } from '../data/seedData';
import { useMarketplace } from '../context/MarketplaceContext';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';

export const HomePage: React.FC = () => {
  const {
    approvedProducts: products,
    language,
    shoppingMode,
    setShoppingMode,
    isApprovedBusinessCustomer,
    approvedBusinessName,
    hasPendingBusinessApp,
    b2bPreviewActive,
    setB2bPreviewActive,
    searchQuery,
    setSearchQuery,
    activeCategoryFilter,
    setActiveCategoryFilter,
    banners,
    offers,
    navigate,
    showToast,
  } = useMarketplace();

  const activeBanners = useMemo(
    () => banners.filter((b) => b.active),
    [banners]
  );
  const [bannerIndex, setBannerIndex] = useState(0);
  const [isBannerPaused, setIsBannerPaused] = useState(false);

  useEffect(() => {
    if (activeBanners.length <= 1 || isBannerPaused) return;
    const timer = setInterval(() => {
      setBannerIndex((prev) => (prev + 1) % activeBanners.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [activeBanners.length, isBannerPaused]);

  const currentBanner =
    activeBanners[bannerIndex % Math.max(1, activeBanners.length)] || banners[0];

  const handleBannerCta = (target: string) => {
    if (target === 'deals') navigate('deals');
    else if (target === 'categories') navigate('categories');
    else if (target === 'register') navigate('register');
    else if (target === 'wholesale') {
      setShoppingMode('wholesale');
      document.getElementById('wholesale-collection')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      document.getElementById('best-selling')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Filtered view when user searches ("प्रोडक्ट ढूंढें") or taps one of the 10 categories
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory =
        !activeCategoryFilter ||
        p.categoryGroup.toLowerCase() === activeCategoryFilter.toLowerCase() ||
        p.category.toLowerCase().includes(activeCategoryFilter.toLowerCase());
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.categoryGroup.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, searchQuery, activeCategoryFilter]);

  const hasActiveFilter = Boolean(searchQuery.trim() || activeCategoryFilter);

  // Exact 7 Shopping Sections datasets
  const bestSellingList = useMemo(
    () => products.filter((p) => p.section === 'bestselling').slice(0, 4),
    [products]
  );
  const trendingList = useMemo(
    () => products.filter((p) => p.section === 'trending').slice(0, 4),
    [products]
  );
  const newArrivalsList = useMemo(
    () => products.filter((p) => p.section === 'newarrival').slice(0, 4),
    [products]
  );
  const recommendedList = useMemo(
    () =>
      products
        .filter((p) => p.section === 'recommended' || p.section === 'latest')
        .slice(0, 4),
    [products]
  );
  const wholesaleList = useMemo(
    () => [...products].sort((a, b) => b.moq - a.moq).slice(0, 4),
    [products]
  );
  const retailList = useMemo(
    () => [...products].sort((a, b) => a.retailPrice - b.retailPrice).slice(0, 4),
    [products]
  );

  const activeOffers = useMemo(() => offers.filter((o) => o.active), [offers]);

  return (
    <main className="flex-1 bg-surface-dim">
      {/* Retail vs Wholesale Shopping Mode Bar */}
      <section className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl bg-surface-container p-1 border border-border">
              <button
                type="button"
                onClick={() => setShoppingMode('retail')}
                className={`px-3.5 py-1.5 rounded-lg font-body text-[13px] font-semibold transition-colors ${
                  shoppingMode === 'retail'
                    ? 'bg-[#2563eb] text-white shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {language === 'hi' ? 'रिटेल (सिंगल जोड़ी)' : 'Retail Mode'}
              </button>
              <button
                type="button"
                onClick={() => setShoppingMode('wholesale')}
                className={`px-3.5 py-1.5 rounded-lg font-body text-[13px] font-semibold transition-colors flex items-center gap-1.5 ${
                  shoppingMode === 'wholesale'
                    ? 'bg-neutral text-white shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  inventory_2
                </span>
                <span>{language === 'hi' ? 'थोक (B2B)' : 'Wholesale (B2B)'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isApprovedBusinessCustomer ? (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-label text-[12px] font-medium">
                <span className="material-symbols-outlined text-[16px] text-emerald-600" aria-hidden="true">
                  verified
                </span>
                <span>B2B Rates Active: {approvedBusinessName}</span>
                {b2bPreviewActive && (
                  <button
                    type="button"
                    onClick={() => setB2bPreviewActive(false)}
                    className="underline ml-1 text-emerald-900"
                  >
                    Exit B2B
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-label text-[12px] text-text-secondary">
                  {hasPendingBusinessApp
                    ? 'Business KYC Pending Admin Approval'
                    : 'Business buyer? Unlock factory wholesale prices'}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('register')}
                  className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1d4ed8] font-label text-[12px] font-semibold transition-colors"
                >
                  Register Business
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Auto-Sliding Promotional Banner Carousel */}
      {currentBanner && (
        <section
          aria-label="Promotional Offers"
          className="max-w-7xl mx-auto px-3.5 sm:px-6 pt-4 sm:pt-6"
          onMouseEnter={() => setIsBannerPaused(true)}
          onMouseLeave={() => setIsBannerPaused(false)}
        >
          <div
            className={`relative rounded-2xl overflow-hidden shadow-md border border-border ${
              currentBanner.accentTheme === 'amber'
                ? 'bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#1d4ed8]'
                : currentBanner.accentTheme === 'slate'
                ? 'bg-gradient-to-r from-[#1e293b] via-[#334155] to-[#1d4ed8]'
                : 'bg-gradient-to-r from-[#1e3a8a] via-[#2563eb] to-[#1d4ed8]'
            } text-white`}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-4 p-5 sm:p-8 min-h-[220px] sm:min-h-[270px]">
              <div className="md:col-span-7 flex flex-col gap-3 z-10">
                <span className="inline-flex w-fit items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-400 text-neutral font-label text-[11px] font-bold tracking-wide uppercase">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    local_fire_department
                  </span>
                  {currentBanner.badge}
                </span>
                <h1 className="font-headline text-[22px] sm:text-[32px] font-bold leading-tight text-white text-balance">
                  {language === 'hi' ? currentBanner.titleHi : currentBanner.title}
                </h1>
                <p className="font-body text-[13px] sm:text-[15px] text-blue-50/90 max-w-xl leading-relaxed">
                  {currentBanner.subtitle}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handleBannerCta(currentBanner.ctaTarget)}
                    className="min-h-[42px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral font-body text-[14px] font-bold transition-colors shadow-sm"
                  >
                    {currentBanner.ctaLabel} →
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('categories')}
                    className="min-h-[42px] px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-body text-[13px] font-semibold transition-colors"
                  >
                    All 10 Categories
                  </button>
                </div>
              </div>

              <div className="md:col-span-5 flex justify-center">
                <div className="w-full max-w-[340px] aspect-[16/10] rounded-xl overflow-hidden border border-white/20 shadow-xl bg-white/10">
                  <SmartImage
                    src={currentBanner.imageUrl}
                    alt={currentBanner.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Carousel Controls */}
            {activeBanners.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setBannerIndex(
                      (prev) => (prev - 1 + activeBanners.length) % activeBanners.length
                    )
                  }
                  aria-label="Previous promotional banner"
                  className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 text-white items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px]">chevron_left</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBannerIndex((prev) => (prev + 1) % activeBanners.length)}
                  aria-label="Next promotional banner"
                  className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 text-white items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px]">chevron_right</span>
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                  {activeBanners.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBannerIndex(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === bannerIndex % activeBanners.length
                          ? 'w-6 bg-amber-400'
                          : 'w-2 bg-white/50 hover:bg-white/80'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* 10 Footwear Categories Strip */}
      <section
        id="footwear-categories"
        aria-label="Footwear Categories"
        className="max-w-7xl mx-auto px-3.5 sm:px-6 py-6"
      >
        <div className="flex items-center justify-between gap-3 mb-3.5">
          <div>
            <h2 className="font-headline text-[19px] sm:text-[22px] font-bold text-text-primary">
              {language === 'hi' ? 'फुटवियर श्रेणियाँ' : 'Shop by Category'}
            </h2>
            <p className="font-label text-[12px] text-text-secondary">
              Explore all 10 footwear collections for men, women &amp; kids
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('categories')}
            className="font-body text-[13px] font-semibold text-[#1d4ed8] hover:underline whitespace-nowrap"
          >
            View All →
          </button>
        </div>

        <div className="flex lg:grid lg:grid-cols-10 gap-2.5 overflow-x-auto pb-2 snap-x">
          {MARKETPLACE_CATEGORIES.map((cat) => {
            const isSelected = activeCategoryFilter === cat.filterKey;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setActiveCategoryFilter(isSelected ? null : cat.filterKey)
                }
                className={`snap-start shrink-0 w-[92px] sm:w-[104px] lg:w-auto flex flex-col items-center gap-2 p-2.5 rounded-2xl border transition-all ${
                  isSelected
                    ? 'bg-[#eff6ff] border-[#2563eb] ring-2 ring-[#2563eb]/20'
                    : 'bg-surface border-border hover:border-[#2563eb]/50'
                }`}
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-surface-container border border-border-subtle">
                  <SmartImage
                    src={cat.imageUrl}
                    alt={cat.label}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span
                  className={`font-label text-[11px] text-center leading-tight line-clamp-2 ${
                    isSelected ? 'font-bold text-[#1d4ed8]' : 'font-medium text-text-primary'
                  }`}
                >
                  {language === 'hi' ? cat.labelHi : cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Search / Category Filter Results */}
      {hasActiveFilter && (
        <section className="max-w-7xl mx-auto px-3.5 sm:px-6 pb-8">
          <div className="bg-surface border border-blue-200 rounded-2xl p-4 sm:p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="font-headline text-[18px] sm:text-[22px] font-bold text-text-primary">
                  {activeCategoryFilter || 'Search Results'}
                  {searchQuery ? ` · "${searchQuery}"` : ''}
                </h2>
                <p className="font-label text-[12px] text-text-secondary tabular-nums">
                  {filteredProducts.length} footwear item(s) matched
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveCategoryFilter(null);
                  setSearchQuery('');
                }}
                className="px-3.5 py-1.5 rounded-lg bg-surface-container hover:bg-surface-dim border border-border font-body text-[13px] font-medium text-text-primary"
              >
                Clear Filters
              </button>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="py-10 text-center">
                <p className="font-body text-body-md text-text-secondary">
                  No footwear found for your query. Try another search or clear filters.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 1. Best Selling Products */}
      <section id="best-selling" className="max-w-7xl mx-auto px-3.5 sm:px-6 py-6">
        <SectionHeader
          title={language === 'hi' ? 'बेस्ट सेलिंग प्रोडक्ट्स' : 'Best Selling Products'}
          subtitle="Top-rated everyday sneakers, runners & handcrafted leather formals"
          actionLabel="See Best Deals"
          onAction={() => navigate('deals')}
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {bestSellingList.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 2. Trending Footwear */}
      <section id="trending-footwear" className="bg-surface border-y border-border py-7">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6">
          <SectionHeader
            title={language === 'hi' ? 'ट्रेंडिंग फुटवियर' : 'Trending Footwear'}
            subtitle="Most popular picks across Mumbai, Delhi, Surat & Jaipur this week"
            actionLabel="All Categories"
            onAction={() => navigate('categories')}
          />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {trendingList.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. New Arrivals */}
      <section id="new-arrivals" className="max-w-7xl mx-auto px-3.5 sm:px-6 py-7">
        <SectionHeader
          title={language === 'hi' ? 'नए कलेक्शन (New Arrivals)' : 'New Arrivals'}
          subtitle="Fresh drops in women’s sandals, kids sneakers, slippers & formal derbys"
          actionLabel="Explore Catalog"
          onAction={() => navigate('categories')}
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {newArrivalsList.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. Special Offers */}
      <section id="special-offers" className="bg-surface border-y border-border py-7">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6">
          <SectionHeader
            title={language === 'hi' ? 'स्पेशल ऑफर्स' : 'Special Offers'}
            subtitle="Seasonal deals, bundle coupons & business trade benefits"
            actionLabel="View All Deals"
            onAction={() => navigate('deals')}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeOffers.map((offer) => (
              <div
                key={offer.id}
                className={`rounded-2xl p-5 flex flex-col justify-between gap-4 border ${
                  offer.tone === 'primary'
                    ? 'bg-gradient-to-br from-[#1d4ed8] to-[#2563eb] text-white border-blue-700'
                    : offer.tone === 'amber'
                    ? 'bg-amber-50 border-amber-200 text-text-primary'
                    : 'bg-neutral text-white border-slate-800'
                }`}
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-md font-label text-[11px] font-bold uppercase ${
                        offer.tone === 'amber'
                          ? 'bg-amber-400 text-neutral'
                          : 'bg-white/20 text-white'
                      }`}
                    >
                      {offer.tag}
                    </span>
                    <span className="font-headline text-[14px] font-bold tabular-nums">
                      {offer.discountText}
                    </span>
                  </div>
                  <h3 className="font-headline text-[18px] font-bold mt-1">{offer.title}</h3>
                  <p
                    className={`font-body text-[13px] ${
                      offer.tone === 'amber' ? 'text-text-secondary' : 'text-white/85'
                    }`}
                  >
                    {offer.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2">
                  {offer.couponCode ? (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(offer.couponCode || '');
                        showToast(`Coupon ${offer.couponCode} copied for checkout!`);
                      }}
                      className={`px-3.5 py-1.5 rounded-lg font-label text-[12px] font-bold ${
                        offer.tone === 'amber'
                          ? 'bg-neutral text-white'
                          : 'bg-amber-400 text-neutral hover:bg-amber-300'
                      }`}
                    >
                      Copy: {offer.couponCode}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate('register')}
                      className="px-3.5 py-1.5 rounded-lg bg-neutral text-white font-label text-[12px] font-bold"
                    >
                      Register Business →
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => navigate('deals')}
                    className={`font-body text-[12px] font-semibold underline underline-offset-4 ${
                      offer.tone === 'amber' ? 'text-[#1d4ed8]' : 'text-white'
                    }`}
                  >
                    Shop Eligible
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Recommended Products */}
      <section id="recommended-products" className="max-w-7xl mx-auto px-3.5 sm:px-6 py-7">
        <SectionHeader
          title={language === 'hi' ? 'आपके लिए सुझाव (Recommended)' : 'Recommended Products'}
          subtitle="Popular styles chosen for comfort, durability, and value"
          actionLabel="View Categories"
          onAction={() => navigate('categories')}
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {recommendedList.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Wholesale Collection */}
      <section
        id="wholesale-collection"
        className="bg-gradient-to-b from-blue-50/80 to-surface border-y border-blue-100 py-8"
      >
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#1d4ed8] text-white font-label text-[11px] font-bold mb-1.5">
                B2B TRADE &amp; BULK MOQ
              </div>
              <h2 className="font-headline text-[20px] sm:text-[24px] font-bold text-text-primary">
                {language === 'hi' ? 'थोक कलेक्शन (Wholesale Collection)' : 'Wholesale Collection'}
              </h2>
              <p className="font-body text-[13px] text-text-secondary">
                Factory-direct carton lots with GST invoice for approved shops &amp; distributors.
              </p>
            </div>

            {!isApprovedBusinessCustomer ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('register')}
                  className="px-4 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-body text-[13px] font-semibold"
                >
                  Apply for B2B Approval
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setB2bPreviewActive(true);
                    setShoppingMode('wholesale');
                    showToast('Approved B2B Partner account activated — Wholesale rates unlocked!');
                  }}
                  className="px-3.5 py-2 rounded-xl border border-blue-300 bg-white hover:bg-blue-50 text-[#1d4ed8] font-label text-[12px] font-semibold"
                >
                  Preview Approved B2B Account
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigate('seller')}
                className="px-4 py-2 rounded-xl bg-neutral text-white font-body text-[13px] font-semibold"
              >
                Open B2B Bulk Portal →
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {wholesaleList.map((product) => (
              <ProductCard key={product.id} product={product} modeOverride="wholesale" />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Retail Collection */}
      <section id="retail-collection" className="max-w-7xl mx-auto px-3.5 sm:px-6 py-8">
        <SectionHeader
          title={language === 'hi' ? 'रिटेल कलेक्शन (Retail Collection)' : 'Retail Collection'}
          subtitle="Single-pair shopping with COD, UPI & 30-day easy size exchange"
          actionLabel="View All Deals"
          onAction={() => navigate('deals')}
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {retailList.map((product) => (
            <ProductCard key={product.id} product={product} modeOverride="retail" />
          ))}
        </div>
      </section>
    </main>
  );
};

interface SectionHeaderProps {
  title: string;
  subtitle: string;
  actionLabel: string;
  onAction: () => void;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  actionLabel,
  onAction,
}) => (
  <div className="flex flex-wrap items-end justify-between gap-3 mb-4 sm:mb-5">
    <div>
      <h2 className="font-headline text-[19px] sm:text-[23px] font-bold text-text-primary">
        {title}
      </h2>
      <p className="font-body text-[12px] sm:text-[13px] text-text-secondary">{subtitle}</p>
    </div>
    <button
      type="button"
      onClick={onAction}
      className="font-body text-[13px] font-semibold text-[#1d4ed8] hover:underline whitespace-nowrap"
    >
      {actionLabel} →
    </button>
  </div>
);
