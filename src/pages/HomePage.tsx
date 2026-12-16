import React, { useMemo } from 'react';
import { MARKETPLACE_CATEGORIES, STITCH_IMAGES } from '../data/seedData';
import { useMarketplace } from '../context/MarketplaceContext';
import { Product } from '../types';
import { SmartImage } from '../components/SmartImage';

export const HomePage: React.FC = () => {
  const {
    products,
    language,
    searchQuery,
    setSearchQuery,
    activeCategoryFilter,
    setActiveCategoryFilter,
    addToCart,
    navigate,
  } = useMarketplace();

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        !activeCategoryFilter ||
        p.categoryGroup.toLowerCase() === activeCategoryFilter.toLowerCase() ||
        p.category.toLowerCase().includes(activeCategoryFilter.toLowerCase());
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, searchQuery, activeCategoryFilter]);

  const isFiltering = Boolean(searchQuery.trim() || activeCategoryFilter);

  const bySection = (sec: Product['section']) =>
    products.filter((p) => p.section === sec).slice(0, 4);

  const latestList = bySection('latest');
  const trendingList = bySection('trending');
  const bestSellingList = bySection('bestselling');
  const newArrivalsList = bySection('newarrival');
  const discountList = bySection('discount');
  const recommendedList = bySection('recommended');

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main id="top" className="flex-1">
      {/* Promotional Banners Section */}
      <section aria-label="Promotional Banners" className="max-w-7xl mx-auto px-6 pt-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Primary Hero Banner */}
          <div className="lg:col-span-12 relative rounded-xl overflow-hidden border border-border min-h-[380px] flex items-center bg-neutral">
            <SmartImage
              src={STITCH_IMAGES.hero_banner}
              alt="AeroStride Velocity Pro running sneakers in cobalt blue and white"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-neutral via-neutral/85 to-neutral/20" />
            <div className="relative z-10 max-w-xl p-8 md:p-12 flex flex-col items-start gap-4">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-accent text-neutral font-label text-label-sm font-medium">
                {language === 'hi' ? 'सीज़न फ्लैगशिप रिलीज़' : 'Season Flagship Release'}
              </span>
              <h1 className="font-display text-display-lg text-on-primary text-balance">
                {language === 'hi'
                  ? 'हर कदम के लिए बेहतरीन इंजीनियरिंग'
                  : 'Engineered for Every Mile Ahead'}
              </h1>
              <p className="font-body text-body-md text-on-primary/90 text-pretty max-w-prose">
                {language === 'hi'
                  ? 'नरेश भाई मार्केटप्लेस पर खुदरा और थोक (B2B MOQ) कीमतों के साथ एरोस्ट्राइड और हस्तनिर्मित लेदर जूते देखें।'
                  : 'Discover the AeroStride Velocity Pro alongside curated athletic, casual, and handcrafted leather footwear at Naresh Bhai.'}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => scrollTo('latest-products')}
                  className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium px-6 py-3 rounded-lg transition-colors"
                >
                  Shop New Collection
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo('discount-products')}
                  className="inline-flex items-center justify-center gap-2 bg-surface hover:bg-surface-container text-text-primary font-body text-body-sm font-medium px-6 py-3 rounded-lg transition-colors"
                >
                  View Flash Deals
                </button>
              </div>
            </div>
          </div>

          {/* Secondary Promotional Banner 1 */}
          <button
            type="button"
            onClick={() => navigate('product', 'ridgegrip-gtx')}
            className="lg:col-span-6 group relative rounded-xl overflow-hidden border border-border min-h-[220px] flex items-end text-left bg-neutral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <SmartImage
              src={STITCH_IMAGES.promo_trail}
              alt="All-terrain trail running boots on wet basalt stone"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral via-neutral/70 to-transparent" />
            <div className="relative z-10 p-6 flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-accent font-medium uppercase tracking-wider">
                Outdoor Performance
              </span>
              <h2 className="font-headline text-headline-sm text-on-primary">
                All-Terrain Trail Series
              </h2>
              <p className="font-body text-body-sm text-on-primary">
                Waterproof grip built for rugged paths →
              </p>
            </div>
          </button>

          {/* Secondary Promotional Banner 2 */}
          <button
            type="button"
            onClick={() => navigate('product', 'kensington-brogue')}
            className="lg:col-span-6 group relative rounded-xl overflow-hidden border border-border min-h-[220px] flex items-end text-left bg-neutral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <SmartImage
              src={STITCH_IMAGES.promo_formal}
              alt="Handcrafted espresso leather Oxford dress shoes"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral via-neutral/70 to-transparent" />
            <div className="relative z-10 p-6 flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-accent font-medium uppercase tracking-wider">
                Heritage Craft
              </span>
              <h2 className="font-headline text-headline-sm text-on-primary">
                Artisan Leather Formals
              </h2>
              <p className="font-body text-body-sm text-on-primary">
                Full-grain comfort for office &amp; occasions →
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Shop by Category */}
      <section
        id="shop-by-category"
        aria-label="Shop by Category"
        className="max-w-7xl mx-auto px-6 py-10 border-t border-border-subtle"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-headline text-headline-md text-text-primary">
              {language === 'hi' ? 'श्रेणी के अनुसार खरीदें' : 'Shop by Category'}
            </h2>
            <p className="font-body text-body-sm text-text-secondary">
              Explore footwear for men, women, and kids across every occasion and style.
            </p>
          </div>
          {activeCategoryFilter ? (
            <button
              type="button"
              onClick={() => setActiveCategoryFilter(null)}
              className="font-body text-body-sm font-medium text-primary hover:text-primary-hover transition-colors"
            >
              Clear filter ({activeCategoryFilter}) ×
            </button>
          ) : (
            <button
              type="button"
              onClick={() => scrollTo('latest-products')}
              className="font-body text-body-sm text-primary hover:text-primary-hover transition-colors"
            >
              View all styles →
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4 items-stretch">
          {MARKETPLACE_CATEGORIES.map((cat) => {
            const active = activeCategoryFilter === cat.filterKey;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setActiveCategoryFilter(active ? null : cat.filterKey)
                }
                className={`group rounded-xl p-4 flex flex-col items-center justify-center text-center gap-2.5 h-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  active
                    ? 'bg-primary/5 border-2 border-primary'
                    : 'bg-surface border border-border hover:border-primary'
                }`}
              >
                <span className="w-11 h-11 rounded-full bg-surface-container group-hover:bg-primary/10 text-primary flex items-center justify-center transition-colors">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    {cat.icon}
                  </span>
                </span>
                <span className="font-body text-body-sm text-text-primary group-hover:text-primary transition-colors">
                  {language === 'hi' ? cat.labelHi : cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Search / Category Filter Results */}
      {isFiltering && (
        <section className="max-w-7xl mx-auto px-6 py-10 border-t border-border-subtle">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-headline text-headline-md text-text-primary">
                Filtered Catalog ({filteredProducts.length})
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                {activeCategoryFilter ? `Category: ${activeCategoryFilter}` : ''}
                {activeCategoryFilter && searchQuery ? ' · ' : ''}
                {searchQuery ? `Search: "${searchQuery}"` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategoryFilter(null);
              }}
              className="px-4 py-2 rounded-lg border border-border bg-surface-container hover:bg-surface-dim font-body text-body-sm text-text-primary"
            >
              Reset Filters
            </button>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-surface-dim border border-border rounded-xl p-10 text-center flex flex-col items-center gap-3">
              <p className="font-title text-title-lg text-text-primary">No matching footwear found</p>
              <p className="font-body text-body-sm text-text-secondary">
                Try clearing your category filter or searching for sneakers, loafers, or running shoes.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={() => navigate('product', product.id)}
                  onAdd={() => addToCart(product)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 1. Latest Products */}
      <section id="latest-products" className="max-w-7xl mx-auto px-6 py-10 border-t border-border-subtle">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-headline text-headline-md text-text-primary">Latest Products</h2>
            <p className="font-body text-body-sm text-text-secondary">
              Freshly added styles across running, court, and everyday comfort.
            </p>
          </div>
          <button
            type="button"
            onClick={() => scrollTo('new-arrivals')}
            className="font-body text-body-sm font-medium text-primary hover:text-primary-hover transition-colors"
          >
            Browse all latest →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {latestList.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={() => navigate('product', product.id)}
              onAdd={() => addToCart(product)}
            />
          ))}
        </div>
      </section>

      {/* 2. Trending Products */}
      <section id="trending-products" className="bg-surface-dim py-10 border-t border-border-subtle">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-headline text-headline-md text-text-primary">Trending Products</h2>
              <p className="font-body text-body-sm text-text-secondary">
                Most-viewed footwear picks across the marketplace this week.
              </p>
            </div>
            <span className="font-label text-label-sm text-text-secondary">Updated hourly</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {trendingList.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                variant="rating"
                onSelect={() => navigate('product', product.id)}
                onAdd={() => addToCart(product)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Best Selling Products */}
      <section id="best-selling" className="max-w-7xl mx-auto px-6 py-10 border-t border-border-subtle">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-headline text-headline-md text-text-primary">
              Best Selling Products
            </h2>
            <p className="font-body text-body-sm text-text-secondary">
              Top-rated customer favorites trusted for daily wear and performance.
            </p>
          </div>
          <button
            type="button"
            onClick={() => scrollTo('recommended-products')}
            className="font-body text-body-sm font-medium text-primary hover:text-primary-hover transition-colors"
          >
            See top picks →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {bestSellingList.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              badgeTone="accent"
              onSelect={() => navigate('product', product.id)}
              onAdd={() => addToCart(product)}
            />
          ))}
        </div>
      </section>

      {/* 4. New Arrivals */}
      <section id="new-arrivals" className="bg-surface-dim py-10 border-t border-border-subtle">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-headline text-headline-md text-text-primary">New Arrivals</h2>
              <p className="font-body text-body-sm text-text-secondary">
                Just landed this week — limited initial size runs available.
              </p>
            </div>
            <button
              type="button"
              onClick={() => scrollTo('latest-products')}
              className="font-body text-body-sm font-medium text-primary hover:text-primary-hover transition-colors"
            >
              View new drops →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {newArrivalsList.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                badgeTone="primary"
                compactButton
                onSelect={() => navigate('product', product.id)}
                onAdd={() => addToCart(product)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Special Offers */}
      <section id="special-offers" className="max-w-7xl mx-auto px-6 py-10 border-t border-border-subtle">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-headline text-headline-md text-text-primary">Special Offers</h2>
            <p className="font-body text-body-sm text-text-secondary">
              Exclusive bundles and seasonal perks curated for Naresh Bhai shoppers.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          <div className="bg-primary text-on-primary rounded-xl p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="inline-flex w-fit items-center px-2.5 py-0.5 rounded-full bg-accent text-neutral font-label text-label-sm font-medium">
                Bundle &amp; Save
              </span>
              <h3 className="font-headline text-headline-sm text-on-primary">
                Buy 2 Pairs, Get 20% Off
              </h3>
              <p className="font-body text-body-sm text-on-primary/90">
                Mix any running sneakers, loafers, or recovery slides. Use code{' '}
                <strong>FESTIVAL20</strong> in your bag.
              </p>
            </div>
            <button
              type="button"
              onClick={() => scrollTo('discount-products')}
              className="w-fit inline-flex items-center gap-1.5 font-body text-body-sm font-medium text-on-primary underline underline-offset-4"
            >
              Shop Bundle Eligible →
            </button>
          </div>

          <div className="bg-surface-container border border-border rounded-xl p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="inline-flex w-fit items-center px-2.5 py-0.5 rounded-full bg-neutral text-on-primary font-label text-label-sm">
                Weekend Flash
              </span>
              <h3 className="font-headline text-headline-sm text-text-primary">
                Complimentary Care Kit
              </h3>
              <p className="font-body text-body-sm text-text-secondary">
                Free cedar shoe trees &amp; leather balm on formal footwear orders over ₹3,000.
              </p>
            </div>
            <button
              type="button"
              onClick={() => scrollTo('best-selling')}
              className="w-fit inline-flex items-center gap-1.5 font-body text-body-sm font-medium text-primary hover:text-primary-hover"
            >
              Explore Formals →
            </button>
          </div>

          <div className="bg-surface-container border border-border rounded-xl p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="inline-flex w-fit items-center px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-label text-label-sm">
                B2B Wholesale Perk
              </span>
              <h3 className="font-headline text-headline-sm text-text-primary">
                Party-to-Party MOQ Slabs
              </h3>
              <p className="font-body text-body-sm text-text-secondary">
                Register as a Manufacturer, Wholesaler, Distributor, or Retailer for factory-direct
                rates &amp; GST invoices.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('register')}
              className="w-fit inline-flex items-center gap-1.5 font-body text-body-sm font-medium text-primary hover:text-primary-hover"
            >
              Register Business →
            </button>
          </div>
        </div>
      </section>

      {/* 6. Discount Products */}
      <section id="discount-products" className="bg-surface-dim py-10 border-t border-border-subtle">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-headline text-headline-md text-text-primary">Discount Products</h2>
              <p className="font-body text-body-sm text-text-secondary">
                Limited-time markdowns up to 40% off across select silhouettes.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-text-primary font-medium tabular-nums">
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
                schedule
              </span>
              Ends in 14h 22m
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {discountList.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                badgeTone="error"
                onSelect={() => navigate('product', product.id)}
                onAdd={() => addToCart(product)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Recommended Products */}
      <section id="recommended-products" className="max-w-7xl mx-auto px-6 py-12 border-t border-border-subtle">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-headline text-headline-md text-text-primary">
              Recommended Products
            </h2>
            <p className="font-body text-body-sm text-text-secondary">
              Tailored picks based on popular fit profiles and seasonal versatility.
            </p>
          </div>
          <button
            type="button"
            onClick={() => scrollTo('top')}
            className="font-body text-body-sm font-medium text-primary hover:text-primary-hover transition-colors"
          >
            Back to top ↑
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {recommendedList.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              compactButton
              onSelect={() => navigate('product', product.id)}
              onAdd={() => addToCart(product)}
            />
          ))}
        </div>
      </section>
    </main>
  );
};

interface ProductCardProps {
  product: Product;
  variant?: 'action' | 'rating';
  badgeTone?: 'neutral' | 'accent' | 'primary' | 'error';
  compactButton?: boolean;
  onSelect: () => void;
  onAdd: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  variant = 'action',
  badgeTone = 'neutral',
  compactButton = false,
  onSelect,
  onAdd,
}) => {
  const badgeClasses: Record<string, string> = {
    neutral: 'bg-neutral text-on-primary',
    accent: 'bg-accent text-neutral font-medium',
    primary: 'bg-primary text-on-primary',
    error: 'bg-error text-on-primary font-medium tabular-nums',
  };

  return (
    <article className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
      <button
        type="button"
        onClick={onSelect}
        className="relative bg-surface-container aspect-[4/3] overflow-hidden text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <SmartImage
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.badge && (
          <span
            className={`absolute top-3 left-3 inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${badgeClasses[badgeTone]}`}
          >
            {product.badge}
          </span>
        )}
      </button>

      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <header>
          <p className="font-label text-label-sm text-text-secondary mb-1">
            {product.category}
          </p>
          <button
            type="button"
            onClick={onSelect}
            className="text-left font-title text-title-lg text-text-primary hover:text-primary transition-colors"
          >
            {product.name}
          </button>
          <p className="font-label text-label-sm text-text-secondary mt-0.5 tabular-nums">
            Wholesale: ₹{product.wholesalePrice.toLocaleString('en-IN')} · MOQ {product.moq}
          </p>
        </header>

        {variant === 'rating' ? (
          <div className="pt-2 border-t border-border-subtle flex items-center justify-between gap-2">
            <div>
              <p className="font-headline text-title-lg text-text-primary tabular-nums">
                ₹{product.retailPrice.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-label text-label-sm text-text-primary font-medium tabular-nums">
                {product.rating.toFixed(1)} ★
              </span>
              <button
                type="button"
                onClick={onAdd}
                className="font-body text-body-sm font-medium text-primary hover:text-primary-hover"
              >
                + Add
              </button>
            </div>
          </div>
        ) : (
          <footer className="pt-2 border-t border-border-subtle flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-headline text-title-lg text-text-primary tabular-nums">
                ₹{product.retailPrice.toLocaleString('en-IN')}
              </span>
              {product.originalPrice && (
                <span className="font-body text-body-sm text-text-secondary line-through tabular-nums">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            {compactButton ? (
              <button
                type="button"
                onClick={onAdd}
                className="font-body text-body-sm font-medium text-primary hover:text-primary-hover whitespace-nowrap"
              >
                + Add
              </button>
            ) : (
              <button
                type="button"
                onClick={onAdd}
                className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
              >
                Add to Bag
              </button>
            )}
          </footer>
        )}
      </div>
    </article>
  );
};
