import React, { useMemo, useState } from 'react';
import { MARKETPLACE_CATEGORIES, STITCH_IMAGES } from '../data/seedData';
import { useMarketplace } from '../context/MarketplaceContext';
import { uploadMarketplaceFile } from '../firebase';
import {
  AdminSettings,
  OrderStatus,
  Product,
  PromoBanner,
  SellerBankDetails,
} from '../types';
import { SmartImage } from '../components/SmartImage';
import { AdminCourierLogisticsSection } from '../components/AdminCourierLogisticsSection';

type AdminTab =
  | 'overview'
  | 'approvals'
  | 'sellers'
  | 'products'
  | 'categories'
  | 'orders'
  | 'courier'
  | 'financials'
  | 'customers'
  | 'settings';

export const AdminControlCenterPage: React.FC = () => {
  const {
    user,
    isSyncingData,
    syncError,
    refreshMarketplaceData,
    products,
    categories,
    saveCategoryAdmin,
    deleteCategoryAdmin,
    sellers,
    getSellerPrivateBankDetails,
    payouts,
    commissions,
    payments,
    auditLogs,
    adminSettings,
    saveAdminSettings,
    publishProduct,
    updateProductAdmin,
    deleteProductAdmin,
    moderateProduct,
    moderateSellerAccount,
    updateSellerCommission,
    settleSellerPayout,
    orders,
    updateOrderStatusAdmin,
    refundOrderAndPayment,
    customers,
    toggleCustomerStatus,
    businessApps,
    updateVerificationStatus,
    banners,
    addBanner,
    updateBanner,
    deleteBanner,
    offers,
    addOffer,
    toggleOfferActive,
    deleteOffer,
    tickets,
    exportDatabaseBackup,
    seedInitialCategoriesAndSettings,
    courierRequests,
    navigate,
    showToast,
    handleSignOut,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sellerOrderFilter, setSellerOrderFilter] = useState<string>('all');
  const [reportPeriod, setReportPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');

  // Add Product Form State (Admin Direct Publish)
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState(MARKETPLACE_CATEGORIES[0].filterKey);
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdRetail, setNewProdRetail] = useState('1999');
  const [newProdMrp, setNewProdMrp] = useState('2599');
  const [newProdWholesale, setNewProdWholesale] = useState('1290');
  const [newProdMoq, setNewProdMoq] = useState('12');
  const [newProdStock, setNewProdStock] = useState('250');
  const [newProdImageUrl, setNewProdImageUrl] = useState('');
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [storageUploadError, setStorageUploadError] = useState<string | null>(null);

  // Inline Product Price/Stock Editor
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [editRetail, setEditRetail] = useState('');
  const [editMrp, setEditMrp] = useState('');
  const [editWholesale, setEditWholesale] = useState('');
  const [editMoq, setEditMoq] = useState('');
  const [editStock, setEditStock] = useState('');

  // Category Form State
  const [catLabel, setCatLabel] = useState('');
  const [catLabelHi, setCatLabelHi] = useState('');
  const [catSubtitle, setCatSubtitle] = useState('');

  // Moderation Drafts & Private Bank Inspection
  const [prodModerationReasons, setProdModerationReasons] = useState<Record<string, string>>({});
  const [sellerModerationReasons, setSellerModerationReasons] = useState<Record<string, string>>({});
  const [commissionDrafts, setCommissionDrafts] = useState<Record<string, string>>({});
  const [payoutGrossDrafts, setPayoutGrossDrafts] = useState<Record<string, string>>({});
  const [revealedBankDetails, setRevealedBankDetails] = useState<Record<string, SellerBankDetails | null>>({});

  // Settings Draft
  const [settingsDraft, setSettingsDraft] = useState<AdminSettings>(adminSettings);

  // Banners & Offers Form State
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerBadge, setBannerBadge] = useState('FESTIVAL OFFER');
  const [bannerCtaLabel, setBannerCtaLabel] = useState('Shop Now');
  const [bannerTheme, setBannerTheme] = useState<PromoBanner['accentTheme']>('royal');
  const [offerTitle, setOfferTitle] = useState('');
  const [offerDesc, setOfferDesc] = useState('');
  const [offerCoupon, setOfferCoupon] = useState('');
  const [offerDiscountText, setOfferDiscountText] = useState('25% OFF');

  // Courier pending count for navigation tab badge
  const pendingCourierRequestsCount = courierRequests.filter(
    (r) => r.status === 'Pending Approval'
  ).length;

  // --- ALL 10 REQUIRED REAL KPI CALCULATIONS ---
  const totalCustomers = customers.length;
  const totalSellers = sellers.length;
  const pendingSellersCount = sellers.filter((s) => s.status === 'Pending Approval').length;
  const totalProducts = products.length;
  const pendingProducts = products.filter((p) => p.approvalStatus !== 'Approved');
  const pendingProductApprovals = products.filter((p) => p.approvalStatus === 'Pending').length;
  const totalOrders = orders.length;

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.orderStatus !== 'Cancelled' && o.orderStatus !== 'Refunded')
        .reduce((sum, o) => sum + o.totalAmount, 0),
    [orders]
  );

  const totalCommission = useMemo(() => {
    const fromComms = commissions
      .filter((c) => c.status !== 'Reversed')
      .reduce((sum, c) => sum + c.commissionAmount, 0);
    const fromPayouts = payouts.reduce((sum, p) => sum + p.commission, 0);
    return Math.max(fromComms, fromPayouts);
  }, [commissions, payouts]);

  const pendingSellerPayments = useMemo(
    () =>
      commissions
        .filter((c) => c.status === 'Pending')
        .reduce((sum, c) => sum + c.sellerNetAmount, 0),
    [commissions]
  );

  const filteredOrders = useMemo(() => {
    if (sellerOrderFilter === 'all') return orders;
    return orders.filter(
      (o) =>
        o.sellerUid === sellerOrderFilter ||
        (Array.isArray(o.sellerIds) && o.sellerIds.includes(sellerOrderFilter))
    );
  }, [orders, sellerOrderFilter]);

  // Period Analytics (Daily / Weekly / Monthly) from real orders & commissions
  const financialPeriodStats = useMemo(() => {
    const now = Date.now();
    const windowMs =
      reportPeriod === 'daily'
        ? 24 * 60 * 60 * 1000
        : reportPeriod === 'weekly'
        ? 7 * 24 * 60 * 60 * 1000
        : 30 * 24 * 60 * 60 * 1000;

    const inWindowOrders = orders.filter((o) => !o.createdAtMs || now - o.createdAtMs <= windowMs);
    const validOrders = inWindowOrders.filter(
      (o) => o.orderStatus !== 'Cancelled' && o.orderStatus !== 'Refunded'
    );
    const refundedOrders = inWindowOrders.filter(
      (o) => o.orderStatus === 'Refunded' || o.paymentStatus === 'Refunded'
    );

    const grossRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
    const refundedAmount = refundedOrders.reduce((s, o) => s + o.totalAmount, 0);
    const gstCollected = Math.round(grossRevenue * (adminSettings.gstRatePct / 100));
    const windowComm = commissions
      .filter((c) => c.status !== 'Reversed' && (!c.createdAtMs || now - c.createdAtMs <= windowMs))
      .reduce((s, c) => s + c.commissionAmount, 0);
    const sellerEarnings = Math.max(0, grossRevenue - windowComm);

    return {
      orderCount: validOrders.length,
      refundCount: refundedOrders.length,
      grossRevenue,
      refundedAmount,
      gstCollected,
      commissionEarned: windowComm,
      sellerEarnings,
    };
  }, [adminSettings.gstRatePct, commissions, orders, reportPeriod]);

  const startEditProduct = (p: Product) => {
    setEditingProdId(p.id);
    setEditRetail(String(p.retailPrice));
    setEditMrp(String(p.originalPrice || Math.round(p.retailPrice * 1.25)));
    setEditWholesale(String(p.wholesalePrice));
    setEditMoq(String(p.moq));
    setEditStock(String(p.stockQty));
  };

  const handleSaveProductEdit = async (productId: string) => {
    await updateProductAdmin(productId, {
      retailPrice: Math.max(1, Number(editRetail) || 1),
      originalPrice: Math.max(1, Number(editMrp) || 1),
      wholesalePrice: Math.max(1, Number(editWholesale) || 1),
      moq: Math.max(1, Number(editMoq) || 1),
      stockQty: Math.max(0, Number(editStock) || 0),
    });
    setEditingProdId(null);
  };

  const handleAdminImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setStorageUploadError(null);
    setUploadPct(0);
    try {
      const url = await uploadMarketplaceFile(file, `products/${user.uid}`, (pct) =>
        setUploadPct(pct)
      );
      setNewProdImageUrl(url);
      showToast('Image uploaded to Firebase Storage!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Firebase Storage upload failed';
      setStorageUploadError(msg);
      showToast(msg);
    } finally {
      setUploadPct(null);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;
    await publishProduct({
      name: newProdName,
      category: newProdCategory,
      categoryGroup: newProdCategory,
      description: newProdDesc,
      retailPrice: Number(newProdRetail) || 1999,
      originalPrice: Number(newProdMrp) || 2599,
      wholesalePrice: Number(newProdWholesale) || 1290,
      moq: Number(newProdMoq) || 12,
      stockQty: Number(newProdStock) || 250,
      imageUrl: newProdImageUrl || undefined,
    });
    setNewProdName('');
    setNewProdDesc('');
    setNewProdImageUrl('');
    setShowAddProduct(false);
  };

  const handleRevealBank = async (sellerUid: string) => {
    const details = await getSellerPrivateBankDetails(sellerUid);
    setRevealedBankDetails((prev) => ({ ...prev, [sellerUid]: details }));
    if (!details) {
      showToast('No full bank subdocument saved yet; showing masked registration summary.');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catLabel.trim()) return;
    await saveCategoryAdmin({
      slug: catLabel.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      label: catLabel.trim(),
      labelHi: catLabelHi.trim() || catLabel.trim(),
      subtitle: catSubtitle.trim() || 'Verified footwear category',
      icon: 'hiking',
      imageUrl: STITCH_IMAGES.shoe_runner_blue,
      active: true,
      displayOrder: categories.length + 1,
    });
    setCatLabel('');
    setCatLabelHi('');
    setCatSubtitle('');
  };

  const handleCreateBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerTitle.trim()) return;
    addBanner({
      title: bannerTitle.trim(),
      titleHi: bannerTitle.trim(),
      subtitle: bannerSubtitle.trim() || 'Limited time discounts across footwear categories.',
      badge: bannerBadge.trim() || 'SPECIAL OFFER',
      ctaLabel: bannerCtaLabel.trim() || 'Explore Deals',
      ctaTarget: 'deals',
      imageUrl: STITCH_IMAGES.hero_banner,
      accentTheme: bannerTheme,
      active: true,
    });
    setBannerTitle('');
    setBannerSubtitle('');
  };

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTitle.trim()) return;
    addOffer({
      tag: 'Admin Campaign',
      title: offerTitle.trim(),
      description: offerDesc.trim() || 'Valid on eligible retail & wholesale footwear orders.',
      couponCode: offerCoupon.trim().toUpperCase() || undefined,
      discountText: offerDiscountText.trim() || '20% OFF',
      tone: 'primary',
      active: true,
    });
    setOfferTitle('');
    setOfferDesc('');
    setOfferCoupon('');
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: string }> = [
    { id: 'overview', label: '10 KPIs & Activity', icon: 'dashboard' },
    { id: 'approvals', label: `Product Queue (${pendingProducts.length})`, icon: 'fact_check' },
    { id: 'sellers', label: `Sellers (${totalSellers})`, icon: 'storefront' },
    { id: 'products', label: `Catalog (${totalProducts})`, icon: 'inventory_2' },
    { id: 'categories', label: `Categories (${categories.length})`, icon: 'category' },
    { id: 'orders', label: `Orders & Refunds (${totalOrders})`, icon: 'shopping_bag' },
    {
      id: 'courier',
      label: `Courier Logistics (${pendingCourierRequestsCount})`,
      icon: 'local_shipping',
    },
    { id: 'financials', label: 'Financial Reports', icon: 'account_balance' },
    { id: 'customers', label: `Customers (${totalCustomers})`, icon: 'group' },
    { id: 'settings', label: 'Settings, Audit & Backup', icon: 'settings' },
  ];

  return (
    <main className="flex-1 bg-surface-dim">
      {/* Master Admin Header */}
      <div className="bg-neutral text-on-primary border-b border-secondary/30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2563eb] flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-title-lg" aria-hidden="true">
                admin_panel_settings
              </span>
            </div>
            <div>
              <h1 className="font-headline text-title-lg text-on-primary">
                Master Admin Control Center
              </h1>
              <p className="font-label text-label-sm text-on-primary/80">
                13 Live Firestore Collections · RBAC Protected · Audit Logged ({user?.email})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={refreshMarketplaceData}
              disabled={isSyncingData}
              className="px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white font-body text-[12px] font-semibold inline-flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">sync</span>
              <span>{isSyncingData ? 'Syncing...' : 'Sync Firestore'}</span>
            </button>
            <button
              type="button"
              onClick={() => exportDatabaseBackup('json', false)}
              className="px-3 py-2 rounded-lg bg-amber-400 text-neutral font-body text-[12px] font-bold"
            >
              Backup JSON
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-3 py-2 rounded-lg bg-surface text-text-primary font-body text-[12px] font-semibold"
            >
              Storefront
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3 py-2 rounded-lg border border-on-primary/30 text-on-primary hover:bg-on-primary/10 font-body text-[12px] font-medium"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3 flex items-center gap-2 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 rounded-xl font-body text-[12px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#2563eb] text-white'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {tab.icon}
              </span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        {syncError && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 font-body text-[13px] flex items-center justify-between gap-3">
            <span>Firestore sync notice: {syncError}</span>
            <button
              type="button"
              onClick={refreshMarketplaceData}
              className="px-3 py-1 rounded-lg bg-red-600 text-white text-[12px] font-semibold"
            >
              Retry
            </button>
          </div>
        )}

        {/* TAB 1: OVERVIEW — ALL 10 REQUIRED KPIs + RECENT AUDIT ACTIVITIES */}
        {activeTab === 'overview' && (
          <>
            <section aria-label="10 Platform KPIs" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
                <p className="font-label text-[11px] text-text-secondary">1. Total Customers</p>
                <p className="font-headline text-[24px] font-bold text-text-primary tabular-nums mt-1">
                  {totalCustomers}
                </p>
                <p className="font-label text-[11px] text-[#1d4ed8]">Registered accounts</p>
              </div>

              <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
                <p className="font-label text-[11px] text-text-secondary">2. Total Sellers</p>
                <p className="font-headline text-[24px] font-bold text-text-primary tabular-nums mt-1">
                  {totalSellers}
                </p>
                <p className="font-label text-[11px] text-emerald-700">
                  {sellers.filter((s) => s.status === 'Approved').length} approved vendors
                </p>
              </div>

              <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
                <p className="font-label text-[11px] text-text-secondary">3. Pending Seller Approvals</p>
                <p className="font-headline text-[24px] font-bold text-amber-700 tabular-nums mt-1">
                  {pendingSellersCount}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('sellers')}
                  className="font-label text-[11px] text-[#1d4ed8] font-semibold hover:underline"
                >
                  Review Sellers →
                </button>
              </div>

              <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
                <p className="font-label text-[11px] text-text-secondary">4. Total Products</p>
                <p className="font-headline text-[24px] font-bold text-text-primary tabular-nums mt-1">
                  {totalProducts}
                </p>
                <p className="font-label text-[11px] text-emerald-700">
                  {products.filter((p) => p.approvalStatus === 'Approved').length} live public SKUs
                </p>
              </div>

              <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
                <p className="font-label text-[11px] text-text-secondary">5. Pending Product Approvals</p>
                <p className="font-headline text-[24px] font-bold text-amber-700 tabular-nums mt-1">
                  {pendingProductApprovals}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('approvals')}
                  className="font-label text-[11px] text-[#1d4ed8] font-semibold hover:underline"
                >
                  Moderate Queue →
                </button>
              </div>

              <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
                <p className="font-label text-[11px] text-text-secondary">6. Total Orders</p>
                <p className="font-headline text-[24px] font-bold text-text-primary tabular-nums mt-1">
                  {totalOrders}
                </p>
                <p className="font-label text-[11px] text-text-secondary">
                  {orders.filter((o) => o.orderStatus === 'Delivered').length} delivered
                </p>
              </div>

              <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
                <p className="font-label text-[11px] text-text-secondary">7. Total Revenue</p>
                <p className="font-headline text-[22px] font-bold text-text-primary tabular-nums mt-1">
                  ₹{totalRevenue.toLocaleString('en-IN')}
                </p>
                <p className="font-label text-[11px] text-emerald-700">Net of cancellations</p>
              </div>

              <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
                <p className="font-label text-[11px] text-text-secondary">8. Total Commission</p>
                <p className="font-headline text-[22px] font-bold text-[#1d4ed8] tabular-nums mt-1">
                  ₹{totalCommission.toLocaleString('en-IN')}
                </p>
                <p className="font-label text-[11px] text-text-secondary">
                  Platform margin earned
                </p>
              </div>

              <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
                <p className="font-label text-[11px] text-text-secondary">9. Pending Seller Payments</p>
                <p className="font-headline text-[22px] font-bold text-amber-700 tabular-nums mt-1">
                  ₹{pendingSellerPayments.toLocaleString('en-IN')}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('financials')}
                  className="font-label text-[11px] text-[#1d4ed8] font-semibold hover:underline"
                >
                  Open Payouts →
                </button>
              </div>

              <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
                <p className="font-label text-[11px] text-text-secondary">10. Recent Activities</p>
                <p className="font-headline text-[24px] font-bold text-text-primary tabular-nums mt-1">
                  {auditLogs.length}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className="font-label text-[11px] text-[#1d4ed8] font-semibold hover:underline"
                >
                  View Audit Logs →
                </button>
              </div>
            </section>

            {/* Recent Activities + Support Summary */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-surface border border-border rounded-2xl p-5 shadow-xs flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
                  <h2 className="font-headline text-title-lg text-text-primary">
                    Recent Admin Activities (`audit_logs`)
                  </h2>
                  <button
                    type="button"
                    onClick={() => exportDatabaseBackup('csv', false)}
                    className="px-3.5 py-1.5 rounded-xl bg-[#2563eb] text-white font-body text-[12px] font-semibold"
                  >
                    Export CSV Report
                  </button>
                </div>

                {auditLogs.length === 0 ? (
                  <p className="font-body text-[13px] text-text-secondary py-4">
                    No immutable audit logs recorded in this session yet. Approvals, suspensions,
                    payouts, refunds, and backups automatically log here.
                  </p>
                ) : (
                  <div className="divide-y divide-border-subtle border border-border rounded-xl">
                    {auditLogs.slice(0, 6).map((log) => (
                      <div key={log.id} className="px-4 py-3 flex items-start justify-between gap-3">
                        <div>
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1d4ed8] font-label text-[10px] font-bold uppercase mr-2">
                            {log.action}
                          </span>
                          <p className="font-body text-[13px] text-text-primary mt-1">
                            {log.summary}
                          </p>
                        </div>
                        <span className="font-label text-[11px] text-text-secondary shrink-0">
                          {log.timestampLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 bg-surface border border-border rounded-2xl p-5 shadow-xs flex flex-col gap-4">
                <h2 className="font-headline text-title-lg text-text-primary border-b border-border-subtle pb-3">
                  Quick Enterprise Actions
                </h2>
                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('approvals')}
                    className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/70 text-left hover:bg-amber-50"
                  >
                    <p className="font-title text-[14px] font-bold text-amber-900">
                      Moderate Seller Products ({pendingProducts.length})
                    </p>
                    <p className="font-body text-[12px] text-amber-800">
                      Approve, Reject, or Suspend items &amp; record approval history
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('sellers')}
                    className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/70 text-left hover:bg-blue-50"
                  >
                    <p className="font-title text-[14px] font-bold text-[#1e3a8a]">
                      Seller Verification &amp; Bank Vault ({sellers.length})
                    </p>
                    <p className="font-body text-[12px] text-[#1d4ed8]">
                      Approve KYC, set commission %, suspend/reactivate vendors
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('financials')}
                    className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/70 text-left hover:bg-emerald-50"
                  >
                    <p className="font-title text-[14px] font-bold text-emerald-900">
                      Daily / Weekly / Monthly Financial Reports
                    </p>
                    <p className="font-body text-[12px] text-emerald-800">
                      View GST, commissions, refunds &amp; settle seller payouts
                    </p>
                  </button>
                </div>

                <div className="border-t border-border-subtle pt-3">
                  <p className="font-label text-[12px] font-semibold text-text-secondary mb-2">
                    Open Support Tickets ({tickets.length})
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {tickets.slice(0, 3).map((t) => (
                      <div
                        key={t.id}
                        className="text-[12px] flex items-center justify-between bg-surface-dim px-3 py-2 rounded-lg"
                      >
                        <span className="truncate font-medium">
                          {t.ticketCode} · {t.senderName}
                        </span>
                        <span className="text-[#1d4ed8] font-semibold shrink-0">{t.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* TAB 2: PRODUCT MODERATION QUEUE (Pending / Approved / Rejected / Suspended + Approval History) */}
        {activeTab === 'approvals' && (
          <section className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-text-primary">
                  Product Approval Queue &amp; Moderation ({pendingProducts.length})
                </h2>
                <p className="font-body text-[13px] text-text-secondary">
                  Only <strong>Approved</strong> items are visible publicly. Pending, Rejected, and
                  Suspended listings remain hidden from shoppers.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('products');
                  setShowAddProduct(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#2563eb] text-white font-body text-[13px] font-semibold"
              >
                + Direct Publish as Admin
              </button>
            </div>

            {pendingProducts.length === 0 ? (
              <div className="bg-surface border border-border rounded-2xl p-10 text-center">
                <p className="font-body text-body-md text-text-secondary">
                  All products are currently Approved and up to date!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {pendingProducts.map((p) => {
                  const reasonVal = prodModerationReasons[p.id] ?? p.rejectionReason ?? '';
                  return (
                    <article
                      key={p.id}
                      className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-4 shadow-xs"
                    >
                      <div className="flex gap-4 items-start">
                        <div className="w-24 h-24 rounded-xl overflow-hidden bg-surface-container border border-border-subtle shrink-0">
                          <SmartImage src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-label text-[11px] font-semibold text-[#1d4ed8]">
                              {p.sellerName || p.manufacturer} ({p.sellerId || p.sellerUid})
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-bold ${
                                p.approvalStatus === 'Rejected' || p.approvalStatus === 'Suspended'
                                  ? 'bg-red-50 text-red-700'
                                  : 'bg-amber-50 text-amber-800'
                              }`}
                            >
                              {p.approvalStatus}
                            </span>
                          </div>
                          <h3 className="font-title text-[17px] font-bold text-text-primary mt-0.5">
                            {p.name}
                          </h3>
                          <p className="font-label text-[12px] text-text-secondary">
                            {p.sku} · {p.categoryGroup} · Stock: {p.stockQty} pairs
                          </p>
                          <div className="flex flex-wrap items-center gap-3 mt-2 font-label text-[12px] tabular-nums">
                            <span>Retail: <strong>₹{p.retailPrice.toLocaleString('en-IN')}</strong></span>
                            <span className="text-[#1d4ed8]">
                              Wholesale: <strong>₹{p.wholesalePrice.toLocaleString('en-IN')}</strong> (MOQ {p.moq})
                            </span>
                          </div>
                        </div>
                      </div>

                      {p.approvalHistory && p.approvalHistory.length > 0 && (
                        <div className="p-3 rounded-xl bg-surface-dim border border-border-subtle">
                          <p className="font-label text-[11px] font-bold text-text-secondary mb-1">
                            Approval History:
                          </p>
                          <ul className="flex flex-col gap-0.5 font-label text-[11px] text-text-secondary">
                            {p.approvalHistory.map((h, i) => (
                              <li key={i}>• {h}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex flex-col gap-2 pt-2 border-t border-border-subtle">
                        <input
                          type="text"
                          value={reasonVal}
                          onChange={(e) =>
                            setProdModerationReasons((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          placeholder="Rejection or suspension reason (logged in approval history)..."
                          className="px-3.5 py-2 rounded-xl border border-border bg-surface-dim text-[13px]"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => moderateProduct(p.id, 'Approved')}
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-body text-[12px] font-bold"
                          >
                            Approve &amp; Publish
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              moderateProduct(
                                p.id,
                                'Rejected',
                                reasonVal || 'Pricing, description, or photo needs correction.'
                              )
                            }
                            className="px-4 py-2 rounded-xl border border-error text-error hover:bg-error/10 font-body text-[12px] font-semibold"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              moderateProduct(
                                p.id,
                                'Suspended',
                                reasonVal || 'Temporarily suspended by Master Admin.'
                              )
                            }
                            className="px-4 py-2 rounded-xl bg-amber-100 text-amber-900 font-body text-[12px] font-semibold"
                          >
                            Suspend
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProductAdmin(p.id)}
                            className="ml-auto px-3 py-2 rounded-xl text-text-secondary hover:text-error font-label text-[12px]"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: SELLERS, ISOLATED PRIVATE BANK INSPECTION, COMMISSIONS & PAYOUTS */}
        {activeTab === 'sellers' && (
          <section className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-text-primary">
                  Seller Accounts, KYC &amp; Private Bank Vault ({sellers.length})
                </h2>
                <p className="font-body text-[13px] text-text-secondary">
                  Bank account numbers are stored separately in `/sellers/uid/private/bankDetails`
                  and are visible strictly to the seller and Master Admin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('verification')}
                className="px-4 py-2 rounded-xl border border-border bg-surface font-body text-[12px] font-semibold"
              >
                Open B2B KYC Queue ({businessApps.length})
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {sellers.map((s) => {
                const commVal = commissionDrafts[s.uid] ?? String(s.commissionPct);
                const reasonVal = sellerModerationReasons[s.uid] ?? s.rejectionReason ?? '';
                const grossVal = payoutGrossDrafts[s.uid] ?? '50000';
                const revealedBank = revealedBankDetails[s.uid];
                const statusClass =
                  s.status === 'Approved'
                    ? 'bg-emerald-50 text-emerald-700'
                    : s.status === 'Pending Approval'
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-red-50 text-red-700';

                return (
                  <article
                    key={s.uid}
                    className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-4 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-label text-[11px] font-bold text-[#1d4ed8] tabular-nums">
                          {s.sellerId} · {s.accountType} · Joined {s.joinedDate}
                        </span>
                        <h3 className="font-headline text-[18px] font-bold text-text-primary">
                          {s.shopName}
                        </h3>
                        <p className="font-body text-[13px] text-text-secondary tabular-nums">
                          {s.ownerName} · {s.mobile}
                        </p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full font-label text-[11px] font-bold ${statusClass}`}>
                        {s.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px] bg-surface-dim p-3.5 rounded-xl border border-border-subtle">
                      <div>
                        <span className="text-text-secondary">GSTIN:</span>{' '}
                        <strong className="tabular-nums">{s.gstin}</strong>
                      </div>
                      <div>
                        <span className="text-text-secondary">PAN:</span>{' '}
                        <strong className="tabular-nums">{s.pan || 'N/A'}</strong>
                      </div>
                      <div>
                        <span className="text-text-secondary">Bank:</span>{' '}
                        <strong className="tabular-nums">
                          {revealedBank ? revealedBank.bankAccount : s.bankAccount}
                        </strong>
                      </div>
                      <div>
                        <span className="text-text-secondary">IFSC:</span>{' '}
                        <strong className="tabular-nums">{revealedBank ? revealedBank.ifsc : s.ifsc}</strong>
                      </div>
                      <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span>
                          <span className="text-text-secondary">Address:</span>{' '}
                          <strong>{s.address}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRevealBank(s.uid)}
                          className="text-[#1d4ed8] font-label text-[11px] font-semibold hover:underline"
                        >
                          {revealedBank ? 'Private Bank Verified' : 'Inspect Full Bank Vault'}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-border-subtle">
                      <div className="flex items-center gap-2">
                        <label className="font-label text-[12px] font-semibold text-text-secondary">
                          Commission %:
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={50}
                          value={commVal}
                          onChange={(e) =>
                            setCommissionDrafts((prev) => ({ ...prev, [s.uid]: e.target.value }))
                          }
                          className="w-20 px-2.5 py-1 rounded-lg border border-border text-[13px] tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => updateSellerCommission(s.uid, Number(commVal))}
                          className="px-3 py-1 rounded-lg bg-blue-50 text-[#1d4ed8] font-label text-[12px] font-semibold"
                        >
                          Update %
                        </button>
                      </div>

                      {s.status === 'Approved' && (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={100}
                            value={grossVal}
                            onChange={(e) =>
                              setPayoutGrossDrafts((prev) => ({ ...prev, [s.uid]: e.target.value }))
                            }
                            placeholder="Gross ₹"
                            className="w-24 px-2.5 py-1 rounded-lg border border-border text-[12px] tabular-nums"
                          />
                          <button
                            type="button"
                            onClick={() => settleSellerPayout(s.uid, Number(grossVal) || 50000)}
                            className="px-3 py-1 rounded-lg bg-neutral text-white font-label text-[12px] font-semibold"
                          >
                            Settle Payout
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 pt-2 border-t border-border-subtle">
                      <input
                        type="text"
                        value={reasonVal}
                        onChange={(e) =>
                          setSellerModerationReasons((prev) => ({ ...prev, [s.uid]: e.target.value }))
                        }
                        placeholder="Optional approval / rejection / suspension note..."
                        className="px-3.5 py-2 rounded-xl border border-border bg-surface-dim text-[12px]"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        {(s.status === 'Pending Approval' || s.status === 'Rejected') && (
                          <>
                            <button
                              type="button"
                              onClick={() => moderateSellerAccount(s.uid, 'Approved')}
                              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-body text-[12px] font-bold"
                            >
                              Approve Seller
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                moderateSellerAccount(
                                  s.uid,
                                  'Rejected',
                                  reasonVal || 'Incomplete GST or Bank details.'
                                )
                              }
                              className="px-4 py-2 rounded-xl border border-error text-error hover:bg-error/10 font-body text-[12px] font-semibold"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {s.status === 'Approved' && (
                          <button
                            type="button"
                            onClick={() =>
                              moderateSellerAccount(
                                s.uid,
                                'Suspended',
                                reasonVal || 'Suspended by Master Admin.'
                              )
                            }
                            className="px-4 py-2 rounded-xl border border-error text-error hover:bg-error/10 font-body text-[12px] font-semibold"
                          >
                            Suspend Seller
                          </button>
                        )}
                        {s.status === 'Suspended' && (
                          <button
                            type="button"
                            onClick={() => moderateSellerAccount(s.uid, 'Approved')}
                            className="px-4 py-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-body text-[12px] font-bold"
                          >
                            Reactivate Seller
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 4: ALL PRODUCTS, DIRECT PUBLISH (WITH FIREBASE STORAGE UPLOAD) & MODERATION */}
        {activeTab === 'products' && (
          <section className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-text-primary">
                  Catalog, Direct Publishing &amp; Dual Pricing ({products.length})
                </h2>
                <p className="font-body text-[13px] text-text-secondary">
                  Upload product images via Firebase Storage, publish directly, or suspend/approve items.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddProduct((p) => !p)}
                className="px-4 py-2.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-body text-[13px] font-semibold"
              >
                {showAddProduct ? 'Close Form' : '+ Direct Publish Product (Admin)'}
              </button>
            </div>

            {showAddProduct && (
              <form
                onSubmit={handleCreateProduct}
                className="bg-surface border border-blue-200 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 shadow-xs"
              >
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="Product Name"
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-border text-body-sm"
                />
                <select
                  value={newProdCategory}
                  onChange={(e) => setNewProdCategory(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.label}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  required
                  min={1}
                  value={newProdStock}
                  onChange={(e) => setNewProdStock(e.target.value)}
                  placeholder="Stock Pairs"
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm tabular-nums"
                />
                <input
                  type="text"
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  placeholder="Product Description..."
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-border text-body-sm"
                />
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label className="font-label text-[11px] font-semibold text-text-secondary">
                    Upload Image to Firebase Storage (optional, max 5 MB)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAdminImageUpload}
                    className="text-[12px]"
                  />
                  {uploadPct !== null && (
                    <span className="font-label text-[11px] text-[#1d4ed8]">
                      Uploading to Firebase Storage: {uploadPct}%
                    </span>
                  )}
                  {storageUploadError && (
                    <span className="font-label text-[11px] text-error">{storageUploadError}</span>
                  )}
                </div>
                <input
                  type="number"
                  required
                  min={1}
                  value={newProdMrp}
                  onChange={(e) => setNewProdMrp(e.target.value)}
                  placeholder="MRP (₹)"
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm tabular-nums"
                />
                <input
                  type="number"
                  required
                  min={1}
                  value={newProdRetail}
                  onChange={(e) => setNewProdRetail(e.target.value)}
                  placeholder="Retail (₹)"
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm tabular-nums"
                />
                <input
                  type="number"
                  required
                  min={1}
                  value={newProdWholesale}
                  onChange={(e) => setNewProdWholesale(e.target.value)}
                  placeholder="Wholesale (₹)"
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm tabular-nums"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    required
                    min={1}
                    value={newProdMoq}
                    onChange={(e) => setNewProdMoq(e.target.value)}
                    placeholder="MOQ"
                    className="w-24 px-3 py-2.5 rounded-xl border border-border text-body-sm tabular-nums"
                  />
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-body text-[13px] font-semibold"
                  >
                    Publish Live
                  </button>
                </div>
              </form>
            )}

            <div className="bg-surface border border-border rounded-2xl overflow-x-auto shadow-xs">
              <table className="w-full text-left border-collapse min-w-[920px]">
                <thead className="bg-surface-dim border-b border-border font-label text-[12px] text-text-secondary">
                  <tr>
                    <th className="px-4 py-3">Product &amp; Seller</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">MRP</th>
                    <th className="px-4 py-3">Retail</th>
                    <th className="px-4 py-3">Wholesale</th>
                    <th className="px-4 py-3">MOQ</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle font-body text-[13px]">
                  {products.map((p) => {
                    const isEditing = editingProdId === p.id;
                    const mrp = p.originalPrice || Math.round(p.retailPrice * 1.25);
                    return (
                      <tr key={p.id} className="hover:bg-surface-dim/60">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-text-primary">{p.name}</p>
                          <p className="font-label text-[11px] text-text-secondary">
                            {p.sku} · {p.categoryGroup} · {p.sellerName || p.manufacturer}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full font-label text-[11px] font-bold ${
                              p.approvalStatus === 'Approved'
                                ? 'bg-emerald-50 text-emerald-700'
                                : p.approvalStatus === 'Pending'
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {p.approvalStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              value={editMrp}
                              onChange={(e) => setEditMrp(e.target.value)}
                              className="w-20 px-2 py-1 border border-border rounded"
                            />
                          ) : (
                            `₹${mrp.toLocaleString('en-IN')}`
                          )}
                        </td>
                        <td className="px-4 py-3 tabular-nums font-semibold">
                          {isEditing ? (
                            <input
                              type="number"
                              value={editRetail}
                              onChange={(e) => setEditRetail(e.target.value)}
                              className="w-20 px-2 py-1 border border-border rounded"
                            />
                          ) : (
                            `₹${p.retailPrice.toLocaleString('en-IN')}`
                          )}
                        </td>
                        <td className="px-4 py-3 tabular-nums font-semibold text-[#1d4ed8]">
                          {isEditing ? (
                            <input
                              type="number"
                              value={editWholesale}
                              onChange={(e) => setEditWholesale(e.target.value)}
                              className="w-20 px-2 py-1 border border-border rounded"
                            />
                          ) : (
                            `₹${p.wholesalePrice.toLocaleString('en-IN')}`
                          )}
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              value={editMoq}
                              onChange={(e) => setEditMoq(e.target.value)}
                              className="w-16 px-2 py-1 border border-border rounded"
                            />
                          ) : (
                            `${p.moq}`
                          )}
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              value={editStock}
                              onChange={(e) => setEditStock(e.target.value)}
                              className="w-20 px-2 py-1 border border-border rounded"
                            />
                          ) : (
                            p.stockQty
                          )}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {isEditing ? (
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleSaveProductEdit(p.id)}
                                className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[12px] font-semibold"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingProdId(null)}
                                className="px-2.5 py-1 rounded border border-border text-[12px]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex gap-1.5">
                              {p.approvalStatus !== 'Approved' ? (
                                <button
                                  type="button"
                                  onClick={() => moderateProduct(p.id, 'Approved')}
                                  className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold text-[11px]"
                                >
                                  Approve
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    moderateProduct(p.id, 'Suspended', 'Suspended by Admin')
                                  }
                                  className="px-2.5 py-1 rounded bg-amber-100 text-amber-900 font-semibold text-[11px]"
                                >
                                  Suspend
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => startEditProduct(p)}
                                className="px-2.5 py-1 rounded bg-blue-50 text-[#1d4ed8] font-semibold text-[12px]"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteProductAdmin(p.id)}
                                className="px-2 py-1 rounded border border-border text-text-secondary hover:text-error text-[12px]"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 5: CATEGORIES MANAGEMENT */}
        {activeTab === 'categories' && (
          <section className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-text-primary">
                  Footwear Categories (`categories` collection · {categories.length})
                </h2>
                <p className="font-body text-[13px] text-text-secondary">
                  Add, organize, or initialize the 10 standard Indian footwear categories in Cloud Firestore.
                </p>
              </div>
              <button
                type="button"
                onClick={seedInitialCategoriesAndSettings}
                className="px-4 py-2 rounded-xl bg-neutral text-white font-body text-[12px] font-semibold"
              >
                Sync 10 Categories &amp; Settings to Firestore
              </button>
            </div>

            <form
              onSubmit={handleCreateCategory}
              className="bg-surface border border-border rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 shadow-xs"
            >
              <input
                type="text"
                required
                value={catLabel}
                onChange={(e) => setCatLabel(e.target.value)}
                placeholder="Category Name (English)"
                className="px-3.5 py-2 rounded-xl border border-border text-body-sm"
              />
              <input
                type="text"
                value={catLabelHi}
                onChange={(e) => setCatLabelHi(e.target.value)}
                placeholder="Hindi Title (e.g. स्पोर्ट्स शूज़)"
                className="px-3.5 py-2 rounded-xl border border-border text-body-sm"
              />
              <input
                type="text"
                value={catSubtitle}
                onChange={(e) => setCatSubtitle(e.target.value)}
                placeholder="Short Subtitle"
                className="px-3.5 py-2 rounded-xl border border-border text-body-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#2563eb] text-white font-body text-[13px] font-semibold"
              >
                + Save Category
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-surface border border-border rounded-2xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-surface-container shrink-0">
                      <SmartImage src={cat.imageUrl} alt={cat.label} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-title text-[14px] font-bold text-text-primary truncate">
                        {cat.label}
                      </p>
                      <p className="font-label text-[11px] text-[#1d4ed8]">{cat.labelHi}</p>
                      <p className="font-label text-[11px] text-text-secondary truncate">
                        {cat.subtitle}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCategoryAdmin(cat.id)}
                    aria-label={`Delete ${cat.label}`}
                    className="p-1.5 text-text-secondary hover:text-error"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 6: ORDERS, RETURNS, CANCELLATIONS & REFUNDS */}
        {activeTab === 'orders' && (
          <section className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-headline text-[20px] font-bold text-text-primary">
                Seller-Wise Order Management, Returns &amp; Refunds ({filteredOrders.length})
              </h2>
              <select
                value={sellerOrderFilter}
                onChange={(e) => setSellerOrderFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-border bg-surface text-body-sm"
              >
                <option value="all">All Sellers &amp; Direct Orders</option>
                <option value="naresh-bhai-official">Naresh Bhai Official</option>
                {sellers.map((s) => (
                  <option key={s.uid} value={s.uid}>
                    {s.shopName} ({s.sellerId})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-3">
              {filteredOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-surface border border-border rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-headline text-[16px] font-bold text-text-primary tabular-nums">
                        #{ord.orderNumber}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-surface-container font-label text-[11px] font-semibold uppercase">
                        {ord.orderMode}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded font-label text-[11px] font-semibold ${
                          ord.paymentStatus === 'Refunded'
                            ? 'bg-red-50 text-red-700'
                            : ord.paymentStatus === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {ord.paymentStatus}
                      </span>
                      <span className="font-label text-[12px] text-text-secondary">
                        {ord.dateLabel}
                      </span>
                    </div>
                    <p className="font-body text-[14px] text-text-primary font-medium">
                      {ord.buyerName} · {ord.buyerPhone}
                    </p>
                    <p className="font-body text-[13px] text-text-secondary">
                      {ord.itemSummary} ({ord.totalPairs} pairs) — PIN {ord.pinCode} · Courier:{' '}
                      {ord.courierName}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-headline text-[17px] font-bold text-[#1d4ed8] tabular-nums mr-1">
                      ₹{ord.totalAmount.toLocaleString('en-IN')}
                    </span>
                    <select
                      aria-label={`Change status for ${ord.orderNumber}`}
                      value={ord.orderStatus}
                      onChange={(e) =>
                        updateOrderStatusAdmin(ord.id, e.target.value as OrderStatus)
                      }
                      className="px-3 py-2 rounded-xl border border-border bg-surface-dim font-body text-[12px] font-medium"
                    >
                      <option value="Order Placed">Order Placed</option>
                      <option value="Dispatched">Dispatched</option>
                      <option value="In Transit">In Transit</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Return Requested">Return Requested</option>
                      <option value="Refunded">Refunded</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                    {ord.paymentStatus !== 'Refunded' && (
                      <button
                        type="button"
                        onClick={() =>
                          refundOrderAndPayment(ord.id, 'Master Admin Refund Authorization')
                        }
                        className="px-3 py-2 rounded-xl border border-error text-error hover:bg-error/10 font-label text-[12px] font-semibold"
                      >
                        Process Refund
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 7: COURIER MANAGEMENT & LOGISTICS HUB */}
        {activeTab === 'courier' && <AdminCourierLogisticsSection />}

        {/* TAB 8: FINANCIAL REPORTS (DAILY / WEEKLY / MONTHLY), COMMISSIONS, PAYMENTS & SELLER PAYOUTS */}
        {activeTab === 'financials' && (
          <section className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-text-primary">
                  Financial Management &amp; Commission Reports
                </h2>
                <p className="font-body text-[13px] text-text-secondary">
                  Real-time revenue, platform commission, seller earnings, refunds, and UTR settlements.
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-border bg-surface p-1">
                {(['daily', 'weekly', 'monthly'] as const).map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setReportPeriod(period)}
                    className={`px-3.5 py-1.5 rounded-lg font-label text-[12px] font-semibold capitalize ${
                      reportPeriod === period
                        ? 'bg-[#2563eb] text-white'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {period} Report
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
              <div className="bg-surface border border-border rounded-2xl p-4">
                <p className="font-label text-[11px] text-text-secondary">
                  {reportPeriod.toUpperCase()} Gross Revenue
                </p>
                <p className="font-headline text-[22px] font-bold text-text-primary tabular-nums mt-1">
                  ₹{financialPeriodStats.grossRevenue.toLocaleString('en-IN')}
                </p>
                <p className="font-label text-[11px] text-text-secondary">
                  {financialPeriodStats.orderCount} active orders
                </p>
              </div>
              <div className="bg-surface border border-border rounded-2xl p-4">
                <p className="font-label text-[11px] text-text-secondary">Platform Commission</p>
                <p className="font-headline text-[22px] font-bold text-[#1d4ed8] tabular-nums mt-1">
                  ₹{financialPeriodStats.commissionEarned.toLocaleString('en-IN')}
                </p>
                <p className="font-label text-[11px] text-text-secondary">
                  Default {adminSettings.defaultCommissionPct}% rate
                </p>
              </div>
              <div className="bg-surface border border-border rounded-2xl p-4">
                <p className="font-label text-[11px] text-text-secondary">Seller Net Share</p>
                <p className="font-headline text-[22px] font-bold text-emerald-700 tabular-nums mt-1">
                  ₹{financialPeriodStats.sellerEarnings.toLocaleString('en-IN')}
                </p>
                <p className="font-label text-[11px] text-text-secondary">Payable to vendors</p>
              </div>
              <div className="bg-surface border border-border rounded-2xl p-4">
                <p className="font-label text-[11px] text-text-secondary">GST ({adminSettings.gstRatePct}%)</p>
                <p className="font-headline text-[22px] font-bold text-text-primary tabular-nums mt-1">
                  ₹{financialPeriodStats.gstCollected.toLocaleString('en-IN')}
                </p>
                <p className="font-label text-[11px] text-text-secondary">Included in invoices</p>
              </div>
              <div className="bg-surface border border-border rounded-2xl p-4">
                <p className="font-label text-[11px] text-text-secondary">Refunds Issued</p>
                <p className="font-headline text-[22px] font-bold text-red-700 tabular-nums mt-1">
                  ₹{financialPeriodStats.refundedAmount.toLocaleString('en-IN')}
                </p>
                <p className="font-label text-[11px] text-text-secondary">
                  {financialPeriodStats.refundCount} refunded orders
                </p>
              </div>
            </div>

            {/* Commissions Ledger */}
            <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-border flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-headline text-[17px] font-bold text-text-primary">
                  Order-Wise Commission Ledger (`commissions` · {commissions.length})
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead className="bg-surface-dim border-b border-border font-label text-[12px] text-text-secondary">
                    <tr>
                      <th className="px-4 py-3">Order #</th>
                      <th className="px-4 py-3">Seller Shop</th>
                      <th className="px-4 py-3">Gross Sale</th>
                      <th className="px-4 py-3">Commission %</th>
                      <th className="px-4 py-3">Platform Fee</th>
                      <th className="px-4 py-3">Seller Net</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle font-body text-[13px]">
                    {commissions.map((c) => (
                      <tr key={c.id}>
                        <td className="px-4 py-3 font-semibold tabular-nums">{c.orderNumber}</td>
                        <td className="px-4 py-3">{c.shopName}</td>
                        <td className="px-4 py-3 tabular-nums">
                          ₹{c.grossAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3 tabular-nums">{c.commissionPct}%</td>
                        <td className="px-4 py-3 tabular-nums text-[#1d4ed8] font-semibold">
                          ₹{c.commissionAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3 tabular-nums font-bold text-emerald-700">
                          ₹{c.sellerNetAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full font-label text-[11px] font-bold ${
                              c.status === 'Settled'
                                ? 'bg-emerald-50 text-emerald-700'
                                : c.status === 'Reversed'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Seller Payouts & Payment Records */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
                <div className="px-5 py-4 border-b border-border">
                  <h3 className="font-headline text-[17px] font-bold text-text-primary">
                    Seller Payout Settlements (`seller_payouts` · {payouts.length})
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-dim border-b border-border font-label text-[12px] text-text-secondary">
                      <tr>
                        <th className="px-4 py-3">Payout ID</th>
                        <th className="px-4 py-3">Shop</th>
                        <th className="px-4 py-3">Net</th>
                        <th className="px-4 py-3">UTR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle font-body text-[13px]">
                      {payouts.map((pay) => (
                        <tr key={pay.id}>
                          <td className="px-4 py-3 font-semibold tabular-nums">{pay.payoutId}</td>
                          <td className="px-4 py-3">{pay.shopName || 'Partner Seller'}</td>
                          <td className="px-4 py-3 font-bold text-emerald-700 tabular-nums">
                            ₹{pay.netPayout.toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3 font-label text-[11px]">{pay.utrNumber}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
                <div className="px-5 py-4 border-b border-border">
                  <h3 className="font-headline text-[17px] font-bold text-text-primary">
                    Payment &amp; Refund Transactions (`payments` · {payments.length})
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-dim border-b border-border font-label text-[12px] text-text-secondary">
                      <tr>
                        <th className="px-4 py-3">Txn ID</th>
                        <th className="px-4 py-3">Method</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle font-body text-[13px]">
                      {payments.map((txn) => (
                        <tr key={txn.id}>
                          <td className="px-4 py-3 font-semibold tabular-nums">{txn.txnId}</td>
                          <td className="px-4 py-3">{txn.method}</td>
                          <td className="px-4 py-3 font-bold tabular-nums">
                            ₹{txn.amount.toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-0.5 rounded-full font-label text-[11px] font-bold ${
                                txn.status === 'Refunded'
                                  ? 'bg-red-50 text-red-700'
                                  : txn.status === 'Paid'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-800'
                              }`}
                            >
                              {txn.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 8: CUSTOMERS & B2B APPROVALS (WITH ACCOUNT ACTIVE / SUSPENDED CONTROL) */}
        {activeTab === 'customers' && (
          <section className="flex flex-col gap-6">
            <div>
              <h2 className="font-headline text-[20px] font-bold text-text-primary mb-3">
                Registered Customers Directory (`customers` · {customers.length})
              </h2>
              <div className="bg-surface border border-border rounded-2xl overflow-x-auto shadow-xs">
                <table className="w-full text-left border-collapse min-w-[740px]">
                  <thead className="bg-surface-dim border-b border-border font-label text-[12px] text-text-secondary">
                    <tr>
                      <th className="px-4 py-3">Customer ID</th>
                      <th className="px-4 py-3">Name &amp; City</th>
                      <th className="px-4 py-3">Mobile (+91)</th>
                      <th className="px-4 py-3">Mode</th>
                      <th className="px-4 py-3">Orders / Spend</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Account Control</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle font-body text-[13px]">
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td className="px-4 py-3 font-label text-[12px] font-bold text-[#1d4ed8] tabular-nums">
                          {c.customerCode}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-text-primary">{c.name}</p>
                          <p className="font-label text-[11px] text-text-secondary">{c.city}</p>
                        </td>
                        <td className="px-4 py-3 tabular-nums">{c.phone}</td>
                        <td className="px-4 py-3">{c.accountMode}</td>
                        <td className="px-4 py-3 tabular-nums">
                          {c.totalOrders} orders · ₹{c.totalSpent.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full font-label text-[11px] font-bold ${
                              c.status === 'Active'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              toggleCustomerStatus(
                                c.uid || c.id,
                                c.status === 'Active' ? 'Suspended' : 'Active'
                              )
                            }
                            className={`px-3 py-1 rounded-lg font-label text-[11px] font-semibold ${
                              c.status === 'Active'
                                ? 'border border-error text-error hover:bg-error/10'
                                : 'bg-emerald-600 text-white'
                            }`}
                          >
                            {c.status === 'Active' ? 'Suspend' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h2 className="font-headline text-[19px] font-bold text-text-primary mb-3">
                B2B Wholesale Applications ({businessApps.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {businessApps.map((app) => (
                  <div
                    key={app.id}
                    className="bg-surface border border-border rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-title text-[16px] font-bold text-text-primary">
                          {app.businessName}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-bold ${
                            app.status === 'Approved'
                              ? 'bg-emerald-50 text-emerald-700'
                              : app.status === 'Rejected'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>
                      <p className="font-body text-[13px] text-text-secondary">
                        {app.accountType} · {app.ownerName} · {app.mobile}
                      </p>
                      <p className="font-label text-[12px] text-text-secondary tabular-nums mt-1">
                        GSTIN: {app.gstin} · PAN: {app.pan}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-border-subtle">
                      <button
                        type="button"
                        onClick={() => updateVerificationStatus(app.id, 'Approved')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-label text-[12px] font-semibold"
                      >
                        Approve B2B Rates
                      </button>
                      <button
                        type="button"
                        onClick={() => updateVerificationStatus(app.id, 'Rejected')}
                        className="px-3 py-1.5 rounded-lg border border-border text-text-secondary hover:text-error font-label text-[12px]"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 9: PLATFORM SETTINGS, BANNERS/OFFERS, AUDIT LOGS & DATA BACKUP */}
        {activeTab === 'settings' && (
          <section className="flex flex-col gap-6">
            {/* Backup & Export Suite */}
            <div className="bg-surface border border-blue-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
              <div>
                <h2 className="font-headline text-[19px] font-bold text-text-primary">
                  Enterprise Data Backup &amp; Export Strategy
                </h2>
                <p className="font-body text-[13px] text-text-secondary mt-0.5">
                  Deletion is permanently disabled in `firestore.rules` for orders, payments,
                  commissions, payouts, customers, and audit logs. Export full JSON/CSV snapshots or
                  save directly to Google Drive Vault.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => exportDatabaseBackup('json', false)}
                  className="px-4 py-2 rounded-xl bg-[#2563eb] text-white font-body text-[13px] font-semibold"
                >
                  Download Full JSON Backup
                </button>
                <button
                  type="button"
                  onClick={() => exportDatabaseBackup('csv', false)}
                  className="px-4 py-2 rounded-xl border border-border bg-surface-dim font-body text-[13px] font-semibold"
                >
                  Export Orders CSV
                </button>
                <button
                  type="button"
                  onClick={() => exportDatabaseBackup('json', true)}
                  className="px-4 py-2 rounded-xl bg-neutral text-white font-body text-[13px] font-semibold"
                >
                  Save Backup to Google Drive
                </button>
              </div>
            </div>

            {/* Platform Settings (`admin_settings/global`) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveAdminSettings(settingsDraft);
                }}
                className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-3.5 shadow-xs"
              >
                <h3 className="font-headline text-[18px] font-bold text-text-primary border-b border-border-subtle pb-2">
                  Platform Configuration (`admin_settings/global`)
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-label text-[12px] font-semibold">Default Commission %</label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={settingsDraft.defaultCommissionPct}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({
                          ...p,
                          defaultCommissionPct: Number(e.target.value),
                        }))
                      }
                      className="w-full mt-1 px-3 py-2 rounded-xl border border-border text-body-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="font-label text-[12px] font-semibold">GST Rate %</label>
                    <input
                      type="number"
                      min={0}
                      max={28}
                      value={settingsDraft.gstRatePct}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, gstRatePct: Number(e.target.value) }))
                      }
                      className="w-full mt-1 px-3 py-2 rounded-xl border border-border text-body-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="font-label text-[12px] font-semibold">Max COD Amount (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={settingsDraft.maxCodAmount}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, maxCodAmount: Number(e.target.value) }))
                      }
                      className="w-full mt-1 px-3 py-2 rounded-xl border border-border text-body-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="font-label text-[12px] font-semibold">Free Shipping Above (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={settingsDraft.freeShippingThreshold}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({
                          ...p,
                          freeShippingThreshold: Number(e.target.value),
                        }))
                      }
                      className="w-full mt-1 px-3 py-2 rounded-xl border border-border text-body-sm tabular-nums"
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 font-body text-[13px] pt-1">
                  <input
                    type="checkbox"
                    checked={settingsDraft.codEnabled}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, codEnabled: e.target.checked }))
                    }
                  />
                  <span>Enable Cash on Delivery (COD) across India</span>
                </label>
                <div>
                  <label className="font-label text-[12px] font-semibold">Storefront Notice</label>
                  <input
                    type="text"
                    value={settingsDraft.storeNotice}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, storeNotice: e.target.value }))
                    }
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-border text-body-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-body text-[13px] font-semibold"
                >
                  Save Platform Settings to Firestore
                </button>
              </form>

              {/* Immutable Audit Log History */}
              <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-3 shadow-xs">
                <h3 className="font-headline text-[18px] font-bold text-text-primary border-b border-border-subtle pb-2">
                  Immutable Audit Logs (`audit_logs` · {auditLogs.length})
                </h3>
                {auditLogs.length === 0 ? (
                  <p className="font-body text-[13px] text-text-secondary">
                    Perform any admin action (approve seller/product, save settings, export backup) to
                    append an immutable audit record.
                  </p>
                ) : (
                  <div className="max-h-72 overflow-y-auto divide-y divide-border-subtle">
                    {auditLogs.map((l) => (
                      <div key={l.id} className="py-2.5 text-[12px]">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#1d4ed8]">{l.action}</span>
                          <span className="text-text-secondary">{l.timestampLabel}</span>
                        </div>
                        <p className="text-text-primary mt-0.5">{l.summary}</p>
                        <p className="text-text-secondary text-[11px]">Actor: {l.actorEmail}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Banners & Offers Manager (Preserved) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-4 shadow-xs">
                <h3 className="font-headline text-[18px] font-bold text-text-primary">
                  Homepage Banners ({banners.length})
                </h3>
                <form
                  onSubmit={handleCreateBanner}
                  className="flex flex-col gap-2.5 p-3.5 rounded-xl bg-surface-dim border border-border"
                >
                  <input
                    type="text"
                    required
                    value={bannerTitle}
                    onChange={(e) => setBannerTitle(e.target.value)}
                    placeholder="Banner Headline"
                    className="px-3 py-2 rounded-lg border border-border bg-white text-body-sm"
                  />
                  <input
                    type="text"
                    value={bannerSubtitle}
                    onChange={(e) => setBannerSubtitle(e.target.value)}
                    placeholder="Subtitle / Offer highlight"
                    className="px-3 py-2 rounded-lg border border-border bg-white text-body-sm"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={bannerBadge}
                      onChange={(e) => setBannerBadge(e.target.value)}
                      placeholder="Badge"
                      className="px-3 py-2 rounded-lg border border-border bg-white text-body-sm"
                    />
                    <input
                      type="text"
                      value={bannerCtaLabel}
                      onChange={(e) => setBannerCtaLabel(e.target.value)}
                      placeholder="CTA Label"
                      className="px-3 py-2 rounded-lg border border-border bg-white text-body-sm"
                    />
                    <select
                      value={bannerTheme}
                      onChange={(e) => setBannerTheme(e.target.value as PromoBanner['accentTheme'])}
                      className="px-3 py-2 rounded-lg border border-border bg-white text-body-sm"
                    >
                      <option value="royal">Royal Blue</option>
                      <option value="amber">Dark Gold</option>
                      <option value="slate">Slate Blue</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="py-2 rounded-lg bg-[#2563eb] text-white font-body text-[13px] font-semibold"
                  >
                    + Add Homepage Banner
                  </button>
                </form>

                <div className="flex flex-col gap-2">
                  {banners.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 rounded-xl border border-border flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="font-title text-[14px] font-bold">{b.title}</p>
                        <p className="font-label text-[11px] text-text-secondary">{b.badge}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateBanner(b.id, { active: !b.active })}
                          className="px-2 py-1 rounded bg-surface-container text-[11px] font-semibold"
                        >
                          {b.active ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteBanner(b.id)}
                          className="text-text-secondary hover:text-error p-1"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-4 shadow-xs">
                <h3 className="font-headline text-[18px] font-bold text-text-primary">
                  Special Offers &amp; Coupons ({offers.length})
                </h3>
                <form
                  onSubmit={handleCreateOffer}
                  className="flex flex-col gap-2.5 p-3.5 rounded-xl bg-surface-dim border border-border"
                >
                  <input
                    type="text"
                    required
                    value={offerTitle}
                    onChange={(e) => setOfferTitle(e.target.value)}
                    placeholder="Offer Title"
                    className="px-3 py-2 rounded-lg border border-border bg-white text-body-sm"
                  />
                  <input
                    type="text"
                    value={offerDesc}
                    onChange={(e) => setOfferDesc(e.target.value)}
                    placeholder="Description"
                    className="px-3 py-2 rounded-lg border border-border bg-white text-body-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={offerCoupon}
                      onChange={(e) => setOfferCoupon(e.target.value)}
                      placeholder="Coupon Code"
                      className="px-3 py-2 rounded-lg border border-border bg-white text-body-sm uppercase"
                    />
                    <input
                      type="text"
                      value={offerDiscountText}
                      onChange={(e) => setOfferDiscountText(e.target.value)}
                      placeholder="Tag (25% OFF)"
                      className="px-3 py-2 rounded-lg border border-border bg-white text-body-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="py-2 rounded-lg bg-neutral text-white font-body text-[13px] font-semibold"
                  >
                    + Publish Special Offer
                  </button>
                </form>

                <div className="flex flex-col gap-2">
                  {offers.map((o) => (
                    <div
                      key={o.id}
                      className="p-3 rounded-xl border border-border flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="font-title text-[14px] font-bold">{o.title}</p>
                        <p className="font-label text-[11px] text-text-secondary">
                          {o.couponCode ? `Code: ${o.couponCode} · ` : ''}
                          {o.discountText}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleOfferActive(o.id)}
                          className="px-2 py-1 rounded bg-surface-container text-[11px] font-semibold"
                        >
                          {o.active ? 'Live' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteOffer(o.id)}
                          className="text-text-secondary hover:text-error p-1"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
