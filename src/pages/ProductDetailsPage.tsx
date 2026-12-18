import React, { useMemo, useState } from 'react';
import { STITCH_IMAGES } from '../data/seedData';
import { useMarketplace } from '../context/MarketplaceContext';
import { SmartImage } from '../components/SmartImage';

export const ProductDetailsPage: React.FC = () => {
  const {
    selectedProduct,
    approvedProducts: products,
    language,
    toggleLanguage,
    addToCart,
    navigate,
    isApprovedBusinessCustomer,
    shoppingMode,
  } = useMarketplace();

  const isPubliclyApproved = selectedProduct.approvalStatus === 'Approved';

  const galleryThumbs = useMemo(
    () => [
      { url: selectedProduct.imageUrl, label: 'Side view' },
      { url: STITCH_IMAGES.hero_banner, label: 'Pair angle' },
      { url: STITCH_IMAGES.shoe_knit_black, label: 'Midnight Black colorway' },
      { url: STITCH_IMAGES.shoe_sneaker_white, label: 'Pure White colorway' },
    ],
    [selectedProduct]
  );

  const [activeThumbIdx, setActiveThumbIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(selectedProduct.colors[0] || 'Cobalt Blue');
  const [selectedSize, setSelectedSize] = useState(selectedProduct.sizes[1] || 'UK 7');
  const [orderMode, setOrderMode] = useState<'retail' | 'wholesale'>(
    shoppingMode === 'wholesale' && isApprovedBusinessCustomer ? 'wholesale' : 'retail'
  );
  const [wholesaleLots, setWholesaleLots] = useState(1);
  const [showVideoModal, setShowVideoModal] = useState(false);

  const relatedProducts = useMemo(
    () => products.filter((p) => p.id !== selectedProduct.id).slice(0, 4),
    [products, selectedProduct.id]
  );

  const compareTarget = relatedProducts[0] || selectedProduct;

  const colorSwatchMap: Record<string, string> = {
    'Cobalt Blue': 'bg-primary',
    'Matte Black': 'bg-neutral',
    'Pure White': 'bg-surface border border-border',
    'Tan Suede': 'bg-amber-700',
    'Espresso Brown': 'bg-amber-950',
    Espresso: 'bg-amber-950',
    'Varsity Navy': 'bg-blue-900',
    'Basalt Slate': 'bg-slate-600',
  };

  const handleAdd = (goCheckout: boolean) => {
    if (orderMode === 'wholesale' && !isApprovedBusinessCustomer) {
      navigate('register');
      return;
    }
    addToCart(selectedProduct, {
      size: selectedSize,
      color: selectedColor,
      mode: orderMode,
      quantity: orderMode === 'wholesale' ? selectedProduct.moq * wholesaleLots : 1,
    });
    if (goCheckout) {
      navigate('checkout');
    }
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-12">
      {/* Breadcrumb + Bilingual Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-4">
        <div className="flex items-center gap-2 font-body text-body-sm text-text-secondary">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="hover:text-primary transition-colors"
          >
            Marketplace
          </button>
          <span aria-hidden="true">/</span>
          <span>{selectedProduct.category}</span>
          <span aria-hidden="true">/</span>
          <span className="text-text-primary font-medium">{selectedProduct.name}</span>
        </div>

        <button
          type="button"
          onClick={toggleLanguage}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container border border-border font-label text-label-sm text-text-primary hover:border-primary transition-colors"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            translate
          </span>
          <span>{language === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}</span>
        </button>
      </div>

      {/* Product Gallery + Core Spec */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Multiple Photos & Video Preview */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="relative bg-surface-container border border-border rounded-xl overflow-hidden aspect-[4/3]">
            <SmartImage
              src={galleryThumbs[activeThumbIdx]?.url || selectedProduct.imageUrl}
              alt={selectedProduct.name}
              className="w-full h-full object-cover"
            />
            {selectedProduct.discountPct && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-error text-on-primary font-label text-label-sm font-medium tabular-nums">
                {selectedProduct.discountPct}% OFF
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowVideoModal(true)}
              className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral text-on-primary font-label text-label-sm hover:bg-neutral/90 transition-colors"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                play_circle
              </span>
              <span>Product Video (0:32)</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-3">
            {galleryThumbs.map((thumb, idx) => (
              <button
                key={thumb.label}
                type="button"
                onClick={() => setActiveThumbIdx(idx)}
                className={`rounded-lg overflow-hidden bg-surface-container aspect-[4/3] ${
                  activeThumbIdx === idx
                    ? 'border-2 border-primary'
                    : 'border border-border hover:border-primary/60'
                }`}
              >
                <SmartImage
                  src={thumb.url}
                  alt={thumb.label}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Product Info, Dual Pricing, Sizes, Colours, MOQ */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span className="font-label text-label-sm text-primary font-medium">
                Brand: {selectedProduct.brand} · Seller: {selectedProduct.sellerName || selectedProduct.manufacturer}
              </span>
              <span className="font-label text-label-sm text-text-primary font-medium tabular-nums">
                {selectedProduct.rating.toFixed(1)} ★ ({selectedProduct.reviewCount} Reviews)
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-text-primary">
              {selectedProduct.name}
            </h1>
            {!isPubliclyApproved && (
              <div className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-body text-[13px]">
                <strong>{selectedProduct.approvalStatus}:</strong> This seller product is hidden from customers until approved by Admin.
                {selectedProduct.rejectionReason ? ` Reason: ${selectedProduct.rejectionReason}` : ''}
              </div>
            )}
          </div>

          {/* Retail vs Wholesale Pricing Box */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-surface-dim border border-border rounded-xl p-4">
            <button
              type="button"
              onClick={() => setOrderMode('retail')}
              className={`text-left flex flex-col gap-0.5 p-2 rounded-lg transition-colors ${
                orderMode === 'retail' ? 'bg-surface ring-2 ring-primary' : 'hover:bg-surface/60'
              }`}
            >
              <span className="font-label text-label-sm text-text-secondary">
                {language === 'hi' ? 'खुदरा मूल्य (सिंगल पेयर)' : 'Retail Price (Single Pair)'}
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-headline text-headline-md text-text-primary tabular-nums">
                  ₹{selectedProduct.retailPrice.toLocaleString('en-IN')}
                </span>
                {selectedProduct.originalPrice && (
                  <span className="font-body text-body-sm text-text-secondary line-through tabular-nums">
                    ₹{selectedProduct.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isApprovedBusinessCustomer) {
                  setOrderMode('wholesale');
                } else {
                  navigate('register');
                }
              }}
              className={`text-left flex flex-col gap-0.5 p-2 rounded-lg transition-colors ${
                orderMode === 'wholesale' ? 'bg-surface ring-2 ring-primary' : 'hover:bg-surface/60'
              }`}
            >
              <span className="font-label text-label-sm text-primary font-medium">
                {language === 'hi'
                  ? `थोक मूल्य (MOQ: ${selectedProduct.moq} जोड़ी)`
                  : `Wholesale Price (MOQ: ${selectedProduct.moq} Pairs)`}
              </span>
              {isApprovedBusinessCustomer ? (
                <div className="flex items-baseline gap-2">
                  <span className="font-headline text-headline-md text-primary tabular-nums">
                    ₹{selectedProduct.wholesalePrice.toLocaleString('en-IN')}
                  </span>
                  <span className="font-label text-label-sm text-text-secondary">/ pair</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-text-secondary mt-0.5">
                  <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                    lock
                  </span>
                  <span className="font-label text-label-sm font-medium text-primary">
                    Register Business to Unlock
                  </span>
                </div>
              )}
            </button>
          </div>

          {orderMode === 'wholesale' && isApprovedBusinessCustomer && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-blue-50 border border-blue-200">
              <div>
                <p className="font-label text-label-sm text-[#1d4ed8] font-semibold">
                  Bulk Carton Quantity ({wholesaleLots} × {selectedProduct.moq} ={' '}
                  {wholesaleLots * selectedProduct.moq} Pairs)
                </p>
                <p className="font-label text-[11px] text-text-secondary tabular-nums">
                  Lot Subtotal: ₹
                  {(
                    wholesaleLots *
                    selectedProduct.moq *
                    selectedProduct.wholesalePrice
                  ).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="inline-flex items-center border border-blue-300 rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => setWholesaleLots((l) => Math.max(1, l - 1))}
                  className="px-3 py-1.5 font-semibold"
                >
                  −
                </button>
                <span className="px-3 py-1.5 font-body text-body-sm font-bold tabular-nums">
                  {wholesaleLots * selectedProduct.moq}
                </span>
                <button
                  type="button"
                  onClick={() => setWholesaleLots((l) => l + 1)}
                  className="px-3 py-1.5 font-semibold"
                >
                  +
                </button>
              </div>
            </div>
          )}

          {/* Stock & MOQ */}
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success/15 text-text-primary font-label text-label-sm font-medium tabular-nums">
              <span className="material-symbols-outlined text-body-md text-success" aria-hidden="true">
                check_circle
              </span>
              Stock Quantity: {selectedProduct.stockQty} Pairs Available
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-text-primary font-label text-label-sm tabular-nums">
              Minimum Order Quantity (Wholesale): {selectedProduct.moq} Pairs
            </span>
          </div>

          {/* Available Colours */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-text-primary font-medium">
              Selected Colour: {selectedColor}
            </span>
            <div className="flex items-center gap-3">
              {selectedProduct.colors.map((color) => {
                const active = selectedColor === color;
                return (
                  <button
                    key={color}
                    type="button"
                    aria-label={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-8 h-8 rounded-full ${
                      colorSwatchMap[color] || 'bg-slate-700'
                    } ${active ? 'ring-2 ring-primary ring-offset-2' : 'border border-border'}`}
                  />
                );
              })}
            </div>
          </div>

          {/* Available Sizes */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-text-primary font-medium">
              Available Sizes (UK / India)
            </span>
            <div className="flex flex-wrap gap-2">
              {selectedProduct.sizes.map((sz) => {
                const active = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-4 py-2 rounded-lg font-body text-body-sm tabular-nums transition-colors ${
                      active
                        ? 'border-2 border-primary bg-primary/10 text-primary-hover font-medium'
                        : 'border border-border bg-surface hover:border-primary'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={!isPubliclyApproved}
              onClick={() => handleAdd(false)}
              className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium px-6 py-3 rounded-lg transition-colors disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                shopping_bag
              </span>
              <span>
                {!isPubliclyApproved
                  ? 'Awaiting Admin Approval'
                  : orderMode === 'wholesale'
                  ? `Add Bulk Lot (${selectedProduct.moq * wholesaleLots} Pairs)`
                  : 'Add to Cart'}
              </span>
            </button>
            <button
              type="button"
              disabled={!isPubliclyApproved}
              onClick={() => handleAdd(true)}
              className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 bg-neutral hover:bg-neutral/90 text-on-primary font-body text-body-sm font-medium px-6 py-3 rounded-lg transition-colors disabled:opacity-50"
            >
              <span>Buy Now (Retail / Bulk)</span>
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById('comparison-section')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg border border-border bg-surface hover:bg-surface-container font-body text-body-sm text-text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                compare_arrows
              </span>
              <span>Compare</span>
            </button>
          </div>

          {/* Description */}
          <div className="pt-4 border-t border-border-subtle">
            <h2 className="font-title text-title-lg text-text-primary mb-1.5">
              Product Description
            </h2>
            <p className="font-body text-body-sm text-text-secondary text-pretty">
              {selectedProduct.description}
            </p>
          </div>
        </div>
      </section>

      {/* Customer Reviews & Product Comparison */}
      <section
        id="comparison-section"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-border-subtle pt-10"
      >
        <div className="lg:col-span-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-text-primary">
            Customer Reviews &amp; Ratings ({selectedProduct.rating.toFixed(1)} ★)
          </h2>
          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm font-medium text-text-primary">
                Vikram Mehta · Verified Buyer
              </span>
              <span className="font-label text-label-sm text-text-primary font-medium tabular-nums">
                5.0 ★
              </span>
            </div>
            <p className="font-body text-body-sm text-text-secondary">
              Super lightweight cushioning for 10K morning runs. Ordered 24 pairs for our retail
              shop as well—sizing is true to UK chart.
            </p>
          </div>
          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm font-medium text-text-primary">
                Ananya Joshi · Verified Buyer
              </span>
              <span className="font-label text-label-sm text-text-primary font-medium tabular-nums">
                4.5 ★
              </span>
            </div>
            <p className="font-body text-body-sm text-text-secondary">
              Breathable upper keeps feet cool even in humid weather. Clean finish and fast
              delivery.
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-text-primary">Product Comparison</h2>
          <div className="bg-surface border border-border rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-dim border-b border-border">
                <tr>
                  <th className="px-4 py-3 font-label text-label-sm text-text-secondary">Spec</th>
                  <th className="px-4 py-3 font-label text-label-sm text-primary font-medium">
                    {selectedProduct.name}
                  </th>
                  <th className="px-4 py-3 font-label text-label-sm text-text-primary">
                    {compareTarget.name}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle font-body text-body-sm">
                <tr>
                  <td className="px-4 py-3 text-text-secondary">Retail / Wholesale</td>
                  <td className="px-4 py-3 tabular-nums">
                    ₹{selectedProduct.retailPrice.toLocaleString('en-IN')} / ₹
                    {selectedProduct.wholesalePrice.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    ₹{compareTarget.retailPrice.toLocaleString('en-IN')} / ₹
                    {compareTarget.wholesalePrice.toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-text-secondary">MOQ</td>
                  <td className="px-4 py-3 tabular-nums">{selectedProduct.moq} Pairs</td>
                  <td className="px-4 py-3 tabular-nums">{compareTarget.moq} Pairs</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-text-secondary">Upper Material</td>
                  <td className="px-4 py-3">{selectedProduct.upperMaterial}</td>
                  <td className="px-4 py-3">{compareTarget.upperMaterial}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Related & Recently Viewed Products */}
      <section className="border-t border-border-subtle pt-10">
        <h2 className="font-headline text-headline-sm text-text-primary mb-6">
          Related &amp; Recently Viewed Products
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {relatedProducts.map((rel) => (
            <button
              key={rel.id}
              type="button"
              onClick={() => navigate('product', rel.id)}
              className="text-left bg-surface border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="bg-surface-container aspect-[4/3]">
                <SmartImage
                  src={rel.imageUrl}
                  alt={rel.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="font-title text-body-md font-semibold text-text-primary">
                    {rel.name}
                  </p>
                  <p className="font-label text-label-sm text-text-secondary tabular-nums">
                    ₹{rel.retailPrice.toLocaleString('en-IN')}
                  </p>
                </div>
                <span className="font-label text-label-sm text-primary font-medium">View</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Product Video Preview Modal */}
      {showVideoModal && (
        <div className="fixed inset-0 z-50 bg-neutral/70 flex items-center justify-center p-6">
          <div className="max-w-xl w-full bg-surface border border-border rounded-xl overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <h3 className="font-headline text-title-lg text-text-primary">
                {selectedProduct.name} — 360° Showcase
              </h3>
              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="relative aspect-video bg-neutral flex items-center justify-center">
              <SmartImage
                src={selectedProduct.imageUrl}
                alt={selectedProduct.name}
                className="w-full h-full object-cover opacity-75"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-on-primary bg-neutral/40 p-6 text-center gap-2">
                <span className="material-symbols-outlined text-[48px] text-accent">
                  play_circle
                </span>
                <p className="font-headline text-title-lg">
                  Sole Flex &amp; Cushioning Walkthrough (0:32)
                </p>
                <p className="font-body text-body-sm text-on-primary/85">
                  Upper: {selectedProduct.upperMaterial} · SKU: {selectedProduct.sku}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
