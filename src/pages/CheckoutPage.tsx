import React, { useEffect, useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { SmartImage } from '../components/SmartImage';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    updateCartQty,
    removeCartItem,
    placeOrder,
    navigate,
    showToast,
    user,
    customerProfile,
    setIsPhoneAuthModalOpen,
    deliveryAddresses,
    selectedAddress,
    adminSettings,
  } = useMarketplace();

  const [buyerName, setBuyerName] = useState(
    customerProfile?.displayName || selectedAddress?.recipientName || 'Vikram Mehta'
  );
  const [buyerPhone, setBuyerPhone] = useState(
    user?.phoneNumber || selectedAddress?.phone || '+91 98201 44510'
  );
  const [shippingAddress, setShippingAddress] = useState(
    selectedAddress
      ? `${selectedAddress.street}, ${selectedAddress.city}, ${selectedAddress.state}`
      : '14 Marine Drive, Marine Lines, Mumbai'
  );
  const [pinCode, setPinCode] = useState(selectedAddress?.pinCode || '400001');
  const [paymentMethod, setPaymentMethod] = useState('Google Pay (UPI)');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (customerProfile?.displayName) setBuyerName(customerProfile.displayName);
    if (user?.phoneNumber) setBuyerPhone(user.phoneNumber);
  }, [customerProfile?.displayName, user?.phoneNumber]);

  const applySavedAddress = (addrId: string) => {
    const found = deliveryAddresses.find((a) => a.id === addrId);
    if (!found) return;
    setBuyerName(found.recipientName);
    setBuyerPhone(found.phone);
    setShippingAddress(`${found.street}, ${found.city}, ${found.state}`);
    setPinCode(found.pinCode);
    showToast(`Delivery address set to ${found.label}`);
  };

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalPairs = cart.reduce((sum, item) => sum + item.quantity, 0);
  const hasWholesale = cart.some((item) => item.mode === 'wholesale');

  let discount = 0;
  if (appliedCoupon === 'FESTIVAL20') discount = Math.round(subtotal * 0.2);
  else if (appliedCoupon === 'NARESH250') discount = Math.min(250, subtotal);
  else if (totalPairs >= 2 && !hasWholesale) discount = Math.round(subtotal * 0.1);

  const freeThreshold = adminSettings.freeShippingThreshold ?? 999;
  const gstPct = adminSettings.gstRatePct ?? 12;
  const shippingFee = subtotal >= freeThreshold || subtotal === 0 ? 0 : 79;
  const finalTotal = Math.max(0, subtotal - discount + shippingFee);
  const gstIncluded = Math.round((finalTotal * gstPct) / 100);
  const codAllowed = adminSettings.codEnabled && finalTotal <= adminSettings.maxCodAmount;

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (code === 'FESTIVAL20' || code === 'NARESH250') {
      setAppliedCoupon(code);
      showToast(`Coupon ${code} applied!`);
    } else {
      showToast('Try coupon FESTIVAL20 (20% off) or NARESH250 (₹250 off)');
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (paymentMethod.includes('COD') && !codAllowed) {
      showToast(
        !adminSettings.codEnabled
          ? 'Cash on Delivery is currently disabled by Admin. Please choose UPI or Card.'
          : `COD is limited to orders up to ₹${adminSettings.maxCodAmount.toLocaleString('en-IN')}. Please select UPI/Card/NEFT.`
      );
      return;
    }
    setIsSubmitting(true);
    try {
      await placeOrder({
        buyerName,
        buyerPhone,
        shippingAddress,
        pinCode,
        paymentMethod,
        couponCode: appliedCoupon,
      });
      navigate('orders');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="font-headline text-headline-lg text-text-primary">
            Shopping Bag &amp; All-India Checkout
          </h1>
          <p className="font-body text-body-sm text-text-secondary">
            Supports Retail single pairs and Party-to-Party Wholesale MOQ cartons with GST invoice.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('home')}
          className="font-body text-body-sm text-primary font-medium hover:underline"
        >
          ← Continue Shopping
        </button>
      </div>

      {!user && (
        <div className="bg-surface-container border border-border rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-[22px]" aria-hidden="true">
              smartphone
            </span>
            <p className="font-body text-body-sm text-text-primary">
              Sign in with your <strong>+91 mobile number &amp; 6-digit OTP</strong> to save this
              order to your account (no email or password required).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPhoneAuthModalOpen(true)}
            className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium shrink-0"
          >
            Login / Register via OTP
          </button>
        </div>
      )}

      {cart.length === 0 ? (
        <div className="bg-surface border border-border rounded-xl p-12 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[48px] text-text-muted">
            shopping_bag
          </span>
          <h2 className="font-headline text-headline-sm text-text-primary">
            Your shopping bag is empty
          </h2>
          <p className="font-body text-body-sm text-text-secondary max-w-md">
            Browse our latest running shoes, sneakers, and handcrafted leather formals to start an
            order.
          </p>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="mt-2 px-6 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium"
          >
            Explore Footwear Catalog
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleCheckoutSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left: Cart Items + Delivery Verification */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <section className="bg-surface border border-border rounded-xl p-6 shadow-sm flex flex-col gap-4">
              <h2 className="font-headline text-title-lg text-text-primary">
                Order Items ({totalPairs} Pairs)
              </h2>
              <div className="divide-y divide-border-subtle">
                {cart.map((item, idx) => (
                  <div
                    key={`${item.productId}-${item.size}-${item.mode}`}
                    className="py-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-16 rounded-lg overflow-hidden bg-surface-container border border-border shrink-0">
                        <SmartImage
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-title text-body-md font-semibold text-text-primary">
                          {item.name}
                        </p>
                        <p className="font-label text-label-sm text-text-secondary">
                          {item.size} · {item.color} ·{' '}
                          {item.mode === 'wholesale' ? `Wholesale MOQ (${item.moq}+)` : 'Retail'}
                        </p>
                        <p className="font-label text-label-sm text-primary tabular-nums">
                          ₹{item.unitPrice.toLocaleString('en-IN')} / pair
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="inline-flex items-center border border-border rounded-lg">
                        <button
                          type="button"
                          onClick={() => updateCartQty(idx, -1)}
                          className="px-3 py-1.5 hover:bg-surface-container"
                        >
                          −
                        </button>
                        <span className="px-3 py-1.5 font-body text-body-sm tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(idx, 1)}
                          className="px-3 py-1.5 hover:bg-surface-container"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-headline text-title-lg text-text-primary tabular-nums min-w-[90px] text-right">
                        ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCartItem(idx)}
                        className="text-text-secondary hover:text-error"
                        aria-label={`Remove ${item.name}`}
                      >
                        <span className="material-symbols-outlined text-[20px]">close</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Delivery & COD Verification Form */}
            <section className="bg-surface border border-border rounded-xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-headline text-title-lg text-text-primary">
                  Delivery Address &amp; Contact
                </h2>
                {deliveryAddresses.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {deliveryAddresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => applySavedAddress(addr.id)}
                        className="px-2.5 py-1 rounded-lg border border-border bg-surface-dim hover:border-primary font-label text-[11px] font-semibold"
                      >
                        Use {addr.label} ({addr.pinCode})
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-text-primary font-medium">
                    Full Name / Business Name
                  </label>
                  <input
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-text-primary font-medium">
                    Mobile Number (OTP Delivery)
                  </label>
                  <input
                    type="tel"
                    required
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-text-primary font-medium">
                    Shipping Street Address &amp; Landmark
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-text-primary font-medium">
                    All-India PIN Code
                  </label>
                  <input
                    type="text"
                    required
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-text-primary font-medium">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm"
                  >
                    <option>Google Pay (UPI)</option>
                    <option>PhonePe / Paytm (UPI)</option>
                    <option>HDFC / ICICI Credit &amp; Debit Card</option>
                    <option>NetBanking / B2B NEFT</option>
                    {codAllowed && <option>Cash on Delivery (COD)</option>}
                  </select>
                  {!codAllowed && (
                    <span className="font-label text-[11px] text-amber-800">
                      {!adminSettings.codEnabled
                        ? 'COD disabled by Admin'
                        : `COD available up to ₹${adminSettings.maxCodAmount.toLocaleString('en-IN')}`}
                    </span>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Right: Summary & Coupon */}
          <aside className="lg:col-span-5 bg-surface border border-border rounded-xl p-6 shadow-sm flex flex-col gap-5 sticky top-28">
            <h2 className="font-headline text-title-lg text-text-primary border-b border-border-subtle pb-3">
              Order &amp; GST Summary
            </h2>

            <div className="flex gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Coupon (FESTIVAL20 or NARESH250)"
                className="flex-1 bg-surface border border-border rounded-lg px-3.5 py-2 text-body-sm uppercase"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-dim border border-border font-body text-body-sm font-medium"
              >
                Apply
              </button>
            </div>

            <div className="flex flex-col gap-2.5 font-body text-body-sm border-b border-border-subtle pb-4">
              <div className="flex justify-between">
                <span className="text-text-secondary">Items Subtotal ({totalPairs} pairs)</span>
                <span className="tabular-nums font-medium">
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">
                  {appliedCoupon ? `Coupon (${appliedCoupon})` : 'Bundle / Volume Savings'}
                </span>
                <span className="tabular-nums text-success font-medium">
                  −₹{discount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">
                  All-India Courier (Free above ₹{freeThreshold.toLocaleString('en-IN')})
                </span>
                <span className="tabular-nums text-success font-medium">
                  {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Included GST ({gstPct}%)</span>
                <span className="tabular-nums text-text-secondary">
                  ₹{gstIncluded.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-title text-title-lg text-text-primary">Total Payable</span>
              <span className="font-headline text-headline-md text-primary tabular-nums">
                ₹{finalTotal.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-body text-body-md font-medium transition-colors disabled:opacity-60"
            >
              {isSubmitting ? 'Confirming Order...' : `Place Order · ₹${finalTotal.toLocaleString('en-IN')}`}
            </button>
            <p className="font-label text-label-sm text-text-secondary text-center">
              30-day free size exchange · Instant GST Tax Invoice generated
            </p>
          </aside>
        </form>
      )}
    </main>
  );
};
