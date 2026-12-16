import React from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { SmartImage } from './SmartImage';

export const BagDrawer: React.FC = () => {
  const {
    cart,
    isBagDrawerOpen,
    setIsBagDrawerOpen,
    updateCartQty,
    removeCartItem,
    navigate,
  } = useMarketplace();

  if (!isBagDrawerOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const freeShippingThreshold = 999;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-neutral/50 backdrop-blur-xs">
      <div
        className="w-full max-w-md bg-surface h-full shadow-2xl border-l border-border flex flex-col"
        role="dialog"
        aria-label="Shopping Bag"
      >
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="font-headline text-title-lg text-text-primary">Your Shopping Bag</h2>
            <p className="font-label text-label-sm text-text-secondary">
              Retail &amp; Wholesale MOQ items
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsBagDrawerOpen(false)}
            aria-label="Close bag"
            className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-dim flex items-center justify-center text-text-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
          {cart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-12">
              <span
                className="material-symbols-outlined text-[42px] text-text-muted"
                aria-hidden="true"
              >
                shopping_bag
              </span>
              <p className="font-title text-title-lg text-text-primary">Your bag is empty</p>
              <p className="font-body text-body-sm text-text-secondary max-w-xs">
                Explore running shoes, sneakers, and handcrafted leather formals to add pairs to
                your bag.
              </p>
              <button
                type="button"
                onClick={() => setIsBagDrawerOpen(false)}
                className="mt-2 px-5 py-2.5 rounded-lg bg-primary text-on-primary font-body text-body-sm font-medium"
              >
                Browse Footwear
              </button>
            </div>
          ) : (
            cart.map((item, idx) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}-${item.mode}`}
                className="flex gap-4 p-3 rounded-xl bg-surface-dim border border-border"
              >
                <div className="w-20 h-16 rounded-lg overflow-hidden bg-surface-container shrink-0 border border-border-subtle">
                  <SmartImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-body text-body-sm font-semibold text-text-primary truncate">
                        {item.name}
                      </p>
                      <p className="font-label text-label-sm text-text-secondary">
                        {item.size} · {item.color} ·{' '}
                        {item.mode === 'wholesale' ? `Bulk (MOQ ${item.moq})` : 'Retail'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCartItem(idx)}
                      aria-label={`Remove ${item.name}`}
                      className="text-text-secondary hover:text-error"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center border border-border rounded-lg bg-surface">
                      <button
                        type="button"
                        onClick={() => updateCartQty(idx, -1)}
                        className="px-2.5 py-1 text-text-primary hover:bg-surface-container"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="px-2.5 py-1 font-label text-label-sm tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(idx, 1)}
                        className="px-2.5 py-1 text-text-primary hover:bg-surface-container"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-headline text-body-md font-semibold text-text-primary tabular-nums">
                      ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-border bg-surface-dim flex flex-col gap-3">
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-text-secondary">Delivery (All India)</span>
              <span className="font-medium text-success">
                {subtotal >= freeShippingThreshold ? 'FREE' : '₹79'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md font-medium text-text-primary">Subtotal</span>
              <span className="font-headline text-headline-sm text-text-primary tabular-nums">
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsBagDrawerOpen(false);
                navigate('checkout');
              }}
              className="w-full py-3 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium transition-colors"
            >
              Proceed to Checkout (Retail / B2B)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
