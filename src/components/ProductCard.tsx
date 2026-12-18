import React from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Product } from '../types';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
  modeOverride?: 'retail' | 'wholesale';
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, modeOverride }) => {
  const {
    shoppingMode,
    isApprovedBusinessCustomer,
    wishlistIds,
    toggleWishlist,
    addToCart,
    navigate,
  } = useMarketplace();

  const activeMode = modeOverride || shoppingMode;
  const isWholesaleView = activeMode === 'wholesale';
  const isWishlisted = wishlistIds.includes(product.id);

  const mrp = product.originalPrice && product.originalPrice > product.retailPrice
    ? product.originalPrice
    : Math.round(product.retailPrice * 1.25);

  const retailDiscount = Math.round(((mrp - product.retailPrice) / mrp) * 100);
  const wholesaleDiscount = Math.round(((mrp - product.wholesalePrice) / mrp) * 100);

  const handleBuyNow = () => {
    if (isWholesaleView && !isApprovedBusinessCustomer) {
      navigate('register');
      return;
    }
    addToCart(product, {
      mode: isWholesaleView ? 'wholesale' : 'retail',
      quantity: isWholesaleView ? product.moq : 1,
    });
    navigate('checkout');
  };

  const handleAdd = () => {
    if (isWholesaleView && !isApprovedBusinessCustomer) {
      navigate('register');
      return;
    }
    addToCart(product, {
      mode: isWholesaleView ? 'wholesale' : 'retail',
      quantity: isWholesaleView ? product.moq : 1,
    });
  };

  return (
    <article className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col h-full">
      {/* Image Container */}
      <div className="relative bg-surface-container aspect-[4/3] overflow-hidden group">
        <button
          type="button"
          onClick={() => navigate('product', product.id)}
          className="w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label={`View ${product.name}`}
        >
          <SmartImage
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </button>

        {/* Top-left Discount / Section Badge */}
        <span className="absolute top-2.5 left-2.5 inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-600 text-white font-label text-[11px] font-bold tabular-nums shadow-xs pointer-events-none">
          {isWholesaleView && isApprovedBusinessCustomer
            ? `${wholesaleDiscount}% B2B OFF`
            : `${retailDiscount}% OFF`}
        </span>

        {/* Top-right Wishlist Button (min 40px touch area) */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-2 right-2 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow-sm flex items-center justify-center transition-colors"
        >
          <span
            className={`material-symbols-outlined text-[19px] ${
              isWishlisted ? 'text-red-500' : 'text-slate-500'
            }`}
            style={isWishlisted ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden="true"
          >
            favorite
          </span>
        </button>
      </div>

      {/* Product Body */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-label text-[11px] text-text-secondary truncate">
              {product.categoryGroup}
            </span>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-700 text-white font-label text-[11px] font-semibold tabular-nums shrink-0">
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-[10px]" aria-hidden="true">★</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate('product', product.id)}
            className="text-left font-title text-[15px] sm:text-[16px] font-semibold text-text-primary hover:text-[#2563eb] transition-colors line-clamp-1"
          >
            {product.name}
          </button>

          <p className="font-label text-[11px] text-text-secondary tabular-nums mt-0.5">
            {product.reviewCount} verified reviews · {product.brand}
          </p>

          {/* Pricing Area */}
          {isWholesaleView ? (
            <div className="mt-2.5 p-2.5 rounded-xl bg-blue-50/70 border border-blue-100">
              {isApprovedBusinessCustomer ? (
                <>
                  <div className="flex items-baseline flex-wrap gap-1.5">
                    <span className="font-headline text-[18px] sm:text-[20px] font-bold text-[#1d4ed8] tabular-nums">
                      ₹{product.wholesalePrice.toLocaleString('en-IN')}
                    </span>
                    <span className="font-label text-[11px] text-text-secondary line-through tabular-nums">
                      ₹{mrp.toLocaleString('en-IN')}
                    </span>
                    <span className="font-label text-[11px] font-semibold text-emerald-700">
                      / pair
                    </span>
                  </div>
                  <p className="font-label text-[11px] text-[#1e40af] font-medium mt-0.5 tabular-nums">
                    Min Order: {product.moq} pairs · Stock: {product.stockQty}
                  </p>
                </>
              ) : (
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-1 text-[#1e40af]">
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                      lock
                    </span>
                    <span className="font-label text-[11px] font-semibold">
                      Wholesale Rate Locked
                    </span>
                  </div>
                  <p className="font-label text-[11px] text-text-secondary tabular-nums">
                    MOQ {product.moq} pairs · Approved B2B partners only
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-2 flex items-baseline flex-wrap gap-1.5">
              <span className="font-headline text-[18px] sm:text-[20px] font-bold text-text-primary tabular-nums">
                ₹{product.retailPrice.toLocaleString('en-IN')}
              </span>
              <span className="font-body text-[12px] text-text-secondary line-through tabular-nums">
                ₹{mrp.toLocaleString('en-IN')}
              </span>
              <span className="font-label text-[11px] font-bold text-emerald-700 tabular-nums">
                {retailDiscount}% off
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons: Add to Cart + Buy Now */}
        {isWholesaleView && !isApprovedBusinessCustomer ? (
          <button
            type="button"
            onClick={() => navigate('register')}
            className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-neutral hover:bg-neutral/90 text-white font-body text-[12px] sm:text-[13px] font-semibold transition-colors flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              verified_user
            </span>
            <span>Register Business to Unlock</span>
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border-subtle">
            <button
              type="button"
              onClick={handleAdd}
              className="min-h-[40px] px-2.5 py-2 rounded-xl border border-[#2563eb] text-[#1d4ed8] hover:bg-blue-50 font-body text-[12px] sm:text-[13px] font-semibold transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                add_shopping_cart
              </span>
              <span>{isWholesaleView ? `Add ${product.moq}` : 'Add to Cart'}</span>
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="min-h-[40px] px-2.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral font-body text-[12px] sm:text-[13px] font-bold transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                bolt
              </span>
              <span>{isWholesaleView ? 'Buy Bulk' : 'Buy Now'}</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
};
