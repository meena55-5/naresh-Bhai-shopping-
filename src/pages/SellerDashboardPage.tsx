import React, { useEffect, useMemo, useRef, useState } from 'react';
import { type ConfirmationResult, type RecaptchaVerifier } from 'firebase/auth';
import { MARKETPLACE_CATEGORIES, STITCH_IMAGES } from '../data/seedData';
import {
  formatPhoneAuthError,
  isValidIndianMobile,
  normalizeIndianMobile,
  sendIndianPhoneOtp,
  uploadMarketplaceFile,
  verifyIndianPhoneOtp,
} from '../firebase';
import { useMarketplace } from '../context/MarketplaceContext';
import { BusinessAccountType, Product, OrderRecord, CourierBookingRequest, Shipment } from '../types';
import { SmartImage } from '../components/SmartImage';

const OTP_RESEND_SECONDS = 45;

const PHOTO_PRESETS: Array<{ key: string; label: string }> = [
  { key: 'shoe_runner_blue', label: 'Cobalt Sports Runner' },
  { key: 'shoe_sneaker_white', label: 'White Court Sneaker' },
  { key: 'shoe_knit_black', label: 'Black Knit Casual' },
  { key: 'shoe_loafer_tan', label: 'Tan Suede / Heel' },
  { key: 'shoe_high_top', label: 'High-Top Sneaker' },
  { key: 'shoe_trail_slate', label: 'Outdoor Trail Shoe' },
  { key: 'shoe_sandal_sport', label: 'Sport Sandal / Slide' },
  { key: 'shoe_oxford_espresso', label: 'Espresso Leather Formal' },
];

export const SellerDashboardPage: React.FC = () => {
  const {
    user,
    isAdminUser,
    currentSeller,
    products,
    categories,
    orders,
    payouts,
    commissions,
    adminSettings,
    isSyncingData,
    syncError,
    refreshMarketplaceData,
    getSellerPrivateBankDetails,
    completePhoneAuthSession,
    registerSellerAccount,
    submitSellerProduct,
    editSellerProduct,
    updateSellerProductStock,
    updateSellerOrderStatus,
    courierRequests,
    shipments,
    pickupRequests,
    calculateShippingEstimate,
    requestCourierBooking,
    openTrackingForOrder,
    saveDocumentToDrive,
    navigate,
    showToast,
    handleSignOut,
  } = useMarketplace();

  // OTP Login state for Sellers
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [otpMobile, setOtpMobile] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const recaptchaRef = useRef<HTMLDivElement | null>(null);
  const verifierRef = useRef<RecaptchaVerifier | null>(null);
  const confirmationRef = useRef<ConfirmationResult | null>(null);

  // Seller Registration Form state
  const [ownerName, setOwnerName] = useState(currentSeller?.ownerName || user?.displayName || '');
  const [regMobile, setRegMobile] = useState(currentSeller?.mobile || user?.phoneNumber || '');
  const [shopName, setShopName] = useState(currentSeller?.shopName || '');
  const [accountType, setAccountType] = useState<BusinessAccountType>(
    currentSeller?.accountType || 'Retailer'
  );
  const [address, setAddress] = useState(currentSeller?.address || '');
  const [gstin, setGstin] = useState(currentSeller?.gstin || '');
  const [pan, setPan] = useState(currentSeller?.pan || '');
  const [bankAccount, setBankAccount] = useState(currentSeller?.bankAccount || '');
  const [ifsc, setIfsc] = useState(currentSeller?.ifsc || '');
  const [kycDocUrl, setKycDocUrl] = useState(currentSeller?.kycDocUrl || '');
  const [kycUploadPct, setKycUploadPct] = useState<number | null>(null);
  const [kycUploadError, setKycUploadError] = useState<string | null>(null);
  const [submittingReg, setSubmittingReg] = useState(false);

  // Approved Seller Dashboard Tabs
  const [activeTab, setActiveTab] = useState<'products' | 'upload' | 'orders' | 'courier' | 'payouts'>(
    'products'
  );
  const [sellerReportPeriod, setSellerReportPeriod] = useState<'daily' | 'weekly' | 'monthly'>(
    'monthly'
  );

  // Seller Courier Booking Request Modal State
  const [bookingModalOrder, setBookingModalOrder] = useState<OrderRecord | null>(null);
  const [parcelWeightKg, setParcelWeightKg] = useState('1.2');
  const [lengthCm, setLengthCm] = useState('30');
  const [widthCm, setWidthCm] = useState('20');
  const [heightCm, setHeightCm] = useState('12');
  const [pickupAddressChoice, setPickupAddressChoice] = useState('registered');
  const [customPickupAddress, setCustomPickupAddress] = useState('');
  const [contentDesc, setContentDesc] = useState('Footwear Carton (Pair)');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [estimatedFreight, setEstimatedFreight] = useState<{
    zone: string;
    chargeableWeight: number;
    volumetricWeight: number;
    estimatedCost: number;
    codCharge: number;
    total: number;
  } | null>(null);

  // Add / Edit Product Form State
  const activeCategories = useMemo(() => {
    const live = categories.filter((c) => c.active);
    if (live.length > 0) {
      return live.map((c) => ({ id: c.id, filterKey: c.slug, label: c.label }));
    }
    return MARKETPLACE_CATEGORIES.map((c) => ({
      id: c.id,
      filterKey: c.filterKey,
      label: c.label,
    }));
  }, [categories]);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState(MARKETPLACE_CATEGORIES[0].filterKey);
  const [prodDescription, setProdDescription] = useState('');
  const [prodMrp, setProdMrp] = useState('2499');
  const [prodRetail, setProdRetail] = useState('1899');
  const [prodWholesale, setProdWholesale] = useState('1190');
  const [prodMoq, setProdMoq] = useState('12');
  const [prodStock, setProdStock] = useState('150');
  const [prodImageKey, setProdImageKey] = useState('shoe_runner_blue');
  const [prodCustomUrl, setProdCustomUrl] = useState('');
  const [localPhotoPreview, setLocalPhotoPreview] = useState<string | null>(null);
  const [photoUploadPct, setPhotoUploadPct] = useState<number | null>(null);
  const [photoUploadError, setPhotoUploadError] = useState<string | null>(null);
  const [submittingProduct, setSubmittingProduct] = useState(false);

  // Quick Stock & Order tracking drafts
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((p) => Math.max(0, p - 1)), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  useEffect(() => {
    if (currentSeller) {
      setOwnerName(currentSeller.ownerName);
      setRegMobile(currentSeller.mobile);
      setShopName(currentSeller.shopName);
      setAccountType(currentSeller.accountType);
      setAddress(currentSeller.address);
      setGstin(currentSeller.gstin);
      setPan(currentSeller.pan);
      setBankAccount(currentSeller.bankAccount);
      setIfsc(currentSeller.ifsc);
      setKycDocUrl(currentSeller.kycDocUrl || '');
      if (user?.uid === currentSeller.uid) {
        void getSellerPrivateBankDetails(user.uid).then((vault) => {
          if (vault?.bankAccount) setBankAccount(vault.bankAccount);
          if (vault?.ifsc) setIfsc(vault.ifsc);
        });
      }
    } else if (user?.phoneNumber) {
      setRegMobile(user.phoneNumber);
      if (user.displayName) setOwnerName(user.displayName);
    }
  }, [currentSeller, getSellerPrivateBankDetails, user]);

  // Strict seller ownership filtering
  const sellerProducts = useMemo(() => {
    if (!user) return [];
    return products.filter((p) => p.sellerUid === user.uid);
  }, [products, user]);

  const sellerOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter(
      (o) => o.sellerUid === user.uid || (Array.isArray(o.sellerIds) && o.sellerIds.includes(user.uid))
    );
  }, [orders, user]);

  const sellerPayouts = useMemo(() => {
    if (!user) return [];
    return payouts.filter((p) => p.sellerUid === user.uid);
  }, [payouts, user]);

  const sellerCommissions = useMemo(() => {
    if (!user) return [];
    return commissions.filter((c) => c.sellerUid === user.uid);
  }, [commissions, user]);

  const sellerCourierRequests = useMemo(() => {
    if (!user) return [];
    return courierRequests.filter(
      (r) => r.sellerUid === user.uid || (currentSeller && r.sellerUid === currentSeller.uid)
    );
  }, [courierRequests, currentSeller, user]);

  const sellerShipments = useMemo(() => {
    if (!user) return [];
    return shipments.filter(
      (s) => s.sellerUid === user.uid || (currentSeller && s.sellerUid === currentSeller.uid)
    );
  }, [shipments, currentSeller, user]);

  const sellerPickups = useMemo(() => {
    if (!user) return [];
    return pickupRequests.filter(
      (p) => p.sellerUid === user.uid || (currentSeller && p.sellerUid === currentSeller.uid)
    );
  }, [pickupRequests, currentSeller, user]);

  useEffect(() => {
    if (!bookingModalOrder) {
      setEstimatedFreight(null);
      return;
    }
    let cancelled = false;
    const weight = Math.max(0.1, parseFloat(parcelWeightKg) || 1.0);
    const l = Math.max(1, parseFloat(lengthCm) || 30);
    const w = Math.max(1, parseFloat(widthCm) || 20);
    const h = Math.max(1, parseFloat(heightCm) || 12);
    const fromPin = '282001';
    const toPin = bookingModalOrder.pinCode || '110001';
    const isCod = bookingModalOrder.paymentMethod === 'Cash on Delivery';

    calculateShippingEstimate(
      fromPin,
      toPin,
      weight,
      l,
      w,
      h,
      isCod ? 'COD' : 'Prepaid',
      isCod ? bookingModalOrder.totalAmount : 0
    ).then((est) => {
      if (!cancelled) {
        setEstimatedFreight({
          zone: est.zone,
          chargeableWeight: est.chargeableWeight,
          volumetricWeight: est.volumetricWeight,
          estimatedCost: est.baseFreight,
          codCharge: est.codFee,
          total: est.totalEstimatedCharges,
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    bookingModalOrder,
    parcelWeightKg,
    lengthCm,
    widthCm,
    heightCm,
    calculateShippingEstimate,
  ]);

  const handleOpenBookingModal = (order: OrderRecord) => {
    setBookingModalOrder(order);
    setParcelWeightKg(order.totalPairs > 1 ? (order.totalPairs * 0.9).toFixed(1) : '1.2');
    setLengthCm('32');
    setWidthCm('22');
    setHeightCm('14');
    setPickupAddressChoice('registered');
    setCustomPickupAddress('');
    setContentDesc(`${order.itemSummary} (${order.totalPairs} pairs)`);
    setSpecialInstructions('Handle with care - Premium Footwear carton');
  };

  const handleSubmitCourierRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingModalOrder || !currentSeller) return;
    setIsSubmittingBooking(true);
    try {
      const isCod = bookingModalOrder.paymentMethod === 'Cash on Delivery';
      const weight = Math.max(0.1, parseFloat(parcelWeightKg) || 1.0);
      const l = Math.max(1, parseFloat(lengthCm) || 30);
      const w = Math.max(1, parseFloat(widthCm) || 20);
      const h = Math.max(1, parseFloat(heightCm) || 12);
      const chosenAddress =
        pickupAddressChoice === 'registered'
          ? currentSeller.address
          : customPickupAddress || currentSeller.address;

      const req = await requestCourierBooking({
        orderId: bookingModalOrder.id,
        orderNumber: bookingModalOrder.orderNumber,
        sellerUid: currentSeller.uid,
        sellerName: currentSeller.shopName || currentSeller.ownerName,
        sellerPhone: currentSeller.mobile,
        buyerName: bookingModalOrder.buyerName,
        buyerPhone: bookingModalOrder.buyerPhone,
        deliveryAddress: bookingModalOrder.shippingAddress,
        deliveryPinCode: bookingModalOrder.pinCode || '110001',
        pickupAddress: chosenAddress,
        pickupPinCode: '282001',
        weightKg: weight,
        lengthCm: l,
        widthCm: w,
        heightCm: h,
        packageCount: 1,
        paymentMode: isCod ? 'COD' : 'Prepaid',
        collectableAmount: isCod ? bookingModalOrder.totalAmount : 0,
        estimatedCharges: estimatedFreight?.total || 78,
        preferredPartner: 'shiprocket',
      });

      if (req) {
        showToast(
          `Courier booking requested for Order #${bookingModalOrder.orderNumber}. Pending Admin approval.`
        );
        setBookingModalOrder(null);
      }
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const approvedCount = sellerProducts.filter((p) => p.approvalStatus === 'Approved').length;
  const pendingProdCount = sellerProducts.filter((p) => p.approvalStatus === 'Pending').length;
  const needsAttentionCount = sellerProducts.filter(
    (p) => p.approvalStatus === 'Rejected' || p.approvalStatus === 'Suspended'
  ).length;

  const totalSettledNet = sellerPayouts.reduce((sum, p) => sum + p.netPayout, 0);
  const totalCommissionDeducted = sellerCommissions
    .filter((c) => c.status !== 'Reversed')
    .reduce((sum, c) => sum + c.commissionAmount, 0);
  const pendingEarningsNet = sellerCommissions
    .filter((c) => c.status === 'Pending')
    .reduce((sum, c) => sum + c.sellerNetAmount, 0);

  const periodAnalytics = useMemo(() => {
    const now = Date.now();
    const windowMs =
      sellerReportPeriod === 'daily'
        ? 86_400_000
        : sellerReportPeriod === 'weekly'
        ? 7 * 86_400_000
        : 30 * 86_400_000;
    const cutoff = now - windowMs;

    const scopedOrders = sellerOrders.filter(
      (o) => (o.createdAtMs ?? now) >= cutoff && o.orderStatus !== 'Cancelled'
    );
    const scopedCommissions = sellerCommissions.filter(
      (c) => (c.createdAtMs ?? now) >= cutoff && c.status !== 'Reversed'
    );

    const grossRevenue =
      scopedCommissions.length > 0
        ? scopedCommissions.reduce((s, c) => s + c.grossAmount, 0)
        : scopedOrders.reduce((s, o) => s + o.totalAmount, 0);
    const commissionTotal = scopedCommissions.reduce((s, c) => s + c.commissionAmount, 0);
    const netSellerRevenue =
      scopedCommissions.length > 0
        ? scopedCommissions.reduce((s, c) => s + c.sellerNetAmount, 0)
        : Math.max(
            0,
            Math.round(
              grossRevenue *
                (1 - (currentSeller?.commissionPct ?? adminSettings.defaultCommissionPct) / 100)
            )
          );

    return {
      orderCount: scopedOrders.length,
      totalPairs: scopedOrders.reduce((s, o) => s + o.totalPairs, 0),
      grossRevenue,
      commissionTotal,
      netSellerRevenue,
    };
  }, [
    adminSettings.defaultCommissionPct,
    currentSeller?.commissionPct,
    sellerCommissions,
    sellerOrders,
    sellerReportPeriod,
  ]);

  // OTP Handlers
  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setAuthError(null);
    const cleanDigits = normalizeIndianMobile(otpMobile);
    if (!isValidIndianMobile(cleanDigits)) {
      setAuthError('Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }
    if (!recaptchaRef.current) {
      setAuthError('Security check unavailable. Please reload the page.');
      return;
    }
    setSendingOtp(true);
    if (verifierRef.current) {
      try {
        verifierRef.current.clear();
      } catch {
        // Ignore cleanup failure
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
      setOtpCode('');
      setCountdown(OTP_RESEND_SECONDS);
      showToast(`6-digit OTP sent to +91 ${cleanDigits}`);
    } catch (err) {
      setAuthError(formatPhoneAuthError(err));
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!confirmationRef.current) {
      setAuthError('OTP session expired. Request a new OTP.');
      setStep('phone');
      return;
    }
    const clean = otpCode.replace(/\D/g, '');
    if (clean.length !== 6) {
      setAuthError('Enter the 6-digit OTP sent to your mobile.');
      return;
    }
    setVerifyingOtp(true);
    try {
      const verifiedUser = await verifyIndianPhoneOtp(confirmationRef.current, clean);
      await completePhoneAuthSession(verifiedUser);
      setStep('phone');
      setOtpCode('');
    } catch (err) {
      setAuthError(formatPhoneAuthError(err));
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleKycDocPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setKycUploadError(null);
    setKycUploadPct(1);
    try {
      const uploadedUrl = await uploadMarketplaceFile(
        file,
        `seller_kyc/${user.uid}`,
        (pct) => setKycUploadPct(pct)
      );
      setKycDocUrl(uploadedUrl);
      showToast('KYC document securely uploaded to Firebase Storage');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'KYC upload failed.';
      setKycUploadError(msg);
      showToast(msg);
    } finally {
      setKycUploadPct(null);
    }
  };

  // Seller Onboarding Submit
  const handleRegistrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReg(true);
    try {
      await registerSellerAccount({
        ownerName,
        mobile: user?.phoneNumber || regMobile,
        shopName,
        accountType,
        address,
        gstin,
        pan,
        bankAccount,
        ifsc,
        kycDocUrl: kycDocUrl.trim() || undefined,
      });
    } finally {
      setSubmittingReg(false);
    }
  };

  const resetProductForm = () => {
    setEditingProduct(null);
    setProdName('');
    setProdCategory(activeCategories[0]?.filterKey || MARKETPLACE_CATEGORIES[0].filterKey);
    setProdDescription('');
    setProdMrp('2499');
    setProdRetail('1899');
    setProdWholesale('1190');
    setProdMoq('12');
    setProdStock('150');
    setProdImageKey('shoe_runner_blue');
    setProdCustomUrl('');
    setLocalPhotoPreview(null);
    setPhotoUploadPct(null);
    setPhotoUploadError(null);
  };

  const startEditingProduct = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdCategory(p.categoryGroup || p.category);
    setProdDescription(p.description);
    setProdMrp(String(p.originalPrice || Math.round(p.retailPrice * 1.25)));
    setProdRetail(String(p.retailPrice));
    setProdWholesale(String(p.wholesalePrice));
    setProdMoq(String(p.moq));
    setProdStock(String(p.stockQty));
    setProdImageKey(p.imageKey || 'shoe_runner_blue');
    setProdCustomUrl(
      p.imageUrl && p.imageUrl !== STITCH_IMAGES[p.imageKey] ? p.imageUrl : ''
    );
    setLocalPhotoPreview(null);
    setPhotoUploadPct(null);
    setPhotoUploadError(null);
    setActiveTab('upload');
  };

  const handleProductPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setPhotoUploadError(null);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLocalPhotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);

    setPhotoUploadPct(1);
    try {
      const downloadUrl = await uploadMarketplaceFile(
        file,
        `products/${user.uid}`,
        (pct) => setPhotoUploadPct(pct)
      );
      setProdCustomUrl(downloadUrl);
      showToast('Product photo uploaded to Firebase Storage');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Image upload failed.';
      setPhotoUploadError(msg);
      showToast(msg);
    } finally {
      setPhotoUploadPct(null);
    }
  };

  const handleProductFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (prodDescription.trim().length < 5) {
      showToast('Please enter a detailed product description (min 5 characters).');
      return;
    }
    setSubmittingProduct(true);
    try {
      if (editingProduct) {
        const ok = await editSellerProduct(editingProduct.id, {
          name: prodName,
          category: prodCategory,
          description: prodDescription,
          retailPrice: Number(prodRetail),
          originalPrice: Number(prodMrp),
          wholesalePrice: Number(prodWholesale),
          moq: Number(prodMoq),
          stockQty: Number(prodStock),
          imageKey: prodImageKey,
          imageUrl: prodCustomUrl,
        });
        if (ok) {
          resetProductForm();
          setActiveTab('products');
        }
      } else {
        const created = await submitSellerProduct({
          name: prodName,
          category: prodCategory,
          description: prodDescription,
          retailPrice: Number(prodRetail),
          originalPrice: Number(prodMrp),
          wholesalePrice: Number(prodWholesale),
          moq: Number(prodMoq),
          stockQty: Number(prodStock),
          imageKey: prodImageKey,
          imageUrl: prodCustomUrl,
        });
        if (created) {
          resetProductForm();
          setActiveTab('products');
        }
      }
    } finally {
      setSubmittingProduct(false);
    }
  };

  const buildSalesCsv = () => {
    const header = 'SKU,SellerID,Product,ApprovalStatus,RetailPrice,WholesalePrice,MOQ,StockQty\n';
    const rows = sellerProducts
      .map(
        (p) =>
          `${p.sku},${p.sellerId || currentSeller?.sellerId || ''},"${p.name}",${p.approvalStatus},${p.retailPrice},${p.wholesalePrice},${p.moq},${p.stockQty}`
      )
      .join('\n');
    return header + rows;
  };

  const handleExportCsv = () => {
    const blob = new Blob([buildSalesCsv()], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(currentSeller?.shopName || 'seller').replace(/\s+/g, '_')}_catalog.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Seller catalog CSV exported');
  };

  const handleBackupToDrive = async () => {
    await saveDocumentToDrive(
      `NareshBhai_Seller_${new Date().toISOString().slice(0, 10)}.csv`,
      buildSalesCsv(),
      'text/csv'
    );
  };

  // --- STAGE 1: NOT SIGNED IN -> SELLER +91 OTP LOGIN ---
  if (!user) {
    return (
      <main className="flex-1 bg-surface-dim py-8 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-surface border border-border rounded-2xl p-6 shadow-xs flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#2563eb] text-white flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">storefront</span>
              </div>
              <div>
                <h1 className="font-headline text-[21px] font-bold text-text-primary">
                  Seller Registration &amp; Login
                </h1>
                <p className="font-label text-[12px] text-text-secondary">
                  Verify your +91 Indian mobile number via 6-digit Firebase OTP
                </p>
              </div>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-error/10 border border-error/30 text-error font-body text-[13px]">
                {authError}
              </div>
            )}

            {step === 'phone' ? (
              <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seller-otp-phone" className="font-label text-label-sm font-semibold">
                    Seller Mobile Number (+91)
                  </label>
                  <div className="flex items-center rounded-xl border border-border bg-surface-dim overflow-hidden focus-within:border-[#2563eb]">
                    <span className="px-3.5 py-2.5 bg-surface-container border-r border-border font-body text-body-sm font-semibold">
                      🇮🇳 +91
                    </span>
                    <input
                      id="seller-otp-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      value={otpMobile}
                      onChange={(e) => setOtpMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="9876543210"
                      className="w-full px-3.5 py-2.5 bg-transparent text-body-sm tabular-nums focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={sendingOtp}
                  className="min-h-[44px] py-2.5 px-5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-body text-[14px] font-semibold disabled:opacity-60"
                >
                  {sendingOtp ? 'Sending 6-Digit OTP...' : 'Send Seller OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
                <div className="p-3 rounded-xl bg-surface-container flex items-center justify-between">
                  <div>
                    <p className="font-label text-[11px] text-text-secondary">OTP Sent to</p>
                    <p className="font-body text-body-sm font-semibold tabular-nums">
                      +91 {normalizeIndianMobile(otpMobile)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('phone');
                      setOtpCode('');
                      setAuthError(null);
                    }}
                    className="font-label text-[12px] text-[#1d4ed8] font-semibold hover:underline"
                  >
                    Change
                  </button>
                </div>

                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="• • • • • •"
                  className="px-4 py-3 rounded-xl border border-border bg-surface-dim font-headline text-title-lg tracking-[0.45em] text-center tabular-nums"
                />

                <div className="flex items-center justify-between">
                  <span className="font-label text-[12px] text-text-secondary tabular-nums">
                    {countdown > 0 ? `Resend in ${countdown}s` : 'Need another code?'}
                  </span>
                  <button
                    type="button"
                    disabled={countdown > 0 || sendingOtp}
                    onClick={() => handleSendOtp()}
                    className="font-label text-[12px] text-[#1d4ed8] font-semibold hover:underline disabled:text-text-muted"
                  >
                    Resend OTP
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={verifyingOtp || otpCode.length !== 6}
                  className="min-h-[44px] py-2.5 px-5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-body text-[14px] font-semibold disabled:opacity-60"
                >
                  {verifyingOtp ? 'Verifying...' : 'Verify OTP & Continue'}
                </button>
              </form>
            )}

            <div ref={recaptchaRef} id="seller-recaptcha-box" />
          </div>

          <div className="lg:col-span-6 bg-surface border border-border rounded-2xl p-6 shadow-xs flex flex-col gap-4">
            <h2 className="font-headline text-[19px] font-bold text-text-primary">
              Sell on Naresh Bhai Multi-Vendor Marketplace
            </h2>
            <ol className="flex flex-col gap-3 font-body text-[13px] text-text-secondary">
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-50 text-[#1d4ed8] font-bold text-[12px] flex items-center justify-center shrink-0">
                  1
                </span>
                <span>Verify your 10-digit Indian mobile number with 6-digit SMS OTP.</span>
              </li>
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-50 text-[#1d4ed8] font-bold text-[12px] flex items-center justify-center shrink-0">
                  2
                </span>
                <span>
                  Submit your Shop Name, Warehouse Address, GST details, and Settlement Bank Account
                  (stored in isolated bank vault).
                </span>
              </li>
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-50 text-[#1d4ed8] font-bold text-[12px] flex items-center justify-center shrink-0">
                  3
                </span>
                <span>
                  Once Admin approves your seller account, list footwear for Admin moderation,
                  track approval history, manage stock, and monitor commissions &amp; payouts.
                </span>
              </li>
            </ol>
          </div>
        </div>
      </main>
    );
  }

  // --- STAGE 2: AUTHENTICATED BUT NO SELLER PROFILE OR REJECTED ---
  if (!currentSeller || currentSeller.status === 'Rejected') {
    return (
      <main className="flex-1 bg-surface-dim py-8 px-4">
        <div className="max-w-4xl mx-auto flex flex-col gap-6">
          {isAdminUser && (
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
              <p className="font-body text-[13px] text-[#1e3a8a]">
                Signed in as Master Admin (<strong>{user.email}</strong>). To moderate sellers,
                approve products, or publish directly, open the Admin Control Center.
              </p>
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="px-4 py-2 rounded-xl bg-[#2563eb] text-white font-body text-[13px] font-semibold"
              >
                Open Admin Center →
              </button>
            </div>
          )}

          {currentSeller?.status === 'Rejected' && (
            <div className="p-5 rounded-2xl bg-red-50 border border-red-200 flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-red-800 font-title text-[15px] font-bold">
                <span className="material-symbols-outlined text-[20px]">error</span>
                <span>
                  Seller Application Rejected ({currentSeller.sellerId}) — Update &amp; Re-submit
                </span>
              </div>
              <p className="font-body text-[13px] text-red-900">
                {currentSeller.rejectionReason ||
                  'Your GST or bank details need correction before approval.'}
              </p>
            </div>
          )}

          <section className="bg-surface border border-border rounded-2xl p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4 mb-5">
              <div>
                <h1 className="font-headline text-[22px] font-bold text-text-primary">
                  Seller Onboarding &amp; KYC Form
                </h1>
                <p className="font-body text-[13px] text-text-secondary">
                  Verified Mobile:{' '}
                  <strong className="tabular-nums">{user.phoneNumber || user.email}</strong> · Bank
                  credentials are isolated in a private encrypted vault visible only to you &amp;
                  Master Admin.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-3.5 py-1.5 rounded-lg border border-border text-[12px] font-semibold hover:bg-surface-container"
              >
                Switch Account
              </button>
            </div>

            <form onSubmit={handleRegistrationSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Owner Full Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g., Mahendra Gupta"
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Mobile Number (+91)</label>
                <input
                  type="tel"
                  required
                  readOnly={Boolean(user.phoneNumber)}
                  value={user.phoneNumber || regMobile}
                  onChange={(e) => setRegMobile(e.target.value)}
                  placeholder="+91 98370 11223"
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-surface-dim text-body-sm tabular-nums"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Shop / Business Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="e.g., Royal Leather Creations"
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Seller Type</label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value as BusinessAccountType)}
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm"
                >
                  <option value="Manufacturer">Manufacturer</option>
                  <option value="Wholesaler">Wholesaler</option>
                  <option value="Distributor">Distributor</option>
                  <option value="Retailer">Retailer</option>
                </select>
              </div>

              <div className="md:col-span-2 flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">
                  Shop / Warehouse Full Address &amp; PIN
                </label>
                <input
                  type="text"
                  required
                  minLength={5}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="14 Hing Ki Mandi, Agra, UP - 282003"
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">GSTIN Number</label>
                <input
                  type="text"
                  required
                  minLength={5}
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  placeholder="09AABCR4412M1Z5"
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm uppercase tabular-nums"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">PAN Number (Optional)</label>
                <input
                  type="text"
                  value={pan}
                  onChange={(e) => setPan(e.target.value.toUpperCase())}
                  placeholder="AABCR4412M"
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm uppercase tabular-nums"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">
                  Settlement Bank Account Number (Private Vault)
                </label>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  placeholder="329010100049921"
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm tabular-nums"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">IFSC Code</label>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={ifsc}
                  onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                  placeholder="SBIN0001822"
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm uppercase tabular-nums"
                />
              </div>

              <div className="md:col-span-2 bg-surface-dim border border-border rounded-xl p-4 flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-label text-[12px] font-semibold text-text-primary">
                      GST Certificate / Shop KYC Document (Optional · JPG, PNG, PDF &lt; 5MB)
                    </p>
                    <p className="font-label text-[11px] text-text-secondary">
                      Stored securely in private Firebase Storage KYC folder.
                    </p>
                  </div>
                  <label className="px-3.5 py-1.5 rounded-lg border border-border bg-white text-[12px] font-semibold cursor-pointer hover:bg-surface-container">
                    {kycUploadPct !== null ? `Uploading ${kycUploadPct}%...` : 'Upload KYC Doc'}
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleKycDocPick}
                      className="sr-only"
                    />
                  </label>
                </div>
                {kycUploadPct !== null && (
                  <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563eb] transition-all"
                      style={{ width: `${kycUploadPct}%` }}
                    />
                  </div>
                )}
                {kycUploadError && (
                  <p className="font-label text-[12px] text-red-700">{kycUploadError}</p>
                )}
                {kycDocUrl && (
                  <p className="font-label text-[12px] text-emerald-700 font-semibold truncate">
                    KYC Attached: {kycDocUrl}
                  </p>
                )}
              </div>

              <div className="md:col-span-2 flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={submittingReg || kycUploadPct !== null}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-body text-[14px] font-semibold disabled:opacity-60"
                >
                  {submittingReg
                    ? 'Submitting Seller KYC...'
                    : 'Submit Seller Registration for Admin Approval'}
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
    );
  }

  // --- STAGE 3: PENDING APPROVAL OR SUSPENDED ---
  if (currentSeller.status === 'Pending Approval' || currentSeller.status === 'Suspended') {
    const isSuspended = currentSeller.status === 'Suspended';
    return (
      <main className="flex-1 bg-surface-dim py-10 px-4">
        <div className="max-w-3xl mx-auto bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  isSuspended ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                }`}
              >
                <span className="material-symbols-outlined text-[26px]">
                  {isSuspended ? 'block' : 'hourglass_top'}
                </span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-headline text-[21px] font-bold text-text-primary">
                    {currentSeller.shopName}
                  </h1>
                  <span className="px-2 py-0.5 rounded bg-surface-container font-label text-[11px] font-bold tabular-nums">
                    {currentSeller.sellerId}
                  </span>
                </div>
                <p className="font-label text-[13px] text-text-secondary">
                  Seller Status:{' '}
                  <strong className={isSuspended ? 'text-red-700' : 'text-amber-800'}>
                    {currentSeller.status}
                  </strong>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3.5 py-1.5 rounded-lg border border-border text-[12px] font-semibold"
            >
              Sign Out
            </button>
          </div>

          <div
            className={`p-4 rounded-xl border ${
              isSuspended
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            } font-body text-[14px]`}
          >
            {isSuspended ? (
              <>
                <strong>Your Seller Account is Suspended.</strong> You cannot add products or
                process new sales until Admin reactivates your account.
                {currentSeller.rejectionReason ? ` Reason: ${currentSeller.rejectionReason}` : ''}
              </>
            ) : (
              <>
                <strong>Awaiting Admin Verification.</strong> Your shop details, GSTIN, and private
                settlement bank account have been submitted. Once Admin approves your Seller account,
                your Seller Dashboard will unlock automatically.
              </>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] bg-surface-dim p-4 rounded-xl border border-border-subtle">
            <div>
              <span className="text-text-secondary">Owner:</span>{' '}
              <strong>{currentSeller.ownerName}</strong>
            </div>
            <div>
              <span className="text-text-secondary">Mobile:</span>{' '}
              <strong className="tabular-nums">{currentSeller.mobile}</strong>
            </div>
            <div>
              <span className="text-text-secondary">GSTIN:</span>{' '}
              <strong className="tabular-nums">{currentSeller.gstin}</strong>
            </div>
            <div>
              <span className="text-text-secondary">Bank / IFSC:</span>{' '}
              <strong className="tabular-nums">
                {bankAccount || currentSeller.bankAccount} ({ifsc || currentSeller.ifsc})
              </strong>
            </div>
            <div className="sm:col-span-2">
              <span className="text-text-secondary">Address:</span>{' '}
              <strong>{currentSeller.address}</strong>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-4 py-2 rounded-xl bg-[#2563eb] text-white font-body text-[13px] font-semibold"
            >
              Browse Marketplace
            </button>
            <button
              type="button"
              onClick={() => refreshMarketplaceData()}
              className="px-4 py-2 rounded-xl border border-border font-body text-[13px] font-medium"
            >
              {isSyncingData ? 'Refreshing Status...' : 'Refresh Approval Status'}
            </button>
            <button
              type="button"
              onClick={() => navigate('support')}
              className="px-4 py-2 rounded-xl border border-border font-body text-[13px] font-medium"
            >
              Contact Seller Support
            </button>
          </div>
        </div>
      </main>
    );
  }

  // --- STAGE 4: APPROVED SELLER DASHBOARD ---
  return (
    <main className="flex-1 bg-surface-dim">
      {/* Top Seller Portal Bar */}
      <div className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#2563eb] text-white flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">store</span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-headline text-[19px] sm:text-[22px] font-bold text-text-primary">
                  {currentSeller.shopName}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1d4ed8] font-label text-[11px] font-bold tabular-nums">
                  {currentSeller.sellerId}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-label text-[11px] font-bold">
                  Approved Seller
                </span>
              </div>
              <p className="font-label text-[12px] text-text-secondary tabular-nums">
                {currentSeller.accountType} · {currentSeller.mobile} · GST: {currentSeller.gstin} ·
                Commission: {currentSeller.commissionPct}%
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => refreshMarketplaceData()}
              disabled={isSyncingData}
              className="px-3 py-2 rounded-xl border border-border bg-surface-dim hover:bg-surface-container font-body text-[12px] font-semibold disabled:opacity-60"
            >
              {isSyncingData ? 'Syncing...' : 'Sync Data'}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-2 rounded-xl border border-border bg-surface-dim hover:bg-surface-container font-body text-[12px] font-semibold"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleBackupToDrive}
              className="px-3 py-2 rounded-xl bg-neutral text-white font-body text-[12px] font-semibold"
            >
              Save to Drive
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-3 py-2 rounded-xl border border-border font-body text-[12px] font-semibold"
            >
              Storefront
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav aria-label="Seller Portal Tabs" className="border-t border-border-subtle">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-3 overflow-x-auto py-2">
            {[
              { id: 'products', label: `My Products (${sellerProducts.length})`, icon: 'inventory_2' },
              {
                id: 'upload',
                label: editingProduct ? 'Edit & Re-submit Product' : '+ Add Product (Pending)',
                icon: 'add_box',
              },
              { id: 'orders', label: `My Orders (${sellerOrders.length})`, icon: 'local_shipping' },
              {
                id: 'courier',
                label: `Courier & Dispatch (${sellerCourierRequests.length})`,
                icon: 'conveyor_belt',
              },
              {
                id: 'payouts',
                label: `Reports & Payouts (${sellerCommissions.length})`,
                icon: 'payments',
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-3.5 py-2 rounded-xl font-body text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-[#2563eb] text-white'
                    : 'bg-surface-dim text-text-secondary hover:text-text-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        {syncError && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-body text-[13px]">
            <strong>Sync Notice:</strong> {syncError}
          </div>
        )}

        {/* Seller KPI Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
            <p className="font-label text-[12px] text-text-secondary">Approved &amp; Live SKUs</p>
            <p className="font-headline text-[24px] font-bold text-emerald-700 tabular-nums mt-1">
              {approvedCount}
            </p>
            <p className="font-label text-[11px] text-text-secondary">
              {pendingProdCount} pending · {needsAttentionCount} rejected/suspended
            </p>
          </div>
          <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
            <p className="font-label text-[12px] text-text-secondary">Seller Orders</p>
            <p className="font-headline text-[24px] font-bold text-text-primary tabular-nums mt-1">
              {sellerOrders.length}
            </p>
            <p className="font-label text-[11px] text-[#1d4ed8] font-semibold">
              Manage dispatch in Orders tab
            </p>
          </div>
          <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
            <p className="font-label text-[12px] text-text-secondary">
              Commission ({currentSeller.commissionPct}%)
            </p>
            <p className="font-headline text-[24px] font-bold text-text-primary tabular-nums mt-1">
              ₹{totalCommissionDeducted.toLocaleString('en-IN')}
            </p>
            <p className="font-label text-[11px] text-text-secondary">
              Pending Earnings: ₹{pendingEarningsNet.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
            <p className="font-label text-[12px] text-text-secondary">Net Payouts Settled</p>
            <p className="font-headline text-[24px] font-bold text-emerald-700 tabular-nums mt-1">
              ₹{totalSettledNet.toLocaleString('en-IN')}
            </p>
            <p className="font-label text-[11px] text-text-secondary tabular-nums">
              Vault Bank: {currentSeller.bankAccount}
            </p>
          </div>
        </section>

        {/* TAB 1: SELLER PRODUCTS & APPROVAL STATUS */}
        {activeTab === 'products' && (
          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-text-primary">
                  My Footwear Listings &amp; Approval History
                </h2>
                <p className="font-body text-[13px] text-text-secondary">
                  Only <strong>Approved</strong> items appear to shoppers. Pending, Rejected, or
                  Suspended products stay hidden from the public catalog.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetProductForm();
                  setActiveTab('upload');
                }}
                className="px-4 py-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-body text-[13px] font-semibold"
              >
                + Add New Product
              </button>
            </div>

            {sellerProducts.length === 0 ? (
              <div className="bg-surface border border-border rounded-2xl p-10 text-center flex flex-col items-center gap-3">
                <p className="font-body text-body-md text-text-secondary">
                  You haven’t submitted any footwear listings yet.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className="px-5 py-2.5 rounded-xl bg-[#2563eb] text-white font-body text-[13px] font-semibold"
                >
                  Submit Your First Product
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sellerProducts.map((p) => {
                  const stockVal = stockDrafts[p.id] ?? String(p.stockQty);
                  const statusTone =
                    p.approvalStatus === 'Approved'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : p.approvalStatus === 'Pending'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : p.approvalStatus === 'Suspended'
                      ? 'bg-orange-50 text-orange-800 border-orange-200'
                      : 'bg-red-50 text-red-700 border-red-200';
                  return (
                    <article
                      key={p.id}
                      className="bg-surface border border-border rounded-2xl p-4 flex flex-col gap-3 shadow-xs"
                    >
                      <div className="flex gap-3.5 items-start">
                        <div className="w-20 h-20 rounded-xl overflow-hidden bg-surface-container border border-border-subtle shrink-0">
                          <SmartImage
                            src={p.imageUrl}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-label text-[11px] text-text-secondary tabular-nums">
                              {p.sku} · {p.categoryGroup}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full border font-label text-[11px] font-bold ${statusTone}`}
                            >
                              {p.approvalStatus}
                            </span>
                          </div>
                          <h3 className="font-title text-[16px] font-bold text-text-primary mt-0.5">
                            {p.name}
                          </h3>
                          <p className="font-body text-[13px] text-text-secondary line-clamp-2 mt-0.5">
                            {p.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 mt-2 font-label text-[12px] tabular-nums">
                            <span>
                              Retail: <strong>₹{p.retailPrice.toLocaleString('en-IN')}</strong>
                            </span>
                            <span className="text-[#1d4ed8]">
                              Wholesale: <strong>₹{p.wholesalePrice.toLocaleString('en-IN')}</strong>{' '}
                              (MOQ {p.moq})
                            </span>
                          </div>
                        </div>
                      </div>

                      {p.rejectionReason && p.approvalStatus !== 'Approved' && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 font-body text-[12px] text-red-900">
                          <strong>Admin Reason:</strong> {p.rejectionReason}
                        </div>
                      )}

                      {p.approvalHistory && p.approvalHistory.length > 0 && (
                        <div className="p-2.5 rounded-xl bg-surface-dim border border-border-subtle">
                          <p className="font-label text-[11px] font-bold text-text-secondary mb-1">
                            Approval History
                          </p>
                          <ul className="flex flex-col gap-0.5 max-h-20 overflow-y-auto font-label text-[11px] text-text-secondary">
                            {p.approvalHistory.map((entry, idx) => (
                              <li key={`${p.id}-hist-${idx}`}>• {entry}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle">
                        <div className="flex items-center gap-1.5">
                          <label className="font-label text-[12px] text-text-secondary">
                            Stock:
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={stockVal}
                            onChange={(e) =>
                              setStockDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))
                            }
                            className="w-20 px-2 py-1 rounded-lg border border-border text-[13px] tabular-nums"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateSellerProductStock(p.id, Number(stockVal) || 0)
                            }
                            className="px-2.5 py-1 rounded-lg bg-surface-container hover:bg-surface-dim border border-border font-label text-[12px] font-semibold"
                          >
                            Save Stock
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => startEditingProduct(p)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-label text-[12px] font-semibold"
                        >
                          Edit &amp; Resubmit for Approval
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: ADD OR EDIT PRODUCT (FORCES PENDING STATUS) */}
        {activeTab === 'upload' && (
          <section className="bg-surface border border-border rounded-2xl p-5 sm:p-7 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4 mb-5">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-text-primary">
                  {editingProduct
                    ? `Edit "${editingProduct.name}" & Resubmit`
                    : 'Add New Footwear Product'}
                </h2>
                <p className="font-body text-[13px] text-text-secondary">
                  Sellers cannot publish directly. Every new or edited product enters{' '}
                  <strong>Pending</strong> status for Admin approval.
                </p>
              </div>
              {editingProduct && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="px-3 py-1.5 rounded-lg border border-border text-[12px] font-semibold"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleProductFormSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Product Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="e.g., Agra Handcrafted Leather Loafer"
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Footwear Category</label>
                <select
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm"
                >
                  {activeCategories.map((c) => (
                    <option key={c.id} value={c.filterKey}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2 flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">
                  Product Description (Upper, Sole, Usage)
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  value={prodDescription}
                  onChange={(e) => setProdDescription(e.target.value)}
                  placeholder="Describe upper material, outsole grip, cushioning, and box packing..."
                  className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold">MRP (₹)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={prodMrp}
                    onChange={(e) => setProdMrp(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold">Retail Price (₹)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={prodRetail}
                    onChange={(e) => setProdRetail(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold">Wholesale ₹</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={prodWholesale}
                    onChange={(e) => setProdWholesale(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold">MOQ Pairs</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={prodMoq}
                    onChange={(e) => setProdMoq(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold">Stock Pairs</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-border text-body-sm tabular-nums"
                  />
                </div>
              </div>

              {/* Photo Picker & Firebase Storage Upload */}
              <div className="md:col-span-2 bg-surface-dim border border-border rounded-xl p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="font-label text-[12px] font-semibold">
                    Product Photo (Upload to Firebase Storage, Choose Preset, or Paste HTTPS URL)
                  </label>
                  <label className="px-3.5 py-1.5 rounded-lg border border-border bg-white text-[12px] font-semibold cursor-pointer hover:bg-surface-container">
                    {photoUploadPct !== null
                      ? `Uploading ${photoUploadPct}%...`
                      : 'Upload Image to Cloud'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProductPhotoUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                {photoUploadPct !== null && (
                  <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563eb] transition-all"
                      style={{ width: `${photoUploadPct}%` }}
                    />
                  </div>
                )}

                {photoUploadError && (
                  <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 font-label text-[12px] text-red-800">
                    {photoUploadError}
                  </div>
                )}

                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {PHOTO_PRESETS.map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => {
                        setProdImageKey(preset.key);
                        setLocalPhotoPreview(null);
                      }}
                      className={`rounded-xl overflow-hidden border p-1 bg-white flex flex-col items-center gap-1 ${
                        prodImageKey === preset.key
                          ? 'border-[#2563eb] ring-2 ring-[#2563eb]/20'
                          : 'border-border'
                      }`}
                    >
                      <div className="w-full aspect-square rounded-lg overflow-hidden bg-surface-container">
                        <SmartImage
                          src={STITCH_IMAGES[preset.key]}
                          alt={preset.label}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="font-label text-[10px] truncate w-full text-center">
                        {preset.label}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden border border-border bg-white shrink-0">
                    <SmartImage
                      src={
                        prodCustomUrl.trim().startsWith('http')
                          ? prodCustomUrl.trim()
                          : localPhotoPreview || STITCH_IMAGES[prodImageKey]
                      }
                      alt="Selected preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <input
                    type="url"
                    value={prodCustomUrl}
                    onChange={(e) => setProdCustomUrl(e.target.value)}
                    placeholder="HTTPS image URL (auto-filled after Cloud upload)"
                    className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-border bg-white text-body-sm"
                  />
                </div>
              </div>

              <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="font-label text-[12px] text-amber-800 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                  Status on Save: <strong>Pending</strong> (Admin publishes after review)
                </span>
                <button
                  type="submit"
                  disabled={submittingProduct || photoUploadPct !== null}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-body text-[14px] font-semibold disabled:opacity-60"
                >
                  {submittingProduct
                    ? 'Submitting...'
                    : editingProduct
                    ? 'Save Changes & Re-submit'
                    : 'Submit Product for Admin Approval'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* TAB 3: SELLER ORDERS & FULFILLMENT */}
        {activeTab === 'orders' && (
          <section className="flex flex-col gap-4">
            <h2 className="font-headline text-[20px] font-bold text-text-primary">
              My Customer &amp; Wholesale Orders ({sellerOrders.length})
            </h2>
            {sellerOrders.length === 0 ? (
              <div className="bg-surface border border-border rounded-2xl p-8 text-center">
                <p className="font-body text-body-md text-text-secondary">
                  No orders assigned to {currentSeller.shopName} yet.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {sellerOrders.map((ord) => {
                  const trackVal = trackingDrafts[ord.id] ?? ord.trackingNumber;
                  const courierReq = sellerCourierRequests.find(
                    (r) => r.orderId === ord.id || r.orderNumber === ord.orderNumber
                  );
                  const shipment = sellerShipments.find(
                    (s) => s.orderId === ord.id || s.orderNumber === ord.orderNumber
                  );
                  const canDispatchDirectly = shipment !== undefined;

                  return (
                    <div
                      key={ord.id}
                      className="bg-surface border border-border rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-headline text-[16px] font-bold tabular-nums">
                              #{ord.orderNumber}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1d4ed8] font-label text-[11px] font-bold uppercase">
                              {ord.orderMode}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-surface-container font-label text-[11px] font-semibold">
                              {ord.orderStatus}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-surface-dim border border-border-subtle font-label text-[11px]">
                              {ord.paymentStatus}
                            </span>
                          </div>
                          <p className="font-body text-[14px] font-medium text-text-primary">
                            {ord.itemSummary} ({ord.totalPairs} pairs)
                          </p>
                          <p className="font-body text-[12px] text-text-secondary">
                            Ship to: {ord.buyerName}, {ord.shippingAddress} (PIN {ord.pinCode})
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-headline text-[18px] font-bold text-[#1d4ed8] tabular-nums">
                            ₹{ord.totalAmount.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>

                      {/* Courier & Dispatch Status Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border-subtle bg-surface-dim/40 -mx-4 sm:-mx-5 -mb-4 sm:-mb-5 p-4 rounded-b-2xl">
                        {shipment ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-label text-[12px] font-semibold inline-flex items-center gap-1.5 border border-emerald-200">
                              <span className="material-symbols-outlined text-[16px]">check_circle</span>
                              <span>Booked: {shipment.courierName} · AWB: {shipment.awbNumber}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => openTrackingForOrder(ord.orderNumber, shipment.awbNumber)}
                              className="px-3 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary font-label text-[12px] font-semibold inline-flex items-center gap-1"
                            >
                              <span className="material-symbols-outlined text-[15px]">local_shipping</span>
                              <span>Track Live</span>
                            </button>
                          </div>
                        ) : courierReq ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2.5 py-1 rounded-lg font-label text-[12px] font-semibold border ${
                                courierReq.status === 'Approved'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : courierReq.status === 'Rejected'
                                  ? 'bg-red-50 text-red-700 border-red-200'
                                  : 'bg-amber-50 text-amber-800 border-amber-200'
                              }`}
                            >
                              Courier Request: {courierReq.status} ({courierReq.weightKg} kg · est. ₹{courierReq.estimatedCharges})
                            </span>
                            {courierReq.status === 'Pending Approval' && (
                              <span className="font-label text-[11px] text-text-secondary">
                                Awaiting Admin carrier assignment &amp; AWB
                              </span>
                            )}
                            {courierReq.status === 'Rejected' && (
                              <button
                                type="button"
                                onClick={() => handleOpenBookingModal(ord)}
                                className="px-3 py-1 rounded-lg bg-primary text-white font-label text-[12px] font-semibold"
                              >
                                Edit &amp; Resubmit Request
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenBookingModal(ord)}
                              className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-label text-[12px] font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
                            >
                              <span className="material-symbols-outlined text-[16px]">local_shipping</span>
                              <span>Request Courier Booking</span>
                            </button>
                            <span className="font-label text-[11px] text-text-secondary">
                              Submit weight &amp; dimensions for Admin carrier approval
                            </span>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={trackVal}
                            onChange={(e) =>
                              setTrackingDrafts((prev) => ({ ...prev, [ord.id]: e.target.value }))
                            }
                            placeholder="AWB / Tracking #"
                            className="w-36 px-2.5 py-1.5 rounded-lg border border-border text-[12px] tabular-nums bg-white"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateSellerOrderStatus(ord.id, 'Dispatched', ord.courierName, trackVal)
                            }
                            disabled={!canDispatchDirectly && !trackVal}
                            className="px-3 py-1.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-label text-[12px] font-semibold disabled:opacity-50"
                            title={!canDispatchDirectly ? 'Admin must approve courier booking first or provide AWB' : undefined}
                          >
                            Dispatch
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateSellerOrderStatus(ord.id, 'In Transit', ord.courierName, trackVal)
                            }
                            className="px-3 py-1.5 rounded-lg border border-border font-label text-[12px] font-semibold bg-white hover:bg-surface-dim"
                          >
                            In Transit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateSellerOrderStatus(ord.id, 'Delivered', ord.courierName, trackVal)
                            }
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-label text-[12px] font-semibold"
                          >
                            Delivered
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 4: SELLER COURIER & DISPATCH OPERATIONS */}
        {activeTab === 'courier' && (
          <section className="flex flex-col gap-5">
            <div className="bg-surface border border-border rounded-2xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-text-primary">
                  Courier Logistics &amp; Dispatch Requests ({sellerCourierRequests.length})
                </h2>
                <p className="font-body text-[13px] text-text-secondary">
                  Submit parcel weight and box dimensions to request Admin carrier approval, shipping labels, and scheduled pickup.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const eligibleOrder =
                    sellerOrders.find(
                      (o) =>
                        !sellerCourierRequests.some(
                          (r) => r.orderId === o.id || r.orderNumber === o.orderNumber
                        )
                    ) || sellerOrders[0];
                  if (eligibleOrder) {
                    handleOpenBookingModal(eligibleOrder);
                  } else {
                    showToast('No pending orders available for courier booking.');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white font-body text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">add_box</span>
                <span>Request Courier Booking</span>
              </button>
            </div>

            {/* Courier KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-surface border border-border">
                <p className="font-label text-[11px] text-text-secondary">Pending Admin Approval</p>
                <p className="font-headline text-[22px] font-bold text-amber-700 tabular-nums mt-0.5">
                  {sellerCourierRequests.filter((r) => r.status === 'Pending Approval').length}
                </p>
                <p className="font-label text-[11px] text-text-secondary">Awaiting AWB Assignment</p>
              </div>
              <div className="p-3.5 rounded-xl bg-surface border border-border">
                <p className="font-label text-[11px] text-text-secondary">Approved &amp; Booked</p>
                <p className="font-headline text-[22px] font-bold text-emerald-700 tabular-nums mt-0.5">
                  {sellerCourierRequests.filter((r) => r.status === 'Approved' || r.status === 'Booked').length}
                </p>
                <p className="font-label text-[11px] text-text-secondary">AWB Generated</p>
              </div>
              <div className="p-3.5 rounded-xl bg-surface border border-border">
                <p className="font-label text-[11px] text-text-secondary">Active In Transit</p>
                <p className="font-headline text-[22px] font-bold text-primary tabular-nums mt-0.5">
                  {
                    sellerShipments.filter(
                      (s) =>
                        s.status === 'In Transit' ||
                        s.status === 'Picked Up' ||
                        s.status === 'Out for Delivery'
                    ).length
                  }
                </p>
                <p className="font-label text-[11px] text-text-secondary">Live Checkpoint Scans</p>
              </div>
              <div className="p-3.5 rounded-xl bg-surface border border-border">
                <p className="font-label text-[11px] text-text-secondary">Completed Deliveries</p>
                <p className="font-headline text-[22px] font-bold text-text-primary tabular-nums mt-0.5">
                  {sellerShipments.filter((s) => s.status === 'Delivered').length}
                </p>
                <p className="font-label text-[11px] text-text-secondary">OTP Verified</p>
              </div>
            </div>

            {/* Courier Requests List */}
            <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                <h3 className="font-headline text-[17px] font-bold text-text-primary">
                  Submitted Courier Booking Requests
                </h3>
                <span className="font-label text-[12px] text-text-secondary tabular-nums">
                  {sellerCourierRequests.length} Requests
                </span>
              </div>
              {sellerCourierRequests.length === 0 ? (
                <div className="p-8 text-center text-text-secondary font-body text-[14px]">
                  No courier requests submitted yet. Click &quot;Request Courier Booking&quot; on any confirmed order.
                </div>
              ) : (
                <div className="divide-y divide-border-subtle">
                  {sellerCourierRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-surface-dim/50 transition-colors"
                    >
                      <div className="flex flex-col gap-1 max-w-xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-headline text-[15px] font-bold tabular-nums">
                            Order #{req.orderNumber}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-bold uppercase ${
                              req.status === 'Approved' || req.status === 'Booked'
                                ? 'bg-emerald-50 text-emerald-700'
                                : req.status === 'Rejected'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {req.status}
                          </span>
                          <span className="font-label text-[11px] text-text-secondary">
                            Submitted: {req.createdAtLabel || new Date(req.createdAtMs || Date.now()).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                        <p className="font-body text-[13px] text-text-primary">
                          Customer: {req.buyerName} ({req.buyerPhone})
                        </p>
                        <p className="font-body text-[12px] text-text-secondary">
                          Pickup: {req.pickupAddress} (PIN {req.pickupPinCode}) → Delivery: {req.deliveryAddress} (PIN {req.deliveryPinCode})
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-[12px] font-label text-text-secondary mt-1">
                          <span>
                            Actual: <strong>{req.weightKg} kg</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Volumetric: <strong>{req.volumetricWeightKg} kg</strong> ({req.lengthCm}×{req.widthCm}×{req.heightCm} cm)
                          </span>
                          <span>•</span>
                          <span>
                            Est. Freight: <strong>₹{req.estimatedCharges}</strong>
                          </span>
                        </div>
                        {req.adminNotes && (
                          <p className="text-[12px] font-body text-text-secondary bg-surface-dim p-2 rounded-lg mt-1 border border-border-subtle">
                            <strong>Admin Note:</strong> {req.adminNotes}
                          </p>
                        )}
                        {req.rejectionReason && (
                          <p className="text-[12px] font-body text-red-700 bg-red-50 p-2 rounded-lg mt-1 border border-red-200">
                            <strong>Rejection Reason:</strong> {req.rejectionReason}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {req.assignedPartner ? (
                          <div className="flex items-center gap-2">
                            <span className="font-label text-[12px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                              Partner: {req.assignedPartner}
                            </span>
                          </div>
                        ) : req.status === 'Rejected' ? (
                          <button
                            type="button"
                            onClick={() => {
                              const ord = sellerOrders.find((o) => o.id === req.orderId);
                              if (ord) handleOpenBookingModal(ord);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-primary text-white font-label text-[12px] font-semibold"
                          >
                            Resubmit
                          </button>
                        ) : (
                          <span className="font-label text-[12px] text-text-secondary italic">
                            Awaiting Admin Review
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Dispatched Shipments with Live Checkpoints */}
            <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                <h3 className="font-headline text-[17px] font-bold text-text-primary">
                  Active &amp; Delivered Shipments ({sellerShipments.length})
                </h3>
              </div>
              {sellerShipments.length === 0 ? (
                <div className="p-8 text-center text-text-secondary font-body text-[14px]">
                  No active courier shipments booked yet.
                </div>
              ) : (
                <div className="divide-y divide-border-subtle">
                  {sellerShipments.map((shp) => (
                    <div
                      key={shp.id}
                      className="p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-surface-dim/50 transition-colors"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-headline text-[15px] font-bold tabular-nums">
                            AWB: {shp.awbNumber}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1d4ed8] font-label text-[11px] font-bold">
                            {shp.courierName}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold ${
                              shp.status === 'Delivered'
                                ? 'bg-emerald-50 text-emerald-700'
                                : shp.status === 'In Transit'
                                ? 'bg-blue-50 text-[#1d4ed8]'
                                : 'bg-surface-dim text-text-primary'
                            }`}
                          >
                            {shp.status}
                          </span>
                        </div>
                        <p className="font-body text-[13px] text-text-primary">
                          Order #{shp.orderNumber} · Customer: {shp.buyerName}
                        </p>
                        <p className="font-body text-[12px] text-text-secondary">
                          Delivery PIN {shp.pinCode} · Wt: {shp.weightKg} kg · Shipping: ₹{shp.shippingCharges} · {shp.paymentMode} (₹{shp.codAmount})
                        </p>
                        {shp.currentLocation && (
                          <p className="font-label text-[11px] text-text-secondary">
                            Last Location: <strong>{shp.currentLocation}</strong> ({shp.estimatedDelivery ? `Est. Delivery ${shp.estimatedDelivery}` : 'Live'})
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openTrackingForOrder(shp.orderNumber, shp.awbNumber)}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-label text-[12px] font-semibold inline-flex items-center gap-1 shadow-xs"
                        >
                          <span className="material-symbols-outlined text-[16px]">local_shipping</span>
                          <span>Track AWB</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Scheduled Pickups */}
            <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                <h3 className="font-headline text-[17px] font-bold text-text-primary">
                  Scheduled Warehouse Pickups ({sellerPickups.length})
                </h3>
              </div>
              {sellerPickups.length === 0 ? (
                <div className="p-8 text-center text-text-secondary font-body text-[14px]">
                  No pickup manifests scheduled yet. Pickups are scheduled automatically upon Admin shipment booking.
                </div>
              ) : (
                <div className="divide-y divide-border-subtle">
                  {sellerPickups.map((pick) => (
                    <div
                      key={pick.id}
                      className="p-5 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-headline text-[15px] font-bold">
                            Token: {pick.pickupTokenNumber || pick.pickupId}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1d4ed8] font-label text-[11px] font-bold">
                            {pick.courierPartner}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-label text-[11px] font-semibold">
                            {pick.status}
                          </span>
                        </div>
                        <p className="font-body text-[13px] text-text-primary mt-1">
                          Date: {pick.pickupDate} ({pick.timeSlot}) · Expected Parcels: {pick.packagesCount}
                        </p>
                        <p className="font-body text-[12px] text-text-secondary">
                          Address: {pick.pickupAddress}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 5: SELLER SALES REPORTS, COMMISSIONS & PAYOUTS */}
        {activeTab === 'payouts' && (
          <section className="flex flex-col gap-5">
            {/* Daily / Weekly / Monthly Seller Performance */}
            <div className="bg-surface border border-border rounded-2xl p-5 shadow-xs flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-[19px] font-bold text-text-primary">
                    Seller Sales &amp; Commission Report
                  </h2>
                  <p className="font-body text-[13px] text-text-secondary">
                    Real earnings calculation after {currentSeller.commissionPct}% marketplace
                    commission
                  </p>
                </div>
                <div className="flex items-center gap-1.5 bg-surface-dim p-1 rounded-xl border border-border">
                  {(['daily', 'weekly', 'monthly'] as const).map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => setSellerReportPeriod(period)}
                      className={`px-3 py-1.5 rounded-lg font-label text-[12px] font-semibold capitalize ${
                        sellerReportPeriod === period
                          ? 'bg-[#2563eb] text-white'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-surface-dim border border-border-subtle">
                  <p className="font-label text-[11px] text-text-secondary">
                    Orders ({sellerReportPeriod})
                  </p>
                  <p className="font-headline text-[21px] font-bold tabular-nums mt-0.5">
                    {periodAnalytics.orderCount}
                  </p>
                  <p className="font-label text-[11px] text-text-secondary tabular-nums">
                    {periodAnalytics.totalPairs} pairs sold
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-dim border border-border-subtle">
                  <p className="font-label text-[11px] text-text-secondary">Gross Order Value</p>
                  <p className="font-headline text-[21px] font-bold text-[#1d4ed8] tabular-nums mt-0.5">
                    ₹{periodAnalytics.grossRevenue.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-dim border border-border-subtle">
                  <p className="font-label text-[11px] text-text-secondary">
                    Platform Commission ({currentSeller.commissionPct}%)
                  </p>
                  <p className="font-headline text-[21px] font-bold text-amber-800 tabular-nums mt-0.5">
                    ₹{periodAnalytics.commissionTotal.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-dim border border-border-subtle">
                  <p className="font-label text-[11px] text-text-secondary">Net Seller Share</p>
                  <p className="font-headline text-[21px] font-bold text-emerald-700 tabular-nums mt-0.5">
                    ₹{periodAnalytics.netSellerRevenue.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </div>

            {/* Order-wise Commission Ledger */}
            <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-border flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-headline text-[17px] font-bold text-text-primary">
                  Order-Wise Commission Ledger ({sellerCommissions.length})
                </h3>
                <span className="font-label text-[12px] text-text-secondary">
                  Pending Net: ₹{pendingEarningsNet.toLocaleString('en-IN')}
                </span>
              </div>
              {sellerCommissions.length === 0 ? (
                <div className="p-6 text-center font-body text-[13px] text-text-secondary">
                  No order commission entries yet. Commissions are recorded automatically as orders
                  are placed on your footwear SKUs.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[640px]">
                    <thead className="bg-surface-dim border-b border-border font-label text-[12px] text-text-secondary">
                      <tr>
                        <th className="px-5 py-3">Order #</th>
                        <th className="px-5 py-3">Date</th>
                        <th className="px-5 py-3">Gross</th>
                        <th className="px-5 py-3">Commission</th>
                        <th className="px-5 py-3">Net Earning</th>
                        <th className="px-5 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle font-body text-[13px]">
                      {sellerCommissions.map((comm) => (
                        <tr key={comm.id}>
                          <td className="px-5 py-3 font-semibold tabular-nums">
                            #{comm.orderNumber}
                          </td>
                          <td className="px-5 py-3 text-text-secondary">{comm.dateLabel}</td>
                          <td className="px-5 py-3 tabular-nums">
                            ₹{comm.grossAmount.toLocaleString('en-IN')}
                          </td>
                          <td className="px-5 py-3 tabular-nums text-amber-800">
                            −₹{comm.commissionAmount.toLocaleString('en-IN')} ({comm.commissionPct}%)
                          </td>
                          <td className="px-5 py-3 font-bold text-emerald-700 tabular-nums">
                            ₹{comm.sellerNetAmount.toLocaleString('en-IN')}
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold ${
                                comm.status === 'Settled'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : comm.status === 'Reversed'
                                  ? 'bg-red-50 text-red-700'
                                  : 'bg-amber-50 text-amber-800'
                              }`}
                            >
                              {comm.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Bank Payout Ledger */}
            <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-headline text-[17px] font-bold text-text-primary">
                    Settled Bank Payouts ({sellerPayouts.length})
                  </h3>
                  <p className="font-body text-[12px] text-text-secondary">
                    Vault Account: {bankAccount || currentSeller.bankAccount} (
                    {ifsc || currentSeller.ifsc})
                  </p>
                </div>
              </div>
              {sellerPayouts.length === 0 ? (
                <div className="p-8 text-center text-text-secondary font-body text-[14px]">
                  No bank settlements recorded yet. Admin processes seller payouts after order
                  delivery.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[640px]">
                    <thead className="bg-surface-dim border-b border-border font-label text-[12px] text-text-secondary">
                      <tr>
                        <th className="px-5 py-3">Payout ID</th>
                        <th className="px-5 py-3">Date</th>
                        <th className="px-5 py-3">Gross Sales</th>
                        <th className="px-5 py-3">Commission</th>
                        <th className="px-5 py-3">Net Payout</th>
                        <th className="px-5 py-3">UTR Reference</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle font-body text-[13px]">
                      {sellerPayouts.map((pay) => (
                        <tr key={pay.id}>
                          <td className="px-5 py-3 font-semibold tabular-nums">{pay.payoutId}</td>
                          <td className="px-5 py-3 text-text-secondary">{pay.settlementDate}</td>
                          <td className="px-5 py-3 tabular-nums">
                            ₹{pay.grossSales.toLocaleString('en-IN')}
                          </td>
                          <td className="px-5 py-3 tabular-nums text-text-secondary">
                            ₹{pay.commission.toLocaleString('en-IN')} ({pay.commissionPct ?? 5}%)
                          </td>
                          <td className="px-5 py-3 font-bold text-emerald-700 tabular-nums">
                            ₹{pay.netPayout.toLocaleString('en-IN')}
                          </td>
                          <td className="px-5 py-3">
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-label text-[11px] font-semibold">
                              {pay.status || 'Settled'} · {pay.utrNumber}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
      {/* Seller Request Courier Booking Modal */}
      {bookingModalOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral/60 backdrop-blur-xs overflow-y-auto"
        >
          <div className="bg-surface border border-border rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden my-8 flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 bg-primary text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[24px]">local_shipping</span>
                <div>
                  <h3 className="font-headline text-[18px] font-bold">Request Courier Booking</h3>
                  <p className="font-label text-[12px] text-white/80">
                    Order #{bookingModalOrder.orderNumber} · Customer: {bookingModalOrder.buyerName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBookingModalOrder(null)}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                aria-label="Close dialog"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmitCourierRequest} className="p-6 flex flex-col gap-4 overflow-y-auto">
              {/* Order Info Strip */}
              <div className="p-3.5 rounded-xl bg-surface-dim border border-border-subtle flex flex-col gap-1">
                <div className="flex flex-wrap items-center justify-between text-[13px]">
                  <span className="font-semibold">{bookingModalOrder.itemSummary}</span>
                  <span className="font-bold text-[#1d4ed8]">₹{bookingModalOrder.totalAmount.toLocaleString('en-IN')}</span>
                </div>
                <p className="text-[12px] text-text-secondary">
                  Delivery PIN: <strong>{bookingModalOrder.pinCode || '110001'}</strong> ({bookingModalOrder.shippingAddress})
                </p>
                <p className="text-[12px] text-text-secondary">
                  Payment Mode: <strong>{bookingModalOrder.paymentMethod}</strong>
                </p>
              </div>

              {/* Pickup Address Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-[12px] font-semibold text-text-primary">
                  Pickup Address (Warehouse / Shop)
                </label>
                <div className="grid grid-cols-1 gap-2">
                  <label className={`p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer text-[13px] ${
                    pickupAddressChoice === 'registered' ? 'border-primary bg-primary/5' : 'border-border bg-surface'
                  }`}>
                    <input
                      type="radio"
                      name="pickupChoice"
                      value="registered"
                      checked={pickupAddressChoice === 'registered'}
                      onChange={() => setPickupAddressChoice('registered')}
                      className="mt-0.5"
                    />
                    <div>
                      <p className="font-semibold">{currentSeller?.shopName} (Registered Address)</p>
                      <p className="text-text-secondary text-[12px]">{currentSeller?.address} (Agra Hub - PIN 282001)</p>
                    </div>
                  </label>

                  <label className={`p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer text-[13px] ${
                    pickupAddressChoice === 'custom' ? 'border-primary bg-primary/5' : 'border-border bg-surface'
                  }`}>
                    <input
                      type="radio"
                      name="pickupChoice"
                      value="custom"
                      checked={pickupAddressChoice === 'custom'}
                      onChange={() => setPickupAddressChoice('custom')}
                      className="mt-0.5"
                    />
                    <div className="flex-1">
                      <p className="font-semibold">Alternative Warehouse Address</p>
                      {pickupAddressChoice === 'custom' && (
                        <textarea
                          rows={2}
                          required
                          value={customPickupAddress}
                          onChange={(e) => setCustomPickupAddress(e.target.value)}
                          placeholder="Enter complete pickup address with contact person and PIN..."
                          className="w-full mt-2 p-2 rounded-lg border border-border text-[12px] bg-white"
                        />
                      )}
                    </div>
                  </label>
                </div>
              </div>

              {/* Weight & Dimensions */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[11px] font-semibold">Actual Wt (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    value={parcelWeightKg}
                    onChange={(e) => setParcelWeightKg(e.target.value)}
                    className="p-2.5 rounded-xl border border-border text-[13px] tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[11px] font-semibold">Length (cm)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={lengthCm}
                    onChange={(e) => setLengthCm(e.target.value)}
                    className="p-2.5 rounded-xl border border-border text-[13px] tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[11px] font-semibold">Width (cm)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={widthCm}
                    onChange={(e) => setWidthCm(e.target.value)}
                    className="p-2.5 rounded-xl border border-border text-[13px] tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[11px] font-semibold">Height (cm)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="p-2.5 rounded-xl border border-border text-[13px] tabular-nums"
                  />
                </div>
              </div>

              {/* Volumetric Weight & Rate Estimate Summary */}
              {estimatedFreight && (
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between text-[12px]">
                    <span className="text-text-secondary">
                      Volumetric: ({lengthCm}×{widthCm}×{heightCm})/5000 = <strong>{estimatedFreight.volumetricWeight} kg</strong>
                    </span>
                    <span className="font-bold text-[#1d4ed8]">
                      Chargeable: {estimatedFreight.chargeableWeight} kg ({estimatedFreight.zone} Zone)
                    </span>
                  </div>
                  <div className="pt-2 border-t border-blue-200/60 flex items-center justify-between">
                    <div>
                      <p className="font-label text-[11px] text-text-secondary">Estimated Shipping Charges</p>
                      <p className="text-[11px] text-text-secondary">
                        Base Freight: ₹{estimatedFreight.estimatedCost} {estimatedFreight.codCharge > 0 ? `+ COD Fee: ₹${estimatedFreight.codCharge}` : ''}
                      </p>
                    </div>
                    <span className="font-headline text-[20px] font-bold text-[#1d4ed8] tabular-nums">
                      ₹{estimatedFreight.total}
                    </span>
                  </div>
                </div>
              )}

              {/* Notes for Admin / Carrier */}
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">
                  Special Instructions / Fragile Note
                </label>
                <input
                  type="text"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="e.g., Footwear shoe box carton - Handle with care"
                  className="p-2.5 rounded-xl border border-border text-[13px]"
                />
              </div>

              <div className="p-3 rounded-xl bg-surface-dim border border-border-subtle text-[12px] text-text-secondary">
                ℹ️ <strong>Courier Booking Rule:</strong> Seller cannot dispatch directly without Admin approval. Upon submission, Master Admin will assign the best carrier (Shiprocket / Shadowfax / Manual), generate the genuine AWB barcode label, and schedule warehouse pickup.
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingModalOrder(null)}
                  className="px-4 py-2.5 rounded-xl border border-border text-body-sm font-semibold hover:bg-surface-dim"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingBooking}
                  className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-body-sm font-semibold inline-flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]">send</span>
                  <span>{isSubmittingBooking ? 'Submitting...' : 'Submit Request to Admin'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
