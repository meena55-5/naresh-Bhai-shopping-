import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';

export const MarketingHubPage: React.FC = () => {
  const { language, toggleLanguage, navigate, showToast } = useMarketplace();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedFestival, setCopiedFestival] = useState(false);
  const [whatsappAlertsEnabled, setWhatsappAlertsEnabled] = useState(true);
  const [pwaInstalled, setPwaInstalled] = useState(false);
  const [showPwaDialog, setShowPwaDialog] = useState(false);

  const handleCopyReferral = async () => {
    try {
      await navigator.clipboard?.writeText('NARESH250');
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    setCopiedCode(true);
    showToast('Referral code NARESH250 copied & ready for WhatsApp share');
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const handleCopyFestivalCoupon = async () => {
    try {
      await navigator.clipboard?.writeText('FESTIVAL20');
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    setCopiedFestival(true);
    showToast('Coupon FESTIVAL20 copied (20% off formal & ethnic footwear)');
    setTimeout(() => setCopiedFestival(false), 3000);
  };

  const handleToggleWhatsappAlerts = () => {
    const next = !whatsappAlertsEnabled;
    setWhatsappAlertsEnabled(next);
    showToast(
      next
        ? 'WhatsApp & push alerts enabled for flash deals and restocks'
        : 'WhatsApp promotional notifications paused'
    );
  };

  const handleInstallPwa = () => {
    setShowPwaDialog(true);
  };

  const confirmPwaInstall = () => {
    setPwaInstalled(true);
    setShowPwaDialog(false);
    showToast('Naresh Bhai Footwear PWA added to home screen');
  };

  return (
    <main className="flex-1 bg-surface-dim">
      {/* Sub-header Banner */}
      <div className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-title-lg" aria-hidden="true">
                campaign
              </span>
            </div>
            <div>
              <span className="font-headline text-title-lg text-text-primary block">
                {language === 'hi' ? 'ग्रोथ, रिवॉर्ड्स और मोबाइल PWA' : 'Growth, Rewards & Mobile PWA'}
              </span>
              <p className="font-label text-label-sm text-text-secondary">
                Referrals, Affiliate Earnings, Festival Offers &amp; Bilingual App
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleLanguage}
              className="px-3.5 py-1.5 rounded-full bg-surface-container hover:bg-border/40 border border-border font-label text-label-sm text-text-primary transition-colors"
            >
              Language: {language === 'en' ? 'English / हिंदी' : 'हिंदी / English'}
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-body text-body-sm text-primary hover:text-primary-hover font-medium"
            >
              Back to Storefront
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Referral System & Affiliate Program */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-primary text-on-primary rounded-xl p-6 flex flex-col justify-between gap-4 shadow-sm">
            <div>
              <span className="inline-flex px-2.5 py-0.5 rounded-full bg-accent text-neutral font-label text-label-sm font-medium mb-2">
                Referral System &amp; Rewards
              </span>
              <h1 className="font-headline text-headline-sm text-on-primary">
                {language === 'hi'
                  ? 'दोस्तों को आमंत्रित करें, प्रति ऑर्डर ₹250 कमाएं'
                  : 'Invite Friends, Earn ₹250 Per Order'}
              </h1>
              <p className="font-body text-body-sm text-on-primary/95 mt-1">
                Share your referral code with friends or local shoe retailers. They get 15% off and
                you earn ₹250 wallet credit.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 bg-neutral/30 rounded-lg p-3">
              <span className="font-body text-body-sm font-medium tabular-nums">
                Code: NARESH250
              </span>
              <button
                type="button"
                onClick={handleCopyReferral}
                className="ml-auto px-3.5 py-1.5 rounded-lg bg-surface hover:bg-surface-dim text-text-primary font-label text-label-sm font-medium transition-colors"
              >
                {copiedCode ? 'Copied NARESH250!' : 'Copy & Share on WhatsApp'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 bg-surface border border-border rounded-xl p-6 flex flex-col justify-between gap-4 shadow-sm">
            <div>
              <span className="inline-flex px-2.5 py-0.5 rounded-full bg-primary/10 text-primary-hover font-label text-label-sm font-medium mb-2">
                Affiliate System
              </span>
              <h2 className="font-headline text-headline-sm text-text-primary">
                Footwear Creator &amp; B2B Affiliate
              </h2>
              <p className="font-body text-body-sm text-text-secondary mt-1">
                Earn up to 8% recurring commission on sneaker drops, school shoe drives, and
                wholesale referrals.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-lg bg-surface-dim border border-border-subtle">
                <p className="font-headline text-title-lg text-text-primary tabular-nums">142</p>
                <p className="font-label text-label-sm text-text-secondary">Clicks</p>
              </div>
              <div className="p-3 rounded-lg bg-surface-dim border border-border-subtle">
                <p className="font-headline text-title-lg text-text-primary tabular-nums">19</p>
                <p className="font-label text-label-sm text-text-secondary">Conversions</p>
              </div>
              <div className="p-3 rounded-lg bg-surface-dim border border-border-subtle">
                <p className="font-headline text-title-lg text-primary tabular-nums">₹4,850</p>
                <p className="font-label text-label-sm text-text-secondary">Earned</p>
              </div>
            </div>
          </div>
        </section>

        {/* Festival Offers, Special Discount Coupons & WhatsApp Alerts */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-3 shadow-sm">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-primary font-medium">
                Festival Offers
              </span>
              <h3 className="font-title text-title-lg text-text-primary">
                Diwali &amp; Wedding Collection
              </h3>
              <p className="font-body text-body-sm text-text-secondary">
                Use coupon <strong className="text-text-primary">FESTIVAL20</strong> for flat 20%
                off formal leather shoes and ethnic heels.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={handleCopyFestivalCoupon}
                className="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-border/50 text-text-primary font-label text-label-sm font-medium transition-colors"
              >
                {copiedFestival ? 'Copied FESTIVAL20!' : 'Copy FESTIVAL20'}
              </button>
              <button
                type="button"
                onClick={() => navigate('checkout')}
                className="px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary-hover font-label text-label-sm font-medium transition-colors"
              >
                Apply at Checkout
              </button>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-3 shadow-sm">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-primary font-medium">
                WhatsApp &amp; Push Offers
              </span>
              <h3 className="font-title text-title-lg text-text-primary">
                Promotional Notifications
              </h3>
              <p className="font-body text-body-sm text-text-secondary">
                {whatsappAlertsEnabled
                  ? 'Subscribed to instant WhatsApp alerts for flash discounts, new arrivals, and restocks.'
                  : 'WhatsApp flash alerts are currently paused. Re-enable anytime for restock drops.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleWhatsappAlerts}
              className={`w-fit px-3.5 py-1.5 rounded-lg font-label text-label-sm font-medium transition-colors ${
                whatsappAlertsEnabled
                  ? 'bg-success/10 text-success hover:bg-success/20'
                  : 'bg-surface-container text-text-primary hover:bg-border/50'
              }`}
            >
              {whatsappAlertsEnabled ? 'WhatsApp Alerts Active' : 'Enable WhatsApp Alerts'}
            </button>
          </div>

          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-3 shadow-sm">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-primary font-medium">
                Social Media &amp; SEO
              </span>
              <h3 className="font-title text-title-lg text-text-primary">
                Share &amp; Search Ready
              </h3>
              <p className="font-body text-body-sm text-text-secondary">
                One-tap sharing to Instagram, Facebook &amp; WhatsApp with structured schema.org
                product SEO.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                showToast('Marketplace link ready to share on Instagram & WhatsApp');
              }}
              className="w-fit px-3.5 py-1.5 rounded-lg bg-surface-container hover:bg-border/50 text-text-primary font-label text-label-sm font-medium transition-colors"
            >
              Copy Storefront Share Link
            </button>
          </div>
        </section>

        {/* Android App PWA Installation & Hindi/English Banner */}
        <section className="bg-neutral text-on-primary rounded-xl p-6 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <span className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-on-primary text-headline-sm" aria-hidden="true">
                install_mobile
              </span>
            </span>
            <div>
              <h2 className="font-headline text-title-lg text-on-primary">
                Install Naresh Bhai Android PWA App
              </h2>
              <p className="font-body text-body-sm text-on-primary/90">
                Fast offline catalog browsing, Hindi + English support, and instant low-stock
                &amp; order alerts.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleInstallPwa}
            className="px-5 py-2.5 rounded-lg bg-accent hover:bg-accent/90 text-neutral font-body text-body-sm font-medium transition-colors"
          >
            {pwaInstalled ? 'PWA Installed on Device' : 'Install Android PWA'}
          </button>
        </section>
      </div>

      {/* PWA Install Confirmation Modal */}
      {showPwaDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-modal-title"
        >
          <div className="bg-surface border border-border rounded-xl max-w-md w-full p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-on-primary text-headline-sm" aria-hidden="true">
                  install_mobile
                </span>
              </span>
              <div>
                <h3 id="pwa-modal-title" className="font-headline text-title-lg text-text-primary">
                  Install Naresh Bhai App
                </h3>
                <p className="font-label text-label-sm text-text-secondary">
                  Android &amp; Desktop Progressive Web App
                </p>
              </div>
            </div>
            <p className="font-body text-body-sm text-text-secondary">
              Add Naresh Bhai Footwear Marketplace to your home screen for one-tap B2B wholesale
              reordering, bilingual Hindi/English browsing, and real-time shipment updates.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowPwaDialog(false)}
                className="px-4 py-2 rounded-lg border border-border bg-surface hover:bg-surface-container font-body text-body-sm text-text-primary"
              >
                Later
              </button>
              <button
                type="button"
                onClick={confirmPwaInstall}
                className="px-5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium"
              >
                Install Now
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
