import React, { useEffect, useRef, useState } from 'react';
import { type ConfirmationResult, type RecaptchaVerifier } from 'firebase/auth';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  formatPhoneAuthError,
  isValidIndianMobile,
  normalizeIndianMobile,
  sendIndianPhoneOtp,
  verifyIndianPhoneOtp,
} from '../firebase';
import { SmartImage } from '../components/SmartImage';

const OTP_RESEND_SECONDS = 45;

export const AccountPage: React.FC = () => {
  const {
    user,
    customerProfile,
    updateCustomerDisplayName,
    isAdminUser,
    completePhoneAuthSession,
    handleSignOut,
    orders,
    deliveryAddresses,
    selectedAddress,
    selectDeliveryAddress,
    deleteDeliveryAddress,
    setIsAddressModalOpen,
    wishlistIds,
    approvedProducts: products,
    toggleWishlist,
    addToCart,
    isApprovedBusinessCustomer,
    approvedBusinessName,
    hasPendingBusinessApp,
    customers,
    isSyncingData,
    navigate,
    showToast,
  } = useMarketplace();

  const myCustomerRecord = user
    ? customers.find((c) => c.uid === user.uid || c.id === user.uid)
    : undefined;

  // Inline +91 OTP state (no email/password needed)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [fullName, setFullName] = useState('');
  const [mobileDigits, setMobileDigits] = useState('');
  const [otpDigits, setOtpDigits] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Logged-in profile edit state
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(customerProfile?.displayName || '');
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'addresses' | 'wishlist'>(
    'overview'
  );

  const recaptchaRef = useRef<HTMLDivElement | null>(null);
  const verifierRef = useRef<RecaptchaVerifier | null>(null);
  const confirmationRef = useRef<ConfirmationResult | null>(null);

  useEffect(() => {
    setNameInput(customerProfile?.displayName || user?.displayName || '');
  }, [customerProfile?.displayName, user?.displayName]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMsg(null);

    if (authMode === 'register' && fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name to register.');
      return;
    }

    const cleanDigits = normalizeIndianMobile(mobileDigits);
    if (!isValidIndianMobile(cleanDigits)) {
      setErrorMsg('Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    if (!recaptchaRef.current) {
      setErrorMsg('Security check container unavailable. Please refresh and try again.');
      return;
    }

    setSending(true);
    if (verifierRef.current) {
      try {
        verifierRef.current.clear();
      } catch {
        // Ignore cleanup errors
      }
      verifierRef.current = null;
    }

    try {
      const { confirmationResult, verifier } = await sendIndianPhoneOtp(
        cleanDigits,
        recaptchaRef.current
      );
      confirmationRef.current = confirmationResult;
      verifierRef.current = verifier;
      setStep('otp');
      setOtpDigits('');
      setCountdown(OTP_RESEND_SECONDS);
      showToast(`6-digit OTP sent to +91 ${cleanDigits}`);
    } catch (err) {
      setErrorMsg(formatPhoneAuthError(err));
    } finally {
      setSending(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!confirmationRef.current) {
      setErrorMsg('OTP session expired. Request a fresh OTP.');
      setStep('phone');
      return;
    }

    const cleanOtp = otpDigits.replace(/\D/g, '');
    if (cleanOtp.length !== 6) {
      setErrorMsg('Enter the complete 6-digit OTP.');
      return;
    }

    setVerifying(true);
    try {
      const verifiedUser = await verifyIndianPhoneOtp(
        confirmationRef.current,
        cleanOtp,
        authMode === 'register' ? fullName : undefined
      );
      await completePhoneAuthSession(verifiedUser, authMode === 'register' ? fullName : undefined);
      setStep('phone');
      setOtpDigits('');
    } catch (err) {
      setErrorMsg(formatPhoneAuthError(err));
    } finally {
      setVerifying(false);
    }
  };

  return (
    <main className="flex-1 bg-surface-dim">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-[#1e40af] to-[#2563eb] text-white">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[28px] text-amber-300" aria-hidden="true">
                account_circle
              </span>
            </div>
            <div>
              <h1 className="font-headline text-[21px] sm:text-[26px] font-bold text-white">
                {user
                  ? customerProfile?.displayName || user.displayName || 'Verified Shopper'
                  : 'My Account'}
              </h1>
              <p className="font-body text-[13px] text-blue-100 tabular-nums">
                {user
                  ? isAdminUser
                    ? `Admin: ${user.email}`
                    : user.phoneNumber || user.email
                  : 'Sign in with your +91 Indian mobile number & 6-digit OTP'}
              </p>
            </div>
          </div>

          {user && (
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-body text-[13px] font-semibold"
            >
              Log Out
            </button>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-6 flex flex-col gap-6">
        {/* Guest: +91 Mobile OTP Login / Register Card */}
        {!user && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 bg-surface border border-border rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-[20px] font-bold text-text-primary">
                  {authMode === 'login' ? 'Mobile Login (+91)' : 'New Customer Register'}
                </h2>
                <span className="px-2.5 py-0.5 rounded bg-blue-50 text-[#1d4ed8] font-label text-[11px] font-semibold">
                  Firebase OTP
                </span>
              </div>

              {step === 'phone' && (
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-surface-container border border-border-subtle">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setErrorMsg(null);
                    }}
                    className={`py-2 rounded-lg font-body text-[13px] font-semibold ${
                      authMode === 'login'
                        ? 'bg-white text-[#1d4ed8] shadow-xs'
                        : 'text-text-secondary'
                    }`}
                  >
                    Existing Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setErrorMsg(null);
                    }}
                    className={`py-2 rounded-lg font-body text-[13px] font-semibold ${
                      authMode === 'register'
                        ? 'bg-white text-[#1d4ed8] shadow-xs'
                        : 'text-text-secondary'
                    }`}
                  >
                    New Registration
                  </button>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 rounded-xl bg-error/10 border border-error/30 text-error font-body text-[13px]">
                  {errorMsg}
                </div>
              )}

              {step === 'phone' ? (
                <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
                  {authMode === 'register' && (
                    <div className="flex flex-col gap-1">
                      <label htmlFor="acc-reg-name" className="font-label text-label-sm text-text-primary">
                        Full Name
                      </label>
                      <input
                        id="acc-reg-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g., Rajesh Sharma"
                        className="px-3.5 py-2.5 rounded-xl border border-border bg-surface-dim text-body-sm"
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-1">
                    <label htmlFor="acc-mobile-num" className="font-label text-label-sm text-text-primary">
                      10-Digit Mobile Number
                    </label>
                    <div className="flex items-center rounded-xl border border-border bg-surface-dim focus-within:border-[#2563eb] overflow-hidden">
                      <span className="px-3.5 py-2.5 bg-surface-container border-r border-border font-body text-body-sm font-semibold select-none">
                        🇮🇳 +91
                      </span>
                      <input
                        id="acc-mobile-num"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        required
                        value={mobileDigits}
                        onChange={(e) => setMobileDigits(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="9876543210"
                        className="w-full px-3.5 py-2.5 bg-transparent text-body-sm tabular-nums focus:outline-none"
                      />
                    </div>
                    <p className="font-label text-[11px] text-text-secondary">
                      No email or password needed. We verify via 6-digit SMS OTP.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-body text-[14px] font-semibold disabled:opacity-60"
                  >
                    {sending ? 'Sending 6-Digit OTP...' : 'Send 6-Digit OTP'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
                  <div className="p-3 rounded-xl bg-surface-container flex items-center justify-between">
                    <div>
                      <p className="font-label text-[11px] text-text-secondary">OTP Sent to</p>
                      <p className="font-body text-body-sm font-semibold tabular-nums">
                        +91 {normalizeIndianMobile(mobileDigits)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setStep('phone');
                        setOtpDigits('');
                        setErrorMsg(null);
                      }}
                      className="font-label text-label-sm text-[#1d4ed8] font-semibold hover:underline"
                    >
                      Change
                    </button>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="acc-otp-code" className="font-label text-label-sm text-text-primary">
                      Enter 6-Digit OTP
                    </label>
                    <input
                      id="acc-otp-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                      value={otpDigits}
                      onChange={(e) => setOtpDigits(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="• • • • • •"
                      className="px-4 py-3 rounded-xl border border-border bg-surface-dim font-headline text-title-lg tracking-[0.45em] text-center tabular-nums"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-text-secondary tabular-nums">
                      {countdown > 0 ? `Resend OTP in ${countdown}s` : 'Did not receive OTP?'}
                    </span>
                    <button
                      type="button"
                      disabled={countdown > 0 || sending}
                      onClick={() => handleSendOtp()}
                      className="font-label text-label-sm font-semibold text-[#1d4ed8] hover:underline disabled:text-text-muted disabled:no-underline"
                    >
                      Resend OTP
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={verifying || otpDigits.length !== 6}
                    className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-body text-[14px] font-semibold disabled:opacity-60"
                  >
                    {verifying ? 'Verifying OTP...' : 'Verify OTP & Login'}
                  </button>
                </form>
              )}

              <div ref={recaptchaRef} id="account-inline-recaptcha" />
            </div>

            {/* Right: Business & Admin Portals Card */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-3">
                <h3 className="font-headline text-[17px] font-bold text-text-primary">
                  B2B Wholesale &amp; Partner Account
                </h3>
                <p className="font-body text-[13px] text-text-secondary">
                  Own a footwear showroom or distribution business? Register with GSTIN &amp; KYC to unlock factory wholesale slabs.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => navigate('register')}
                    className="px-4 py-2 rounded-xl bg-neutral text-white font-body text-[13px] font-semibold"
                  >
                    Register Business (B2B)
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('seller')}
                    className="px-4 py-2 rounded-xl border border-border hover:bg-surface-container font-body text-[13px] font-medium"
                  >
                    Seller Dashboard
                  </button>
                </div>
              </div>

              <div className="bg-surface border border-border rounded-2xl p-5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-title text-[15px] font-bold text-text-primary">
                    Store Administrator Portal
                  </h3>
                  <p className="font-label text-[12px] text-text-secondary">
                    Separate verified Google Admin authentication for catalog, banners &amp; orders.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1d4ed8] font-label text-[12px] font-bold shrink-0"
                >
                  Admin Login →
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Section Tabs: Overview / Orders / Addresses / Wishlist */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'overview', label: 'Profile & Portals', icon: 'person' },
            { id: 'orders', label: `My Orders (${orders.length})`, icon: 'local_shipping' },
            { id: 'addresses', label: `Addresses (${deliveryAddresses.length})`, icon: 'location_on' },
            { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: 'favorite' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`min-h-[42px] px-4 py-2 rounded-xl font-body text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap border transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#2563eb] text-white border-[#2563eb]'
                  : 'bg-surface text-text-primary border-border hover:border-[#2563eb]/50'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {tab.icon}
              </span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: Overview & Quick Links */}
        {activeTab === 'overview' && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {user && (
              <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-headline text-[17px] font-bold text-text-primary">
                    Customer Profile
                  </h2>
                  <div className="flex items-center gap-1.5">
                    {myCustomerRecord?.customerCode && (
                      <span className="px-2.5 py-0.5 rounded bg-blue-50 text-[#1d4ed8] font-label text-[11px] font-bold tabular-nums">
                        {myCustomerRecord.customerCode}
                      </span>
                    )}
                    <span
                      className={`px-2.5 py-0.5 rounded font-label text-[11px] font-semibold ${
                        myCustomerRecord?.status === 'Suspended'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {isSyncingData
                        ? 'Syncing...'
                        : myCustomerRecord?.status === 'Suspended'
                        ? 'Suspended'
                        : 'Active · Verified'}
                    </span>
                  </div>
                </div>
                {editingName ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg border border-border text-body-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        updateCustomerDisplayName(nameInput);
                        setEditingName(false);
                      }}
                      className="px-3.5 py-2 rounded-lg bg-[#2563eb] text-white font-label text-[12px] font-semibold"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-label text-[11px] text-text-secondary">Account Name</p>
                      <p className="font-body text-body-md font-semibold text-text-primary">
                        {customerProfile?.displayName || user.displayName || 'Customer'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingName(true)}
                      className="font-label text-label-sm text-[#1d4ed8] font-semibold hover:underline"
                    >
                      Edit Name
                    </button>
                  </div>
                )}
                <div>
                  <p className="font-label text-[11px] text-text-secondary">Registered Mobile</p>
                  <p className="font-body text-body-sm font-medium tabular-nums">
                    {user.phoneNumber || user.email}
                  </p>
                </div>
              </div>
            )}

            <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-3">
              <h2 className="font-headline text-[17px] font-bold text-text-primary">
                B2B Wholesale &amp; Services
              </h2>
              <p className="font-body text-[13px] text-text-secondary">
                {isApprovedBusinessCustomer
                  ? `Active B2B Partner: ${approvedBusinessName}`
                  : hasPendingBusinessApp
                  ? 'Your Business KYC registration is under admin review.'
                  : 'Shop single pairs in Retail mode or register your business for B2B Wholesale rates.'}
              </p>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('orders')}
                  className="p-3 rounded-xl bg-surface-dim border border-border hover:border-[#2563eb] text-left"
                >
                  <p className="font-title text-[13px] font-semibold">Track Orders</p>
                  <p className="font-label text-[11px] text-text-secondary">Live Courier Status</p>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('marketing')}
                  className="p-3 rounded-xl bg-surface-dim border border-border hover:border-[#2563eb] text-left"
                >
                  <p className="font-title text-[13px] font-semibold">Rewards &amp; Coupons</p>
                  <p className="font-label text-[11px] text-text-secondary">Refer &amp; Save</p>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('support')}
                  className="p-3 rounded-xl bg-surface-dim border border-border hover:border-[#2563eb] text-left"
                >
                  <p className="font-title text-[13px] font-semibold">Help &amp; Support</p>
                  <p className="font-label text-[11px] text-text-secondary">24x7 Ticket Desk</p>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('seller')}
                  className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 hover:border-[#2563eb] text-left"
                >
                  <p className="font-title text-[13px] font-semibold text-[#1d4ed8]">Seller Dashboard</p>
                  <p className="font-label text-[11px] text-text-secondary">Sell Footwear (+91 OTP)</p>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('drive')}
                  className="p-3 rounded-xl bg-surface-dim border border-border hover:border-[#2563eb] text-left"
                >
                  <p className="font-title text-[13px] font-semibold">Drive Vault</p>
                  <p className="font-label text-[11px] text-text-secondary">Invoices &amp; Docs</p>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Tab 2: Orders */}
        {activeTab === 'orders' && (
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[18px] font-bold text-text-primary">
                Recent Orders ({orders.length})
              </h2>
              <button
                type="button"
                onClick={() => navigate('orders')}
                className="font-body text-[13px] font-semibold text-[#1d4ed8] hover:underline"
              >
                Full Order Tracker →
              </button>
            </div>
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-surface border border-border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-14 rounded-xl overflow-hidden bg-surface-container shrink-0">
                    <SmartImage
                      src={ord.imageUrl}
                      alt={ord.itemSummary}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-title text-[15px] font-bold text-text-primary tabular-nums">
                      #{ord.orderNumber} · ₹{ord.totalAmount.toLocaleString('en-IN')}
                    </p>
                    <p className="font-body text-[13px] text-text-secondary line-clamp-1">
                      {ord.itemSummary}
                    </p>
                    <p className="font-label text-[11px] text-text-secondary">
                      {ord.dateLabel} · {ord.courierName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-[#1d4ed8] font-label text-[12px] font-semibold">
                    {ord.orderStatus}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('orders')}
                    className="px-3 py-1.5 rounded-lg border border-border hover:bg-surface-container font-label text-[12px] font-semibold"
                  >
                    Manage
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Tab 3: Saved Delivery Addresses */}
        {activeTab === 'addresses' && (
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[18px] font-bold text-text-primary">
                Saved Delivery Addresses
              </h2>
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-body text-[13px] font-semibold"
              >
                + Add Address
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {deliveryAddresses.map((addr) => {
                const isSelected = addr.id === selectedAddress.id;
                return (
                  <div
                    key={addr.id}
                    className={`rounded-2xl p-4 border ${
                      isSelected ? 'bg-blue-50/70 border-[#2563eb]' : 'bg-surface border-border'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-title text-[15px] font-bold text-text-primary">
                            {addr.recipientName}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-surface-container font-label text-[11px]">
                            {addr.label}
                          </span>
                        </div>
                        <p className="font-body text-[13px] text-text-secondary">
                          {addr.street}, {addr.city}, {addr.state} — {addr.pinCode}
                        </p>
                        <p className="font-label text-[12px] text-text-secondary tabular-nums mt-1">
                          {addr.phone}
                        </p>
                      </div>
                      {deliveryAddresses.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteDeliveryAddress(addr.id)}
                          aria-label="Delete address"
                          className="text-text-secondary hover:text-error p-1"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      )}
                    </div>
                    {!isSelected && (
                      <button
                        type="button"
                        onClick={() => selectDeliveryAddress(addr.id)}
                        className="mt-3 font-label text-[12px] font-semibold text-[#1d4ed8] hover:underline"
                      >
                        Set as Active Delivery Location
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Tab 4: Saved Wishlist */}
        {activeTab === 'wishlist' && (
          <section className="flex flex-col gap-4">
            <h2 className="font-headline text-[18px] font-bold text-text-primary">
              Saved Wishlist ({wishlistProducts.length})
            </h2>
            {wishlistProducts.length === 0 ? (
              <div className="bg-surface border border-border rounded-2xl p-8 text-center">
                <p className="font-body text-body-md text-text-secondary mb-3">
                  Your wishlist is empty. Tap the heart icon on any shoe to save it here.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="px-5 py-2.5 rounded-xl bg-[#2563eb] text-white font-body text-[13px] font-semibold"
                >
                  Explore Footwear
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {wishlistProducts.map((product) => (
                  <div
                    key={product.id}
                    className="bg-surface border border-border rounded-2xl p-3.5 flex gap-3.5 items-center"
                  >
                    <button
                      type="button"
                      onClick={() => navigate('product', product.id)}
                      className="w-20 h-20 rounded-xl overflow-hidden bg-surface-container shrink-0"
                    >
                      <SmartImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="font-title text-[14px] font-semibold text-text-primary truncate">
                        {product.name}
                      </p>
                      <p className="font-headline text-[16px] font-bold text-text-primary tabular-nums mt-0.5">
                        ₹{product.retailPrice.toLocaleString('en-IN')}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => addToCart(product)}
                          className="px-3 py-1 rounded-lg bg-[#2563eb] text-white font-label text-[11px] font-semibold"
                        >
                          Move to Cart
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          className="px-2.5 py-1 rounded-lg border border-border text-text-secondary hover:text-error font-label text-[11px]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
};
