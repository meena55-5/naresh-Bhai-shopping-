import React, { useMemo } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ProductCard } from '../components/ProductCard';

export const BestDealsPage: React.FC = () => {
  const {
    approvedProducts: products,
    offers,
    shoppingMode,
    setShoppingMode,
    showToast,
    navigate,
  } = useMarketplace();

  const discountedProducts = useMemo(() => {
    return [...products]
      .map((p) => {
        const mrp = p.originalPrice || Math.round(p.retailPrice * 1.25);
        const pct = Math.round(((mrp - p.retailPrice) / mrp) * 100);
        return { product: p, pct };
      })
      .sort((a, b) => b.pct - a.pct);
  }, [products]);

  const activeOffers = offers.filter((o) => o.active);

  return (
    <main className="flex-1 bg-surface-dim">
      <section className="bg-gradient-to-r from-[#1e3a8a] via-[#2563eb] to-[#1d4ed8] text-white">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-amber-400 text-neutral font-label text-[11px] font-bold mb-2">
              FLASH DEALS &amp; SEASONAL COUPONS
            </span>
            <h1 className="font-headline text-[24px] sm:text-[32px] font-bold text-white">
              Best Deals &amp; Offers
            </h1>
            <p className="font-body text-[14px] text-blue-100 mt-1">
              Save up to 40% on top-rated shoes, sandals, heels, kids footwear &amp; bulk lots.
            </p>
          </div>
          <div className="inline-flex rounded-xl bg-white/15 p-1 border border-white/25">
            <button
              type="button"
              onClick={() => setShoppingMode('retail')}
              className={`px-3.5 py-1.5 rounded-lg font-body text-[13px] font-semibold ${
                shoppingMode === 'retail' ? 'bg-white text-[#1d4ed8]' : 'text-white'
              }`}
            >
              Retail Deals
            </button>
            <button
              type="button"
              onClick={() => setShoppingMode('wholesale')}
              className={`px-3.5 py-1.5 rounded-lg font-body text-[13px] font-semibold ${
                shoppingMode === 'wholesale' ? 'bg-amber-400 text-neutral' : 'text-white'
              }`}
            >
              Wholesale Deals
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-6 flex flex-col gap-8">
        {/* Active Offers & Coupon Codes */}
        {activeOffers.length > 0 && (
          <section>
            <h2 className="font-headline text-[19px] sm:text-[22px] font-bold text-text-primary mb-3">
              Active Promotional Coupons
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {activeOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="bg-surface border border-border rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1d4ed8] font-label text-[11px] font-bold">
                        {offer.tag}
                      </span>
                      <span className="font-headline text-[14px] font-bold text-emerald-700">
                        {offer.discountText}
                      </span>
                    </div>
                    <h3 className="font-title text-[16px] font-bold text-text-primary">
                      {offer.title}
                    </h3>
                    <p className="font-body text-[13px] text-text-secondary mt-1">
                      {offer.description}
                    </p>
                  </div>
                  {offer.couponCode ? (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(offer.couponCode || '');
                        showToast(`Coupon ${offer.couponCode} copied!`);
                      }}
                      className="w-fit px-3.5 py-1.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-label text-[12px] font-semibold"
                    >
                      Copy Code: {offer.couponCode}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate('register')}
                      className="w-fit px-3.5 py-1.5 rounded-lg bg-neutral text-white font-label text-[12px] font-semibold"
                    >
                      Register Business →
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Sorted Best Deal Footwear */}
        <section>
          <h2 className="font-headline text-[19px] sm:text-[22px] font-bold text-text-primary mb-4">
            Biggest Discounts Today ({discountedProducts.length})
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {discountedProducts.map(({ product }) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};
