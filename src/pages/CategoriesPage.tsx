import React, { useMemo, useState } from 'react';
import { MARKETPLACE_CATEGORIES } from '../data/seedData';
import { useMarketplace } from '../context/MarketplaceContext';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';

export const CategoriesPage: React.FC = () => {
  const {
    approvedProducts: products,
    categories,
    language,
    shoppingMode,
    setShoppingMode,
    activeCategoryFilter,
    setActiveCategoryFilter,
  } = useMarketplace();

  const displayCategories = useMemo(() => {
    const live = categories.filter((c) => c.active);
    if (live.length > 0) {
      return [...live]
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((c) => ({
          id: c.id,
          filterKey: c.slug,
          label: c.label,
          labelHi: c.labelHi,
          imageUrl: c.imageUrl,
        }));
    }
    return MARKETPLACE_CATEGORIES.map((c) => ({
      id: c.id,
      filterKey: c.filterKey,
      label: c.label,
      labelHi: c.labelHi,
      imageUrl: c.imageUrl,
    }));
  }, [categories]);

  const [selectedCat, setSelectedCat] = useState<string>(
    activeCategoryFilter || displayCategories[0]?.filterKey || MARKETPLACE_CATEGORIES[0].filterKey
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    displayCategories.forEach((cat) => {
      counts[cat.filterKey] = products.filter(
        (p) =>
          p.categoryGroup.toLowerCase() === cat.filterKey.toLowerCase() ||
          p.category.toLowerCase().includes(cat.filterKey.toLowerCase())
      ).length;
    });
    return counts;
  }, [displayCategories, products]);

  const matchingProducts = useMemo(() => {
    return products.filter(
      (p) =>
        p.categoryGroup.toLowerCase() === selectedCat.toLowerCase() ||
        p.category.toLowerCase().includes(selectedCat.toLowerCase())
    );
  }, [products, selectedCat]);

  return (
    <main className="flex-1 bg-surface-dim">
      <div className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-[22px] sm:text-[28px] font-bold text-text-primary">
              {language === 'hi' ? 'सभी फुटवियर श्रेणियाँ' : 'All Footwear Categories'}
            </h1>
            <p className="font-body text-[13px] text-text-secondary">
              Browse all {displayCategories.length} footwear collections for Retail &amp; B2B
              Wholesale orders
            </p>
          </div>
          <div className="inline-flex rounded-xl bg-surface-container p-1 border border-border">
            <button
              type="button"
              onClick={() => setShoppingMode('retail')}
              className={`px-3.5 py-1.5 rounded-lg font-body text-[13px] font-semibold ${
                shoppingMode === 'retail'
                  ? 'bg-[#2563eb] text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Retail
            </button>
            <button
              type="button"
              onClick={() => setShoppingMode('wholesale')}
              className={`px-3.5 py-1.5 rounded-lg font-body text-[13px] font-semibold ${
                shoppingMode === 'wholesale'
                  ? 'bg-neutral text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Wholesale
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-6 flex flex-col gap-8">
        {/* Category Cards Grid */}
        <section aria-label="Footwear Categories" className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {displayCategories.map((cat) => {
            const active = selectedCat === cat.filterKey;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCat(cat.filterKey);
                  setActiveCategoryFilter(cat.filterKey);
                }}
                className={`text-left rounded-2xl p-3 border transition-all flex items-center gap-3 ${
                  active
                    ? 'bg-[#eff6ff] border-[#2563eb] ring-2 ring-[#2563eb]/20 shadow-xs'
                    : 'bg-surface border-border hover:border-[#2563eb]/50'
                }`}
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-surface-container shrink-0">
                  <SmartImage
                    src={cat.imageUrl}
                    alt={cat.label}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p
                    className={`font-title text-[14px] font-semibold truncate ${
                      active ? 'text-[#1d4ed8]' : 'text-text-primary'
                    }`}
                  >
                    {language === 'hi' ? cat.labelHi : cat.label}
                  </p>
                  <p className="font-label text-[11px] text-text-secondary truncate">
                    {categoryCounts[cat.filterKey] || 0} styles
                  </p>
                </div>
              </button>
            );
          })}
        </section>

        {/* Filtered Products for Selected Category */}
        <section>
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-headline text-[19px] sm:text-[22px] font-bold text-text-primary">
              {selectedCat} ({matchingProducts.length})
            </h2>
          </div>

          {matchingProducts.length === 0 ? (
            <div className="bg-surface border border-border rounded-2xl p-8 text-center">
              <p className="font-body text-body-md text-text-secondary">
                No products matched this category yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {matchingProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
