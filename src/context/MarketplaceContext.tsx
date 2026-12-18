import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  auth,
  clearAccessToken,
  db,
  googleSignIn,
  initAuth,
  signOutUser,
} from '../firebase';
import { DriveApiError, uploadFileToDrive } from '../services/driveApi';
import {
  DEFAULT_ADMIN_SETTINGS,
  INITIAL_ADDRESSES,
  INITIAL_BANNERS,
  INITIAL_BULK_ORDERS,
  INITIAL_BUSINESS_APPLICATIONS,
  INITIAL_COMMISSIONS,
  INITIAL_COURIER_PARTNERS,
  INITIAL_COURIER_PAYMENTS,
  INITIAL_COURIER_REQUESTS,
  INITIAL_CUSTOMERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_PAYMENTS,
  INITIAL_PAYOUTS,
  INITIAL_PICKUP_REQUESTS,
  INITIAL_PRODUCTS,
  INITIAL_RETURNS,
  INITIAL_SELLERS,
  INITIAL_SHIPMENTS,
  INITIAL_SHIPPING_RATES,
  INITIAL_TICKETS,
  INITIAL_TRACKING_EVENTS,
  MARKETPLACE_CATEGORIES,
  STITCH_IMAGES,
} from '../data/seedData';
import {
  AdminSettings,
  AppNotification,
  AuditLogRecord,
  BulkOrderRecord,
  BusinessAccountType,
  BusinessApplication,
  CartItem,
  CategoryRecord,
  CommissionRecord,
  CourierBookingRequest,
  CourierPartner,
  CourierPaymentRecord,
  CourierRequestStatus,
  CustomerDirectoryRecord,
  CustomerProfile,
  CustomerStatus,
  DeliveryAddress,
  Language,
  OfferCampaign,
  OrderRecord,
  OrderStatus,
  PageRoute,
  PaymentTransaction,
  PayoutRecord,
  PickupRequest,
  Product,
  ProductApprovalStatus,
  PromoBanner,
  ReturnRecord,
  SellerAccountStatus,
  SellerBankDetails,
  SellerProfile,
  Shipment,
  ShipmentStatus,
  ShipmentTrackingEvent,
  ShippingRate,
  ShoppingMode,
  SupportTicket,
  TicketType,
  VerificationStatus,
} from '../types';

interface MarketplaceContextValue {
  route: PageRoute;
  navigate: (next: PageRoute, productId?: string) => void;
  selectedProduct: Product;
  setSelectedProductById: (id: string) => void;
  language: Language;
  toggleLanguage: () => void;
  shoppingMode: ShoppingMode;
  setShoppingMode: (mode: ShoppingMode) => void;
  user: User | null;
  authReady: boolean;
  isAdminUser: boolean;
  isCustomerPhoneUser: boolean;
  customerProfile: CustomerProfile | null;
  updateCustomerDisplayName: (name: string) => void;
  isApprovedBusinessCustomer: boolean;
  approvedBusinessName: string | null;
  hasPendingBusinessApp: boolean;
  b2bPreviewActive: boolean;
  setB2bPreviewActive: (active: boolean) => void;
  isPhoneAuthModalOpen: boolean;
  setIsPhoneAuthModalOpen: (open: boolean) => void;
  completePhoneAuthSession: (signedInUser: User, fullName?: string) => Promise<void>;
  isAdminSigningIn: boolean;
  adminAuthError: string | null;
  handleAdminSignIn: () => Promise<void>;
  driveAccessToken: string | null;
  isCheckingDriveAuth: boolean;
  isDriveSigningIn: boolean;
  driveAuthNotice: string | null;
  connectGoogleDrive: () => Promise<string | null>;
  invalidateDriveToken: () => void;
  saveDocumentToDrive: (fileName: string, content: Blob | string, mimeType: string) => Promise<boolean>;
  handleSignIn: () => Promise<void>;
  handleSignOut: () => Promise<void>;
  isSyncingData: boolean;
  syncError: string | null;
  refreshMarketplaceData: () => Promise<void>;
  products: Product[];
  approvedProducts: Product[];
  categories: CategoryRecord[];
  saveCategoryAdmin: (input: Omit<CategoryRecord, 'id'> & { id?: string }) => Promise<void>;
  deleteCategoryAdmin: (categoryId: string) => Promise<void>;
  sellers: SellerProfile[];
  currentSeller: SellerProfile | null;
  getSellerPrivateBankDetails: (sellerUid: string) => Promise<SellerBankDetails | null>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeCategoryFilter: string | null;
  setActiveCategoryFilter: (cat: string | null) => void;
  cart: CartItem[];
  totalCartCount: number;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  addToCart: (
    product: Product,
    options?: { size?: string; color?: string; mode?: 'retail' | 'wholesale'; quantity?: number }
  ) => void;
  updateCartQty: (index: number, delta: number) => void;
  removeCartItem: (index: number) => void;
  clearCart: () => void;
  isBagDrawerOpen: boolean;
  setIsBagDrawerOpen: (open: boolean) => void;
  deliveryAddresses: DeliveryAddress[];
  selectedAddress: DeliveryAddress;
  isAddressModalOpen: boolean;
  setIsAddressModalOpen: (open: boolean) => void;
  addDeliveryAddress: (input: Omit<DeliveryAddress, 'id'>) => void;
  selectDeliveryAddress: (addressId: string) => void;
  deleteDeliveryAddress: (addressId: string) => void;
  banners: PromoBanner[];
  addBanner: (banner: Omit<PromoBanner, 'id'>) => void;
  updateBanner: (id: string, updates: Partial<PromoBanner>) => void;
  deleteBanner: (id: string) => void;
  offers: OfferCampaign[];
  addOffer: (offer: Omit<OfferCampaign, 'id'>) => void;
  toggleOfferActive: (id: string) => void;
  deleteOffer: (id: string) => void;
  notifications: AppNotification[];
  unreadNotificationCount: number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  customers: CustomerDirectoryRecord[];
  toggleCustomerStatus: (customerUid: string, nextStatus: CustomerStatus) => Promise<void>;
  orders: OrderRecord[];
  payments: PaymentTransaction[];
  commissions: CommissionRecord[];
  adminSettings: AdminSettings;
  saveAdminSettings: (next: AdminSettings) => Promise<void>;
  auditLogs: AuditLogRecord[];
  placeOrder: (input: {
    buyerName: string;
    buyerPhone: string;
    shippingAddress: string;
    pinCode: string;
    paymentMethod: string;
    couponCode?: string;
  }) => Promise<OrderRecord>;
  requestOrderAction: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  updateOrderStatusAdmin: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  refundOrderAndPayment: (orderId: string, reason?: string) => Promise<void>;
  publishProduct: (input: {
    name: string;
    category: string;
    categoryGroup?: string;
    retailPrice: number;
    originalPrice?: number;
    wholesalePrice: number;
    moq: number;
    stockQty?: number;
    description?: string;
    section?: Product['section'];
    imageKey?: string;
    imageUrl?: string;
  }) => Promise<Product>;
  updateProductAdmin: (productId: string, updates: Partial<Product>) => Promise<void>;
  deleteProductAdmin: (productId: string) => Promise<void>;
  registerSellerAccount: (input: {
    ownerName: string;
    mobile: string;
    shopName: string;
    accountType: BusinessAccountType;
    address: string;
    gstin: string;
    pan: string;
    bankAccount: string;
    ifsc: string;
    kycDocUrl?: string;
  }) => Promise<SellerProfile | null>;
  submitSellerProduct: (input: {
    name: string;
    category: string;
    description: string;
    retailPrice: number;
    originalPrice?: number;
    wholesalePrice: number;
    moq: number;
    stockQty: number;
    imageKey: string;
    imageUrl?: string;
  }) => Promise<Product | null>;
  editSellerProduct: (
    productId: string,
    updates: {
      name: string;
      category: string;
      description: string;
      retailPrice: number;
      originalPrice?: number;
      wholesalePrice: number;
      moq: number;
      stockQty: number;
      imageKey: string;
      imageUrl?: string;
    }
  ) => Promise<boolean>;
  updateSellerProductStock: (productId: string, stockQty: number) => Promise<void>;
  updateSellerOrderStatus: (
    orderId: string,
    orderStatus: 'Dispatched' | 'In Transit' | 'Delivered',
    courierName?: string,
    trackingNumber?: string
  ) => Promise<void>;
  moderateSellerAccount: (
    sellerUid: string,
    status: SellerAccountStatus,
    rejectionReason?: string
  ) => Promise<void>;
  updateSellerCommission: (sellerUid: string, commissionPct: number) => Promise<void>;
  moderateProduct: (
    productId: string,
    approvalStatus: ProductApprovalStatus,
    rejectionReason?: string
  ) => Promise<void>;
  settleSellerPayout: (sellerUid: string, grossSales: number) => Promise<void>;
  bulkOrders: BulkOrderRecord[];
  updateBulkOrderStatus: (id: string, status: BulkOrderRecord['status']) => void;
  payouts: PayoutRecord[];
  businessApps: BusinessApplication[];
  submitBusinessRegistration: (input: {
    accountType: BusinessAccountType;
    businessName: string;
    ownerName: string;
    mobile: string;
    email: string;
    gstin: string;
    pan: string;
    address: string;
    bankAccount: string;
    ifsc: string;
    partyToPartyEnabled: boolean;
  }) => Promise<BusinessApplication>;
  updateVerificationStatus: (appId: string, status: VerificationStatus) => Promise<void>;
  tickets: SupportTicket[];
  submitSupportTicket: (input: {
    ticketType: TicketType;
    senderName: string;
    contactInfo: string;
    category: string;
    details: string;
  }) => Promise<SupportTicket>;
  exportDatabaseBackup: (format: 'json' | 'csv', uploadToDrive?: boolean) => Promise<void>;
  seedInitialCategoriesAndSettings: () => Promise<void>;
  // Courier Management
  courierPartners: CourierPartner[];
  shippingRates: ShippingRate[];
  courierRequests: CourierBookingRequest[];
  shipments: Shipment[];
  trackingEvents: ShipmentTrackingEvent[];
  pickupRequests: PickupRequest[];
  courierPayments: CourierPaymentRecord[];
  returns: ReturnRecord[];
  activeTrackingAwb: string | null;
  setActiveTrackingAwb: (awb: string | null) => void;
  isTrackingModalOpen: boolean;
  setIsTrackingModalOpen: (open: boolean) => void;
  openTrackingForOrder: (orderNumber: string, awbNumber?: string) => void;
  calculateShippingEstimate: (
    pickupPin: string,
    deliveryPin: string,
    weightKg: number,
    lengthCm: number,
    widthCm: number,
    heightCm: number,
    paymentMode: 'Prepaid' | 'COD',
    collectableAmount: number
  ) => Promise<{
    zone: string;
    chargeableWeight: number;
    volumetricWeight: number;
    baseFreight: number;
    fuelSurcharge: number;
    codFee: number;
    gst: number;
    totalEstimatedCharges: number;
  }>;
  requestCourierBooking: (input: {
    orderId: string;
    orderNumber: string;
    sellerUid: string;
    sellerName: string;
    sellerPhone: string;
    buyerName: string;
    buyerPhone: string;
    deliveryAddress: string;
    deliveryPinCode: string;
    pickupAddress: string;
    pickupPinCode: string;
    weightKg: number;
    lengthCm: number;
    widthCm: number;
    heightCm: number;
    packageCount: number;
    paymentMode: 'Prepaid' | 'COD';
    collectableAmount: number;
    estimatedCharges: number;
    preferredPartner?: string;
  }) => Promise<CourierBookingRequest>;
  approveCourierBooking: (
    requestId: string,
    assignedPartner: string,
    approvedCharges?: number,
    adminNotes?: string
  ) => Promise<void>;
  rejectCourierBooking: (requestId: string, rejectionReason: string) => Promise<void>;
  bookShipment: (bookingData: {
    requestId?: string;
    orderId: string;
    orderNumber: string;
    sellerUid: string;
    sellerName: string;
    buyerName: string;
    buyerPhone: string;
    deliveryAddress: string;
    pinCode: string;
    courierPartnerId: string;
    courierName: string;
    courierCode: string;
    isManual: boolean;
    manualAwb?: string;
    weightKg: number;
    dimensions: string;
    shippingCharges: number;
    codAmount: number;
    paymentMode: 'Prepaid' | 'COD';
    pickupDate: string;
    pickupTimeSlot: string;
    estimatedDelivery?: string;
  }) => Promise<Shipment>;
  schedulePickup: (input: {
    shipmentIds: string[];
    courierPartner: string;
    sellerUid: string;
    pickupAddress: string;
    pickupDate: string;
    timeSlot: string;
    notes?: string;
  }) => Promise<PickupRequest>;
  updateShipmentStatus: (
    shipmentId: string,
    nextStatus: ShipmentStatus,
    location?: string,
    remarks?: string
  ) => Promise<void>;
  cancelShipment: (shipmentId: string, reason: string) => Promise<void>;
  processReturnAction: (
    returnId: string,
    nextStatus: ReturnRecord['status'],
    refundAmount?: number
  ) => Promise<void>;
  addCourierPartner: (input: Omit<CourierPartner, 'id'>) => Promise<void>;
  toggleCourierPartnerActive: (partnerId: string) => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

const ADMIN_EMAIL = 'nareshboy341@gmail.com';

const INITIAL_CATEGORY_RECORDS: CategoryRecord[] = MARKETPLACE_CATEGORIES.map((c, idx) => ({
  id: c.id,
  slug: c.id,
  label: c.label,
  labelHi: c.labelHi,
  subtitle: c.subtitle,
  icon: c.icon,
  imageUrl: c.imageUrl,
  active: true,
  displayOrder: idx + 1,
}));

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeApprovalStatus(raw: unknown): ProductApprovalStatus {
  const val = String(raw || 'Pending');
  if (val === 'Approved') return 'Approved';
  if (val === 'Rejected' || val === 'Changes Requested') return 'Rejected';
  if (val === 'Suspended') return 'Suspended';
  return 'Pending';
}

function tsToMs(val: unknown): number {
  if (!val) return Date.now();
  if (typeof (val as Timestamp).toMillis === 'function') {
    return (val as Timestamp).toMillis();
  }
  return Date.now();
}

function tsToLabel(val: unknown, fallback = 'Today'): string {
  if (!val) return fallback;
  if (typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp)
      .toDate()
      .toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  return fallback;
}

function maskBankAccount(account: string): string {
  const clean = account.replace(/\s+/g, '');
  if (clean.length <= 4) return clean;
  return `XXXX-${clean.slice(-4)}`;
}

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<PageRoute>('home');
  const [selectedProductId, setSelectedProductId] = useState<string>(INITIAL_PRODUCTS[0].id);
  const [language, setLanguage] = useState<Language>('en');
  const [shoppingMode, setShoppingMode] = useState<ShoppingMode>(() =>
    loadLocal('nb_shopping_mode_v1', 'retail')
  );
  const [b2bPreviewActive, setB2bPreviewActive] = useState<boolean>(() =>
    loadLocal('nb_b2b_preview_v1', false)
  );

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminDocExists, setAdminDocExists] = useState(false);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [isPhoneAuthModalOpen, setIsPhoneAuthModalOpen] = useState(false);
  const [isAdminSigningIn, setIsAdminSigningIn] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);
  const [driveAccessToken, setDriveAccessToken] = useState<string | null>(null);
  const [isCheckingDriveAuth, setIsCheckingDriveAuth] = useState(true);
  const [isDriveSigningIn, setIsDriveSigningIn] = useState(false);
  const [driveAuthNotice, setDriveAuthNotice] = useState<string | null>(null);

  const [isSyncingData, setIsSyncingData] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>(() =>
    loadLocal<Product[]>('nb_products_v4', INITIAL_PRODUCTS).map((p) => ({
      ...p,
      approvalStatus: normalizeApprovalStatus(p.approvalStatus),
    }))
  );
  const [categories, setCategories] = useState<CategoryRecord[]>(() =>
    loadLocal('nb_categories_v1', INITIAL_CATEGORY_RECORDS)
  );
  const [sellers, setSellers] = useState<SellerProfile[]>(() =>
    loadLocal('nb_sellers_v2', INITIAL_SELLERS)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() =>
    loadLocal('nb_cart_v1', [
      {
        productId: INITIAL_PRODUCTS[0].id,
        name: INITIAL_PRODUCTS[0].name,
        category: INITIAL_PRODUCTS[0].category,
        imageUrl: INITIAL_PRODUCTS[0].imageUrl,
        imageKey: INITIAL_PRODUCTS[0].imageKey,
        size: 'UK 7',
        color: 'Cobalt Blue',
        mode: 'retail',
        quantity: 2,
        unitPrice: INITIAL_PRODUCTS[0].retailPrice,
        moq: INITIAL_PRODUCTS[0].moq,
      },
      {
        productId: INITIAL_PRODUCTS[6].id,
        name: INITIAL_PRODUCTS[6].name,
        category: INITIAL_PRODUCTS[6].category,
        imageUrl: INITIAL_PRODUCTS[6].imageUrl,
        imageKey: INITIAL_PRODUCTS[6].imageKey,
        size: 'UK 8',
        color: 'Cobalt / Slate',
        mode: 'retail',
        quantity: 1,
        unitPrice: INITIAL_PRODUCTS[6].retailPrice,
        moq: INITIAL_PRODUCTS[6].moq,
      },
    ])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    loadLocal('nb_wishlist_v1', ['aeropulse-cobalt', 'savile-block-heel'])
  );
  const [isBagDrawerOpen, setIsBagDrawerOpen] = useState(false);

  const [deliveryAddresses, setDeliveryAddresses] = useState<DeliveryAddress[]>(() =>
    loadLocal('nb_addresses_v1', INITIAL_ADDRESSES)
  );
  const [selectedAddressId, setSelectedAddressId] = useState<string>(() =>
    loadLocal('nb_selected_addr_v1', INITIAL_ADDRESSES[0].id)
  );

  // Delivery Addresses synced with Firestore `/addresses`
  const selectedAddress = useMemo(
    () =>
      deliveryAddresses.find((a) => a.id === selectedAddressId) ||
      deliveryAddresses[0] ||
      INITIAL_ADDRESSES[0],
    [deliveryAddresses, selectedAddressId]
  );

  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  const [banners, setBanners] = useState<PromoBanner[]>(() =>
    loadLocal('nb_banners_v1', INITIAL_BANNERS)
  );
  const [offers, setOffers] = useState<OfferCampaign[]>(() =>
    loadLocal('nb_offers_v1', INITIAL_OFFERS)
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadLocal('nb_notifs_v1', INITIAL_NOTIFICATIONS)
  );
  const [customers, setCustomers] = useState<CustomerDirectoryRecord[]>(() =>
    loadLocal('nb_customers_v2', INITIAL_CUSTOMERS)
  );

  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadLocal('nb_orders_v1', INITIAL_ORDERS)
  );
  const [payments, setPayments] = useState<PaymentTransaction[]>(() =>
    loadLocal('nb_payments_v1', INITIAL_PAYMENTS)
  );
  const [commissions, setCommissions] = useState<CommissionRecord[]>(() =>
    loadLocal('nb_commissions_v1', INITIAL_COMMISSIONS)
  );
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() =>
    loadLocal('nb_admin_settings_v1', DEFAULT_ADMIN_SETTINGS)
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>(() =>
    loadLocal('nb_audit_logs_v1', [])
  );
  const [bulkOrders, setBulkOrders] = useState<BulkOrderRecord[]>(() =>
    loadLocal('nb_bulk_v1', INITIAL_BULK_ORDERS)
  );
  const [payouts, setPayouts] = useState<PayoutRecord[]>(() =>
    loadLocal('nb_payouts_v2', INITIAL_PAYOUTS)
  );
  const [businessApps, setBusinessApps] = useState<BusinessApplication[]>(() =>
    loadLocal('nb_apps_v1', INITIAL_BUSINESS_APPLICATIONS)
  );
  const [tickets, setTickets] = useState<SupportTicket[]>(() =>
    loadLocal('nb_tickets_v1', INITIAL_TICKETS)
  );

  // Courier Management States
  const [courierPartners, setCourierPartners] = useState<CourierPartner[]>(() =>
    loadLocal('nb_courier_partners_v1', INITIAL_COURIER_PARTNERS)
  );
  const [shippingRates, setShippingRates] = useState<ShippingRate[]>(() =>
    loadLocal('nb_shipping_rates_v1', INITIAL_SHIPPING_RATES)
  );
  const [courierRequests, setCourierRequests] = useState<CourierBookingRequest[]>(() =>
    loadLocal('nb_courier_requests_v1', INITIAL_COURIER_REQUESTS)
  );
  const [shipments, setShipments] = useState<Shipment[]>(() =>
    loadLocal('nb_shipments_v1', INITIAL_SHIPMENTS)
  );
  const [trackingEvents, setTrackingEvents] = useState<ShipmentTrackingEvent[]>(() =>
    loadLocal('nb_tracking_events_v1', INITIAL_TRACKING_EVENTS)
  );
  const [pickupRequests, setPickupRequests] = useState<PickupRequest[]>(() =>
    loadLocal('nb_pickup_requests_v1', INITIAL_PICKUP_REQUESTS)
  );
  const [courierPayments, setCourierPayments] = useState<CourierPaymentRecord[]>(() =>
    loadLocal('nb_courier_payments_v1', INITIAL_COURIER_PAYMENTS)
  );
  const [returns, setReturns] = useState<ReturnRecord[]>(() =>
    loadLocal('nb_returns_v1', INITIAL_RETURNS)
  );
  const [activeTrackingAwb, setActiveTrackingAwb] = useState<string | null>(null);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('nb_courier_partners_v1', JSON.stringify(courierPartners));
  }, [courierPartners]);
  useEffect(() => {
    localStorage.setItem('nb_shipping_rates_v1', JSON.stringify(shippingRates));
  }, [shippingRates]);
  useEffect(() => {
    localStorage.setItem('nb_courier_requests_v1', JSON.stringify(courierRequests));
  }, [courierRequests]);
  useEffect(() => {
    localStorage.setItem('nb_shipments_v1', JSON.stringify(shipments));
  }, [shipments]);
  useEffect(() => {
    localStorage.setItem('nb_tracking_events_v1', JSON.stringify(trackingEvents));
  }, [trackingEvents]);
  useEffect(() => {
    localStorage.setItem('nb_pickup_requests_v1', JSON.stringify(pickupRequests));
  }, [pickupRequests]);
  useEffect(() => {
    localStorage.setItem('nb_courier_payments_v1', JSON.stringify(courierPayments));
  }, [courierPayments]);
  useEffect(() => {
    localStorage.setItem('nb_returns_v1', JSON.stringify(returns));
  }, [returns]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    localStorage.setItem('nb_shopping_mode_v1', JSON.stringify(shoppingMode));
  }, [shoppingMode]);
  useEffect(() => {
    localStorage.setItem('nb_b2b_preview_v1', JSON.stringify(b2bPreviewActive));
  }, [b2bPreviewActive]);
  useEffect(() => {
    localStorage.setItem('nb_products_v4', JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem('nb_categories_v1', JSON.stringify(categories));
  }, [categories]);
  useEffect(() => {
    localStorage.setItem('nb_sellers_v2', JSON.stringify(sellers));
  }, [sellers]);
  useEffect(() => {
    localStorage.setItem('nb_payouts_v2', JSON.stringify(payouts));
  }, [payouts]);
  useEffect(() => {
    localStorage.setItem('nb_commissions_v1', JSON.stringify(commissions));
  }, [commissions]);
  useEffect(() => {
    localStorage.setItem('nb_admin_settings_v1', JSON.stringify(adminSettings));
  }, [adminSettings]);
  useEffect(() => {
    localStorage.setItem('nb_audit_logs_v1', JSON.stringify(auditLogs));
  }, [auditLogs]);
  useEffect(() => {
    localStorage.setItem('nb_cart_v1', JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem('nb_wishlist_v1', JSON.stringify(wishlistIds));
  }, [wishlistIds]);
  useEffect(() => {
    localStorage.setItem('nb_addresses_v1', JSON.stringify(deliveryAddresses));
  }, [deliveryAddresses]);
  useEffect(() => {
    localStorage.setItem('nb_selected_addr_v1', JSON.stringify(selectedAddressId));
  }, [selectedAddressId]);
  useEffect(() => {
    localStorage.setItem('nb_banners_v1', JSON.stringify(banners));
  }, [banners]);
  useEffect(() => {
    localStorage.setItem('nb_offers_v1', JSON.stringify(offers));
  }, [offers]);
  useEffect(() => {
    localStorage.setItem('nb_notifs_v1', JSON.stringify(notifications));
  }, [notifications]);
  useEffect(() => {
    localStorage.setItem('nb_customers_v2', JSON.stringify(customers));
  }, [customers]);
  useEffect(() => {
    localStorage.setItem('nb_orders_v1', JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    localStorage.setItem('nb_payments_v1', JSON.stringify(payments));
  }, [payments]);
  useEffect(() => {
    localStorage.setItem('nb_bulk_v1', JSON.stringify(bulkOrders));
  }, [bulkOrders]);
  useEffect(() => {
    localStorage.setItem('nb_apps_v1', JSON.stringify(businessApps));
  }, [businessApps]);
  useEffect(() => {
    localStorage.setItem('nb_tickets_v1', JSON.stringify(tickets));
  }, [tickets]);

  const isCustomerPhoneUser = Boolean(user?.phoneNumber);
  const isAdminUser = Boolean(
    user?.emailVerified && (user?.email === ADMIN_EMAIL || adminDocExists)
  );
  const isVerifiedSession = Boolean(user && (user.emailVerified || user.phoneNumber));

  const userApprovedApp = businessApps.find(
    (app) =>
      app.status === 'Approved' &&
      user &&
      (app.ownerUid === user.uid ||
        (user.phoneNumber && app.mobile.replace(/\D/g, '').endsWith(user.phoneNumber.slice(-10))))
  );
  const hasPendingBusinessApp = Boolean(
    businessApps.find(
      (app) =>
        app.status === 'Pending Review' &&
        user &&
        (app.ownerUid === user.uid ||
          (user.phoneNumber &&
            app.mobile.replace(/\D/g, '').endsWith(user.phoneNumber.slice(-10))))
    )
  );
  const isApprovedBusinessCustomer = Boolean(
    isAdminUser || userApprovedApp || b2bPreviewActive
  );
  const approvedBusinessName = isAdminUser
    ? 'Naresh Bhai Admin B2B'
    : userApprovedApp?.businessName ||
      (b2bPreviewActive ? 'Metro Footwear Depot (Verified B2B)' : null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setCustomerProfile(null);
        setAdminDocExists(false);
      }
    });
    const unsubDrive = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setDriveAccessToken(accessToken);
        setIsCheckingDriveAuth(false);
      },
      () => {
        setDriveAccessToken(null);
        setIsCheckingDriveAuth(false);
      }
    );
    return () => {
      unsubAuth();
      unsubDrive();
    };
  }, []);

  const approvedProducts = React.useMemo(
    () => products.filter((p) => p.approvalStatus === 'Approved'),
    [products]
  );

  const currentSeller = React.useMemo(() => {
    if (!user) return null;
    return sellers.find((s) => s.uid === user.uid) || null;
  }, [sellers, user]);

  const mapProductDoc = useCallback((dId: string, data: Record<string, unknown>): Product => {
    const imgKey = String(data.imageKey || 'shoe_runner_blue');
    const rawUrl = typeof data.imageUrl === 'string' ? data.imageUrl : '';
    const validUrl =
      rawUrl.startsWith('https://') || rawUrl.startsWith('http://')
        ? rawUrl
        : STITCH_IMAGES[imgKey] || STITCH_IMAGES.shoe_runner_blue;
    return {
      id: dId,
      sku: String(data.sku || dId.toUpperCase()),
      name: String(data.name || ''),
      category: String(data.category || 'Footwear'),
      categoryGroup: String(data.categoryGroup || data.category || 'Sports Shoes'),
      brand: String(data.brand || 'Naresh Bhai'),
      manufacturer: String(data.manufacturer || 'Verified Seller'),
      retailPrice: Number(data.retailPrice || 1999),
      originalPrice: data.originalPrice ? Number(data.originalPrice) : undefined,
      wholesalePrice: Number(data.wholesalePrice || 1299),
      moq: Number(data.moq || 12),
      stockQty: Number(data.stockQty || 100),
      rating: Number(data.rating || 4.8),
      reviewCount: Number(data.reviewCount || 12),
      description: String(data.description || ''),
      imageKey: imgKey,
      imageUrl: validUrl,
      section: (data.section as Product['section']) || 'latest',
      colors: ['Cobalt Blue', 'Matte Black'],
      sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
      upperMaterial: 'Engineered Mesh',
      sellerUid: String(data.sellerUid || ''),
      sellerId: data.sellerId ? String(data.sellerId) : undefined,
      sellerName: data.sellerName ? String(data.sellerName) : undefined,
      approvalStatus: normalizeApprovalStatus(data.approvalStatus),
      rejectionReason: data.rejectionReason ? String(data.rejectionReason) : undefined,
      approvalHistory: Array.isArray(data.approvalHistory)
        ? (data.approvalHistory as string[])
        : undefined,
    };
  }, []);

  // Load public catalog, categories & global admin settings (one-time bounded fetch)
  useEffect(() => {
    let active = true;
    async function loadPublicCollections() {
      try {
        const [prodSnap, catSnap, settingsSnap] = await Promise.all([
          getDocs(
            query(
              collection(db, 'products'),
              where('approvalStatus', '==', 'Approved'),
              limit(60)
            )
          ).catch(() => null),
          getDocs(query(collection(db, 'categories'), limit(30))).catch(() => null),
          getDoc(doc(db, 'admin_settings', 'global')).catch(() => null),
        ]);

        if (!active) return;

        if (prodSnap && !prodSnap.empty) {
          const remoteProducts = prodSnap.docs.map((d) => mapProductDoc(d.id, d.data()));
          setProducts((prev) => {
            const byId = new Map(prev.map((p) => [p.id, p]));
            remoteProducts.forEach((rp) => byId.set(rp.id, rp));
            return Array.from(byId.values());
          });
        }

        if (catSnap && !catSnap.empty) {
          const remoteCats: CategoryRecord[] = catSnap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                slug: String(data.slug || d.id),
                label: String(data.label || ''),
                labelHi: String(data.labelHi || ''),
                subtitle: String(data.subtitle || ''),
                icon: String(data.icon || 'category'),
                imageUrl: String(data.imageUrl || STITCH_IMAGES.shoe_runner_blue),
                active: Boolean(data.active ?? true),
                displayOrder: Number(data.displayOrder ?? 10),
              };
            })
            .sort((a, b) => a.displayOrder - b.displayOrder);
          setCategories(remoteCats);
        }

        if (settingsSnap && settingsSnap.exists()) {
          const s = settingsSnap.data();
          setAdminSettings({
            defaultCommissionPct: Number(s.defaultCommissionPct ?? 5),
            gstRatePct: Number(s.gstRatePct ?? 12),
            codEnabled: Boolean(s.codEnabled ?? true),
            maxCodAmount: Number(s.maxCodAmount ?? 15000),
            freeShippingThreshold: Number(s.freeShippingThreshold ?? 999),
            storeNotice: String(s.storeNotice || DEFAULT_ADMIN_SETTINGS.storeNotice),
            autoBackupNote: String(s.autoBackupNote || DEFAULT_ADMIN_SETTINGS.autoBackupNote),
            updatedBy: String(s.updatedBy || ADMIN_EMAIL),
          });
        }
      } catch (err) {
        console.warn('Public Firestore collections fetch notice:', err);
      }
    }
    loadPublicCollections();
    return () => {
      active = false;
    };
  }, [mapProductDoc]);

  // Role-scoped sync across all authenticated Firestore collections
  const refreshMarketplaceData = useCallback(async () => {
    if (!authReady || !user) return;
    setIsSyncingData(true);
    setSyncError(null);
    const uid = user.uid;

    try {
      if (user.emailVerified && user.email !== ADMIN_EMAIL) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', uid));
          setAdminDocExists(adminSnap.exists());
        } catch {
          setAdminDocExists(false);
        }
      } else {
        setAdminDocExists(false);
      }

      if (user.phoneNumber) {
        try {
          const profileSnap = await getDoc(doc(db, 'users', uid));
          if (profileSnap.exists()) {
            const data = profileSnap.data();
            setCustomerProfile({
              uid,
              displayName: String(data.displayName || user.displayName || 'Customer'),
              phoneNumber: String(data.phoneNumber || user.phoneNumber),
              role: 'customer',
            });
          } else {
            setCustomerProfile({
              uid,
              displayName: user.displayName || 'Verified Customer',
              phoneNumber: user.phoneNumber,
              role: 'customer',
            });
          }
        } catch {
          setCustomerProfile({
            uid,
            displayName: user.displayName || 'Verified Customer',
            phoneNumber: user.phoneNumber,
            role: 'customer',
          });
        }
      }

      // 1. Customers directory (Admin sees all; Customer sees own doc)
      try {
        const custSnap = isAdminUser
          ? await getDocs(query(collection(db, 'customers'), limit(100)))
          : await getDocs(query(collection(db, 'customers'), where('uid', '==', uid), limit(5)));
        if (!custSnap.empty) {
          const remoteCusts: CustomerDirectoryRecord[] = custSnap.docs.map((d) => {
            const c = d.data();
            return {
              id: d.id,
              uid: String(c.uid || d.id),
              customerCode: String(c.customerCode || `CUST-${d.id.slice(0, 6).toUpperCase()}`),
              name: String(c.name || 'Customer'),
              phone: String(c.phone || ''),
              city: String(c.city || 'India'),
              accountMode: c.accountMode === 'Approved B2B' ? 'Approved B2B' : 'Retail',
              status: c.status === 'Suspended' ? 'Suspended' : 'Active',
              totalOrders: Number(c.totalOrders ?? 0),
              totalSpent: Number(c.totalSpent ?? 0),
              joinedDate: String(c.joinedDate || tsToLabel(c.createdAt)),
            };
          });
          setCustomers((prev) => {
            const byId = new Map(prev.map((c) => [c.id, c]));
            remoteCusts.forEach((rc) => byId.set(rc.id, rc));
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        console.warn('Customers sync notice:', err);
      }

      // 2. Sellers registry
      try {
        const mapSeller = (dId: string, data: Record<string, unknown>): SellerProfile => ({
          uid: String(data.uid || dId),
          sellerId: String(data.sellerId || `SLR-${dId.slice(0, 6).toUpperCase()}`),
          ownerName: String(data.ownerName || ''),
          mobile: String(data.mobile || ''),
          shopName: String(data.shopName || ''),
          accountType: (data.accountType as BusinessAccountType) || 'Retailer',
          address: String(data.address || ''),
          gstin: String(data.gstin || ''),
          pan: String(data.pan || ''),
          bankAccount: String(data.maskedBank || data.bankAccount || 'XXXX'),
          ifsc: String(data.ifsc || ''),
          kycDocUrl: data.kycDocUrl ? String(data.kycDocUrl) : undefined,
          commissionPct: Number(data.commissionPct ?? 5),
          status: (data.status as SellerAccountStatus) || 'Pending Approval',
          rejectionReason: data.rejectionReason ? String(data.rejectionReason) : undefined,
          joinedDate: tsToLabel(data.createdAt, 'Synced Live'),
        });

        if (isAdminUser) {
          const sellersSnap = await getDocs(query(collection(db, 'sellers'), limit(60)));
          if (!sellersSnap.empty) {
            const remoteSellers = sellersSnap.docs.map((d) => mapSeller(d.id, d.data()));
            setSellers((prev) => {
              const byId = new Map(prev.map((s) => [s.uid, s]));
              remoteSellers.forEach((rs) => byId.set(rs.uid, rs));
              return Array.from(byId.values());
            });
          }
        } else {
          const ownSellerSnap = await getDoc(doc(db, 'sellers', uid));
          if (ownSellerSnap.exists()) {
            const rs = mapSeller(ownSellerSnap.id, ownSellerSnap.data());
            setSellers((prev) => {
              const byId = new Map(prev.map((s) => [s.uid, s]));
              byId.set(rs.uid, rs);
              return Array.from(byId.values());
            });
          }
        }
      } catch (err) {
        console.warn('Sellers sync notice:', err);
      }

      // 3. Role-scoped Products (Admin all, Seller own)
      try {
        const prodQuery = isAdminUser
          ? query(collection(db, 'products'), limit(120))
          : query(collection(db, 'products'), where('sellerUid', '==', uid), limit(60));
        const prodSnap = await getDocs(prodQuery);
        if (!prodSnap.empty) {
          const remoteProds = prodSnap.docs.map((d) => mapProductDoc(d.id, d.data()));
          setProducts((prev) => {
            const byId = new Map(prev.map((p) => [p.id, p]));
            remoteProds.forEach((rp) => byId.set(rp.id, rp));
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        console.warn('Products sync notice:', err);
      }

      // 4. Orders
      try {
        const ordersQuery = isAdminUser
          ? query(collection(db, 'orders'), limit(80))
          : query(collection(db, 'orders'), where('userId', '==', uid), limit(40));
        const ordersSnap = await getDocs(ordersQuery);
        const sellerOrdersSnap = !isAdminUser
          ? await getDocs(
              query(collection(db, 'orders'), where('sellerIds', 'array-contains', uid), limit(40))
            ).catch(() => null)
          : null;

        const combinedDocs = [...ordersSnap.docs, ...(sellerOrdersSnap ? sellerOrdersSnap.docs : [])];
        if (combinedDocs.length > 0) {
          const remoteOrders: OrderRecord[] = combinedDocs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              orderNumber: String(data.orderNumber),
              userId: String(data.userId),
              sellerUid: data.sellerUid ? String(data.sellerUid) : undefined,
              sellerIds: Array.isArray(data.sellerIds) ? (data.sellerIds as string[]) : undefined,
              buyerName: String(data.buyerName),
              buyerPhone: String(data.buyerPhone),
              shippingAddress: String(data.shippingAddress),
              pinCode: String(data.pinCode),
              orderMode: data.orderMode === 'wholesale' ? 'wholesale' : 'retail',
              itemSummary: String(data.itemSummary),
              totalPairs: Number(data.totalPairs),
              totalAmount: Number(data.totalAmount),
              paymentMethod: String(data.paymentMethod),
              paymentStatus: data.paymentStatus as OrderRecord['paymentStatus'],
              orderStatus: data.orderStatus as OrderStatus,
              courierName: String(data.courierName),
              trackingNumber: String(data.trackingNumber),
              dateLabel: String(data.dateLabel || tsToLabel(data.createdAt, 'Synced Live')),
              createdAtMs: tsToMs(data.createdAt),
              imageUrl: STITCH_IMAGES.shoe_runner_blue,
            };
          });
          setOrders((prev) => {
            const byId = new Map(prev.map((o) => [o.id, o]));
            remoteOrders.forEach((ro) => byId.set(ro.id, ro));
            return Array.from(byId.values()).sort(
              (a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0)
            );
          });
        }
      } catch (err) {
        console.warn('Orders sync notice:', err);
      }

      // 5. Payments
      try {
        const payQuery = isAdminUser
          ? query(collection(db, 'payments'), limit(80))
          : query(collection(db, 'payments'), where('userId', '==', uid), limit(40));
        const paySnap = await getDocs(payQuery);
        if (!paySnap.empty) {
          const remotePays: PaymentTransaction[] = paySnap.docs.map((d) => {
            const p = d.data();
            return {
              id: d.id,
              txnId: String(p.txnId),
              orderId: String(p.orderId),
              orderNumber: String(p.orderNumber),
              userId: String(p.userId),
              sellerUid: String(p.sellerUid),
              date: String(p.dateLabel || tsToLabel(p.createdAt)),
              method: String(p.method),
              amount: Number(p.amount),
              status: p.status as PaymentTransaction['status'],
              createdAtMs: tsToMs(p.createdAt),
            };
          });
          setPayments((prev) => {
            const byId = new Map(prev.map((x) => [x.id, x]));
            remotePays.forEach((rp) => byId.set(rp.id, rp));
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        console.warn('Payments sync notice:', err);
      }

      // 6. Commissions
      try {
        const commQuery = isAdminUser
          ? query(collection(db, 'commissions'), limit(80))
          : query(collection(db, 'commissions'), where('sellerUid', '==', uid), limit(40));
        const commSnap = await getDocs(commQuery);
        if (!commSnap.empty) {
          const remoteComms: CommissionRecord[] = commSnap.docs.map((d) => {
            const c = d.data();
            return {
              id: d.id,
              orderId: String(c.orderId),
              orderNumber: String(c.orderNumber),
              sellerUid: String(c.sellerUid),
              shopName: String(c.shopName),
              grossAmount: Number(c.grossAmount),
              commissionPct: Number(c.commissionPct),
              commissionAmount: Number(c.commissionAmount),
              sellerNetAmount: Number(c.sellerNetAmount),
              status: (c.status as CommissionRecord['status']) || 'Pending',
              dateLabel: String(c.dateLabel || tsToLabel(c.createdAt)),
              createdAtMs: tsToMs(c.createdAt),
            };
          });
          setCommissions((prev) => {
            const byId = new Map(prev.map((x) => [x.id, x]));
            remoteComms.forEach((rc) => byId.set(rc.id, rc));
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        console.warn('Commissions sync notice:', err);
      }

      // 7. Seller Payouts (`seller_payouts`)
      try {
        const spQuery = isAdminUser
          ? query(collection(db, 'seller_payouts'), limit(60))
          : query(collection(db, 'seller_payouts'), where('sellerUid', '==', uid), limit(40));
        const spSnap = await getDocs(spQuery);
        if (!spSnap.empty) {
          const remotePayouts: PayoutRecord[] = spSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              payoutId: String(data.payoutId),
              sellerUid: String(data.sellerUid),
              shopName: String(data.shopName),
              settlementDate: String(data.settlementDate),
              grossSales: Number(data.grossSales),
              commissionPct: Number(data.commissionPct ?? 5),
              commission: Number(data.commission),
              netPayout: Number(data.netPayout),
              utrNumber: String(data.utrNumber),
              status: (data.status as PayoutRecord['status']) || 'Settled',
            };
          });
          setPayouts((prev) => {
            const byId = new Map(prev.map((p) => [p.id, p]));
            remotePayouts.forEach((rp) => byId.set(rp.id, rp));
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        console.warn('seller_payouts sync notice:', err);
      }

      // 8. Addresses
      try {
        const addrSnap = await getDocs(
          query(collection(db, 'addresses'), where('userId', '==', uid), limit(20))
        );
        if (!addrSnap.empty) {
          const remoteAddrs: DeliveryAddress[] = addrSnap.docs.map((d) => {
            const a = d.data();
            return {
              id: d.id,
              userId: String(a.userId),
              label: String(a.label),
              recipientName: String(a.recipientName),
              phone: String(a.phone),
              street: String(a.street),
              city: String(a.city),
              state: String(a.state),
              pinCode: String(a.pinCode),
              isDefault: Boolean(a.isDefault),
            };
          });
          setDeliveryAddresses(remoteAddrs);
          setSelectedAddressId(remoteAddrs[0].id);
        }
      } catch (err) {
        console.warn('Addresses sync notice:', err);
      }

      // 9. Notifications
      try {
        const notifSnap = await getDocs(
          query(collection(db, 'notifications'), where('userId', '==', uid), limit(25))
        );
        if (!notifSnap.empty) {
          const remoteNotifs: AppNotification[] = notifSnap.docs.map((d) => {
            const n = d.data();
            return {
              id: d.id,
              userId: String(n.userId),
              title: String(n.title),
              message: String(n.message),
              timeLabel: String(n.timeLabel || tsToLabel(n.createdAt)),
              read: Boolean(n.read),
              targetRoute: n.targetRoute as PageRoute | undefined,
            };
          });
          setNotifications(remoteNotifs);
        }
      } catch (err) {
        console.warn('Notifications sync notice:', err);
      }

      // 10. Audit Logs (Master Admin only)
      if (isAdminUser) {
        try {
          const logSnap = await getDocs(
            query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(40))
          );
          if (!logSnap.empty) {
            const remoteLogs: AuditLogRecord[] = logSnap.docs.map((d) => {
              const l = d.data();
              return {
                id: d.id,
                actorUid: String(l.actorUid),
                actorEmail: String(l.actorEmail),
                action: String(l.action),
                entityType: l.entityType as AuditLogRecord['entityType'],
                entityId: String(l.entityId),
                summary: String(l.summary),
                timestampLabel: tsToLabel(l.createdAt, 'Recent'),
                createdAtMs: tsToMs(l.createdAt),
              };
            });
            setAuditLogs(remoteLogs);
          }
        } catch (err) {
          console.warn('Audit logs sync notice:', err);
        }
      }

      // 11. Business Applications & Support Tickets
      try {
        const appsQuery = isAdminUser
          ? query(collection(db, 'businessApplications'), limit(30))
          : query(collection(db, 'businessApplications'), where('ownerUid', '==', uid), limit(30));
        const appsSnap = await getDocs(appsQuery);
        if (!appsSnap.empty) {
          const remoteApps: BusinessApplication[] = appsSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              applicationCode: String(data.applicationCode),
              ownerUid: String(data.ownerUid),
              accountType: data.accountType as BusinessAccountType,
              businessName: String(data.businessName),
              ownerName: String(data.ownerName),
              mobile: String(data.mobile),
              email: String(data.email),
              gstin: String(data.gstin),
              pan: String(data.pan),
              address: String(data.address),
              bankAccount: String(data.bankAccount),
              ifsc: String(data.ifsc),
              partyToPartyEnabled: Boolean(data.partyToPartyEnabled),
              status: data.status as VerificationStatus,
              shopImageUrl: STITCH_IMAGES.promo_formal,
              docsSummary: 'GST_Cert.pdf · Cancelled_Cheque.jpg',
            };
          });
          setBusinessApps((prev) => {
            const byId = new Map(prev.map((a) => [a.id, a]));
            remoteApps.forEach((ra) => byId.set(ra.id, ra));
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        console.warn('businessApplications sync notice:', err);
      }

      try {
        const tktQuery = isAdminUser
          ? query(collection(db, 'supportTickets'), limit(30))
          : query(collection(db, 'supportTickets'), where('userId', '==', uid), limit(30));
        const tktSnap = await getDocs(tktQuery);
        if (!tktSnap.empty) {
          const remoteTickets: SupportTicket[] = tktSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ticketCode: String(data.ticketCode),
              userId: String(data.userId),
              ticketType: data.ticketType as TicketType,
              senderName: String(data.senderName),
              contactInfo: String(data.contactInfo),
              category: String(data.category),
              details: String(data.details),
              status: data.status as SupportTicket['status'],
              createdAtLabel: tsToLabel(data.createdAt, 'Synced Live'),
            };
          });
          setTickets((prev) => {
            const byId = new Map(prev.map((t) => [t.id, t]));
            remoteTickets.forEach((rt) => byId.set(rt.id, rt));
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        console.warn('supportTickets sync notice:', err);
      }

      // 14. Courier Partners
      try {
        const partnersSnap = await getDocs(query(collection(db, 'courier_partners'), limit(20)));
        if (!partnersSnap.empty) {
          const remotePartners: CourierPartner[] = partnersSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              code: String(data.code),
              name: String(data.name),
              active: Boolean(data.active),
              apiMode: data.apiMode || 'live',
              trackingUrlTemplate: String(data.trackingUrlTemplate),
              rating: Number(data.rating) || 4.5,
              avgDeliveryDays: Number(data.avgDeliveryDays) || 3,
              codSupported: Boolean(data.codSupported),
              pickupSupported: Boolean(data.pickupSupported),
              hasCredentials: Boolean(data.hasCredentials),
            };
          });
          setCourierPartners((prev) => {
            const byId = new Map(prev.map((p) => [p.id, p]));
            remotePartners.forEach((rp) => byId.set(rp.id, rp));
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        console.warn('courier_partners sync notice:', err);
      }

      // 15. Courier Booking Requests
      try {
        const reqQuery = isAdminUser
          ? query(collection(db, 'courier_requests'), limit(60))
          : query(collection(db, 'courier_requests'), where('sellerUid', '==', uid), limit(40));
        const reqSnap = await getDocs(reqQuery);
        if (!reqSnap.empty) {
          const remoteReqs: CourierBookingRequest[] = reqSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              orderId: String(data.orderId),
              orderNumber: String(data.orderNumber),
              sellerUid: String(data.sellerUid),
              sellerName: String(data.sellerName),
              sellerPhone: String(data.sellerPhone),
              buyerName: String(data.buyerName),
              buyerPhone: String(data.buyerPhone),
              deliveryAddress: String(data.deliveryAddress),
              deliveryPinCode: String(data.deliveryPinCode),
              pickupAddress: String(data.pickupAddress),
              pickupPinCode: String(data.pickupPinCode),
              weightKg: Number(data.weightKg) || 0.5,
              lengthCm: Number(data.lengthCm) || 28,
              widthCm: Number(data.widthCm) || 18,
              heightCm: Number(data.heightCm) || 12,
              volumetricWeightKg: Number(data.volumetricWeightKg) || 1.2,
              packageCount: Number(data.packageCount) || 1,
              paymentMode: data.paymentMode || 'Prepaid',
              collectableAmount: Number(data.collectableAmount) || 0,
              estimatedCharges: Number(data.estimatedCharges) || 0,
              approvedCharges: data.approvedCharges ? Number(data.approvedCharges) : undefined,
              preferredPartner: data.preferredPartner ? String(data.preferredPartner) : undefined,
              assignedPartner: data.assignedPartner ? String(data.assignedPartner) : undefined,
              status: (data.status as CourierRequestStatus) || 'Pending Approval',
              adminNotes: data.adminNotes ? String(data.adminNotes) : undefined,
              rejectionReason: data.rejectionReason ? String(data.rejectionReason) : undefined,
              createdAtLabel: new Date().toLocaleDateString('en-IN'),
              createdAtMs: Date.now(),
            };
          });
          setCourierRequests((prev) => {
            const byId = new Map(prev.map((r) => [r.id, r]));
            remoteReqs.forEach((rr) => byId.set(rr.id, rr));
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        console.warn('courier_requests sync notice:', err);
      }

      // 16. Shipments
      try {
        const shpQuery = isAdminUser
          ? query(collection(db, 'shipments'), limit(80))
          : user.phoneNumber
          ? query(collection(db, 'shipments'), where('buyerPhone', '==', user.phoneNumber), limit(30))
          : query(collection(db, 'shipments'), where('sellerUid', '==', uid), limit(40));
        const shpSnap = await getDocs(shpQuery);
        if (!shpSnap.empty) {
          const remoteShipments: Shipment[] = shpSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              shipmentId: String(data.shipmentId || d.id),
              orderId: String(data.orderId),
              orderNumber: String(data.orderNumber),
              sellerUid: String(data.sellerUid),
              sellerName: String(data.sellerName),
              buyerName: String(data.buyerName),
              buyerPhone: String(data.buyerPhone),
              deliveryAddress: String(data.deliveryAddress),
              pinCode: String(data.pinCode),
              courierPartnerId: String(data.courierPartnerId),
              courierName: String(data.courierName),
              awbNumber: String(data.awbNumber),
              weightKg: Number(data.weightKg) || 0.5,
              dimensions: String(data.dimensions || '28x18x12 cm'),
              shippingCharges: Number(data.shippingCharges) || 0,
              codAmount: Number(data.codAmount) || 0,
              paymentMode: data.paymentMode || 'Prepaid',
              status: (data.status as ShipmentStatus) || 'Manifested',
              pickupDate: String(data.pickupDate || ''),
              pickupTimeSlot: String(data.pickupTimeSlot || ''),
              trackingUrl: data.trackingUrl ? String(data.trackingUrl) : undefined,
              currentLocation: data.currentLocation ? String(data.currentLocation) : undefined,
              estimatedDelivery: String(data.estimatedDelivery || ''),
              createdAtLabel: new Date().toLocaleDateString('en-IN'),
              createdAtMs: Date.now(),
            };
          });
          setShipments((prev) => {
            const byId = new Map(prev.map((s) => [s.id, s]));
            remoteShipments.forEach((rs) => byId.set(rs.id, rs));
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        console.warn('shipments sync notice:', err);
      }

      // 17. Tracking Events
      try {
        const trkSnap = await getDocs(query(collection(db, 'shipment_tracking'), limit(100)));
        if (!trkSnap.empty) {
          const remoteEvents: ShipmentTrackingEvent[] = trkSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              shipmentId: String(data.shipmentId),
              awbNumber: String(data.awbNumber),
              orderNumber: String(data.orderNumber),
              status: String(data.status),
              activity: String(data.activity),
              location: String(data.location),
              timestampLabel: String(data.timestampLabel),
              timestampMs: Date.now(),
            };
          });
          setTrackingEvents((prev) => {
            const byId = new Map(prev.map((e) => [e.id, e]));
            remoteEvents.forEach((re) => byId.set(re.id, re));
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        console.warn('shipment_tracking sync notice:', err);
      }
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to sync with Cloud Firestore.');
    } finally {
      setIsSyncingData(false);
    }
  }, [authReady, isAdminUser, mapProductDoc, user]);

  useEffect(() => {
    refreshMarketplaceData();
  }, [refreshMarketplaceData]);

  // Immutable Audit Log Recorder (Master Admin)
  const recordAuditLog = useCallback(
    async (
      action: string,
      entityType: AuditLogRecord['entityType'],
      entityId: string,
      summary: string
    ) => {
      if (!user || !isAdminUser) return;
      const logId = `log-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`;
      const entry: AuditLogRecord = {
        id: logId,
        actorUid: user.uid,
        actorEmail: user.email || ADMIN_EMAIL,
        action: action.slice(0, 80),
        entityType,
        entityId: entityId.slice(0, 128),
        summary: summary.slice(0, 400),
        timestampLabel: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        createdAtMs: Date.now(),
      };
      setAuditLogs((prev) => [entry, ...prev].slice(0, 100));
      try {
        await setDoc(doc(db, 'audit_logs', logId), {
          actorUid: user.uid,
          actorEmail: entry.actorEmail,
          action: entry.action,
          entityType,
          entityId: entry.entityId,
          summary: entry.summary,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Audit log Firestore write skipped:', err);
      }
    },
    [isAdminUser, user]
  );

  const pushUserNotification = useCallback(
    async (
      targetUid: string | undefined,
      title: string,
      message: string,
      targetRoute?: PageRoute
    ) => {
      const notifId = `notif-${Date.now()}-${Math.floor(10 + Math.random() * 89)}`;
      const item: AppNotification = {
        id: notifId,
        userId: targetUid,
        title: title.slice(0, 120),
        message: message.slice(0, 400),
        timeLabel: 'Just now',
        read: false,
        targetRoute,
      };
      setNotifications((prev) => [item, ...prev].slice(0, 40));
      if (isVerifiedSession && user && targetUid && (targetUid === user.uid || isAdminUser)) {
        try {
          await setDoc(doc(db, 'notifications', notifId), {
            userId: targetUid,
            title: item.title,
            message: item.message,
            timeLabel: 'Just now',
            read: false,
            targetRoute: targetRoute || 'home',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          console.warn('Notification Firestore sync skipped:', err);
        }
      }
    },
    [isAdminUser, isVerifiedSession, user]
  );

  const navigate = useCallback((next: PageRoute, productId?: string) => {
    if (productId) setSelectedProductId(productId);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setSelectedProductById = useCallback((id: string) => {
    setSelectedProductId(id);
  }, []);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) || products[0] || INITIAL_PRODUCTS[0];

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'));
  }, []);

  const updateCustomerDisplayName = useCallback(
    async (name: string) => {
      const clean = name.trim().slice(0, 80);
      if (!clean) return;
      setCustomerProfile((prev) => (prev ? { ...prev, displayName: clean } : prev));
      if (user && isVerifiedSession) {
        try {
          await updateDoc(doc(db, 'customers', user.uid), {
            name: clean,
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Best-effort Firestore customer profile sync
        }
      }
      showToast('Profile name updated');
    },
    [isVerifiedSession, showToast, user]
  );

  const connectGoogleDrive = useCallback(async (): Promise<string | null> => {
    setIsDriveSigningIn(true);
    setDriveAuthNotice(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setDriveAccessToken(result.accessToken);
      showToast(`Google Drive connected (${result.user.email || 'Google Account'})`);
      return result.accessToken;
    } catch (err) {
      console.error('Google Drive sign-in error:', err);
      setDriveAuthNotice(
        'Google Drive sign-in was cancelled or blocked. Please allow pop-ups and try again.'
      );
      return null;
    } finally {
      setIsDriveSigningIn(false);
    }
  }, [showToast]);

  const invalidateDriveToken = useCallback(() => {
    clearAccessToken();
    setDriveAccessToken(null);
  }, []);

  const saveDocumentToDrive = useCallback(
    async (fileName: string, content: Blob | string, mimeType: string): Promise<boolean> => {
      let token = driveAccessToken;
      if (!token) {
        token = await connectGoogleDrive();
      }
      if (!token) return false;
      try {
        await uploadFileToDrive({
          accessToken: token,
          fileName,
          content,
          mimeType,
        });
        showToast(`Saved "${fileName}" to Google Drive`);
        return true;
      } catch (err) {
        if (err instanceof DriveApiError && err.status === 401) {
          invalidateDriveToken();
          setDriveAuthNotice('Google Drive session expired. Please sign in again.');
          showToast('Google Drive session expired — please reconnect');
        } else {
          showToast(err instanceof Error ? err.message : 'Failed to upload to Google Drive');
        }
        return false;
      }
    },
    [connectGoogleDrive, driveAccessToken, invalidateDriveToken, showToast]
  );


  const completePhoneAuthSession = useCallback(
    async (signedInUser: User, fullName?: string) => {
      setUser(signedInUser);
      const cleanPhone = signedInUser.phoneNumber || '';
      const resolvedName =
        (fullName && fullName.trim().slice(0, 100)) ||
        signedInUser.displayName?.trim() ||
        'Verified Customer';
      const customerCode = `CUST-${signedInUser.uid.slice(0, 6).toUpperCase()}`;

      setCustomerProfile({
        uid: signedInUser.uid,
        displayName: resolvedName,
        phoneNumber: cleanPhone,
        role: 'customer',
      });

      if (cleanPhone) {
        setCustomers((prev) => {
          const exists = prev.some((c) => c.uid === signedInUser.uid || c.phone === cleanPhone);
          if (exists) return prev;
          return [
            {
              id: signedInUser.uid,
              uid: signedInUser.uid,
              customerCode,
              name: resolvedName,
              phone: cleanPhone,
              city: selectedAddress.city || 'India',
              accountMode: 'Retail',
              status: 'Active',
              totalOrders: 0,
              totalSpent: 0,
              joinedDate: 'Today',
            },
            ...prev,
          ];
        });
      }

      if (/^\+91[0-9]{10}$/.test(cleanPhone)) {
        try {
          const userRef = doc(db, 'users', signedInUser.uid);
          const existingSnap = await getDoc(userRef);
          if (existingSnap.exists()) {
            await updateDoc(userRef, {
              displayName: resolvedName,
              phoneNumber: cleanPhone,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(userRef, {
              uid: signedInUser.uid,
              displayName: resolvedName,
              phoneNumber: cleanPhone,
              role: 'customer',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }

          const custRef = doc(db, 'customers', signedInUser.uid);
          const existingCustSnap = await getDoc(custRef);
          if (!existingCustSnap.exists()) {
            await setDoc(custRef, {
              uid: signedInUser.uid,
              customerCode,
              name: resolvedName,
              phone: cleanPhone,
              city: selectedAddress.city || 'India',
              accountMode: 'Retail',
              status: 'Active',
              totalOrders: 0,
              totalSpent: 0,
              joinedDate: new Date().toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              }),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          console.warn('Customer profile Firestore sync skipped:', err);
        }
      }

      await pushUserNotification(
        signedInUser.uid,
        'Welcome to Naresh Bhai Shopping',
        `Signed in securely with ${cleanPhone}. Use code NARESH250 for ₹250 off your order.`,
        'deals'
      );

      setIsPhoneAuthModalOpen(false);
      showToast(`Signed in with ${cleanPhone || 'mobile number'}`);
    },
    [pushUserNotification, selectedAddress.city, showToast]
  );

  const handleAdminSignIn = useCallback(async () => {
    setIsAdminSigningIn(true);
    setAdminAuthError(null);
    try {
      if (user && !user.email) {
        await signOutUser();
        setCustomerProfile(null);
      }
      const result = await googleSignIn();
      setUser(result.user);
      setDriveAccessToken(result.accessToken);
      if (result.user.email === ADMIN_EMAIL && result.user.emailVerified) {
        showToast(`Master Admin verified: ${result.user.email}`);
        return;
      }
      try {
        const adminSnap = await getDoc(doc(db, 'admins', result.user.uid));
        if (adminSnap.exists() && result.user.emailVerified) {
          setAdminDocExists(true);
          showToast(`Admin verified: ${result.user.email}`);
          return;
        }
      } catch {
        // Not an admin record
      }
      setAdminAuthError(
        `Access denied for ${result.user.email || 'this account'}. Admin Control Center requires Master Admin credentials.`
      );
      await signOutUser();
      setDriveAccessToken(null);
    } catch (err) {
      console.error('Admin sign-in error:', err);
      setAdminAuthError('Admin sign-in was cancelled or blocked. Please allow pop-ups and try again.');
    } finally {
      setIsAdminSigningIn(false);
    }
  }, [showToast, user]);

  const handleSignIn = useCallback(async () => {
    setIsPhoneAuthModalOpen(true);
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOutUser();
    setDriveAccessToken(null);
    setCustomerProfile(null);
    setAdminDocExists(false);
    setAdminAuthError(null);
    setB2bPreviewActive(false);
    showToast('Signed out');
  }, [showToast]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const addToCart = useCallback(
    (
      product: Product,
      options?: { size?: string; color?: string; mode?: 'retail' | 'wholesale'; quantity?: number }
    ) => {
      if (product.approvalStatus !== 'Approved') {
        showToast('This item is awaiting admin approval and cannot be ordered yet.');
        return;
      }
      const requestedMode = options?.mode || 'retail';
      const mode: 'retail' | 'wholesale' =
        requestedMode === 'wholesale' && !isApprovedBusinessCustomer ? 'retail' : requestedMode;

      const size = options?.size || product.sizes[1] || product.sizes[0] || 'UK 7';
      const color = options?.color || product.colors[0] || 'Standard';
      const qty = options?.quantity || (mode === 'wholesale' ? product.moq : 1);
      const unitPrice = mode === 'wholesale' ? product.wholesalePrice : product.retailPrice;

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.productId === product.id &&
            item.size === size &&
            item.color === color &&
            item.mode === mode
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            category: product.category,
            imageUrl: product.imageUrl,
            imageKey: product.imageKey,
            size,
            color,
            mode,
            quantity: qty,
            unitPrice,
            moq: product.moq,
          },
        ];
      });
      showToast(
        `${product.name} (${mode === 'wholesale' ? `${qty} pairs wholesale` : size}) added to cart`
      );
    },
    [isApprovedBusinessCustomer, showToast]
  );

  const updateCartQty = useCallback((index: number, delta: number) => {
    setCart((prev) => {
      const target = prev[index];
      if (!target) return prev;
      const step = target.mode === 'wholesale' ? target.moq : 1;
      const nextQty = target.quantity + delta * step;
      if (nextQty <= 0) return prev.filter((_, i) => i !== index);
      const next = [...prev];
      next[index] = { ...target, quantity: nextQty };
      return next;
    });
  }, []);

  const removeCartItem = useCallback((index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const addDeliveryAddress = useCallback(
    async (input: Omit<DeliveryAddress, 'id'>) => {
      const id = `addr-${Date.now()}`;
      const newAddr: DeliveryAddress = { ...input, id, userId: user?.uid };
      setDeliveryAddresses((prev) => [newAddr, ...prev]);
      setSelectedAddressId(id);

      if (isVerifiedSession && user) {
        try {
          await setDoc(doc(db, 'addresses', id), {
            userId: user.uid,
            label: input.label.slice(0, 40),
            recipientName: input.recipientName.slice(0, 100),
            phone: input.phone.slice(0, 20),
            street: input.street.slice(0, 200),
            city: input.city.slice(0, 80),
            state: input.state.slice(0, 80),
            pinCode: input.pinCode.slice(0, 12),
            isDefault: Boolean(input.isDefault),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          console.warn('Address Firestore save notice:', err);
        }
      }
      showToast(`Delivery location set to ${input.city} - ${input.pinCode}`);
    },
    [isVerifiedSession, showToast, user]
  );

  const selectDeliveryAddress = useCallback(
    (addressId: string) => {
      setSelectedAddressId(addressId);
      const found = deliveryAddresses.find((a) => a.id === addressId);
      if (found) {
        showToast(`Delivering to ${found.city} - ${found.pinCode}`);
      }
    },
    [deliveryAddresses, showToast]
  );

  const deleteDeliveryAddress = useCallback(
    async (addressId: string) => {
      if (deliveryAddresses.length <= 1) {
        showToast('At least one delivery address must remain');
        return;
      }
      if (isVerifiedSession && user) {
        try {
          await deleteDoc(doc(db, 'addresses', addressId));
        } catch (err) {
          console.warn('Address delete notice:', err);
        }
      }
      setDeliveryAddresses((prev) => {
        const filtered = prev.filter((a) => a.id !== addressId);
        if (selectedAddressId === addressId && filtered[0]) {
          setSelectedAddressId(filtered[0].id);
        }
        return filtered;
      });
    },
    [deliveryAddresses.length, isVerifiedSession, selectedAddressId, showToast, user]
  );

  // Categories CRUD (Firestore `/categories`)
  const saveCategoryAdmin = useCallback(
    async (input: Omit<CategoryRecord, 'id'> & { id?: string }) => {
      if (!isAdminUser) {
        showToast('Only Master Admin can manage categories');
        return;
      }
      const slug =
        input.slug ||
        input.label
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 60);
      const id = input.id || slug || `cat-${Date.now()}`;
      const record: CategoryRecord = {
        id,
        slug: slug || id,
        label: input.label.trim().slice(0, 60),
        labelHi: (input.labelHi || input.label).trim().slice(0, 80),
        subtitle: input.subtitle.trim().slice(0, 120),
        icon: input.icon.trim().slice(0, 40) || 'category',
        imageUrl: input.imageUrl.trim().slice(0, 600) || STITCH_IMAGES.shoe_runner_blue,
        active: Boolean(input.active),
        displayOrder: Number(input.displayOrder ?? categories.length + 1),
      };

      try {
        await setDoc(doc(db, 'categories', id), {
          slug: record.slug,
          label: record.label,
          labelHi: record.labelHi,
          subtitle: record.subtitle,
          icon: record.icon,
          imageUrl: record.imageUrl,
          active: record.active,
          displayOrder: record.displayOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await recordAuditLog(
          'SAVE_CATEGORY',
          'category',
          id,
          `Saved category "${record.label}"`
        );
      } catch (err) {
        console.warn('Category save fallback:', err);
      }

      setCategories((prev) => {
        const exists = prev.some((c) => c.id === id);
        if (exists) return prev.map((c) => (c.id === id ? record : c));
        return [...prev, record].sort((a, b) => a.displayOrder - b.displayOrder);
      });
      showToast(`Category "${record.label}" saved`);
    },
    [categories.length, isAdminUser, recordAuditLog, showToast]
  );

  const deleteCategoryAdmin = useCallback(
    async (categoryId: string) => {
      if (!isAdminUser) {
        showToast('Only Master Admin can delete categories');
        return;
      }
      try {
        await deleteDoc(doc(db, 'categories', categoryId));
        await recordAuditLog(
          'DELETE_CATEGORY',
          'category',
          categoryId,
          `Deleted category ${categoryId}`
        );
      } catch (err) {
        console.warn('Category delete fallback:', err);
      }
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      showToast('Category removed');
    },
    [isAdminUser, recordAuditLog, showToast]
  );

  // Customers Admin Status Control (Active / Suspended)
  const toggleCustomerStatus = useCallback(
    async (customerUid: string, nextStatus: CustomerStatus) => {
      if (!isAdminUser) {
        showToast('Only Master Admin can change customer account status');
        return;
      }
      try {
        await updateDoc(doc(db, 'customers', customerUid), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
        await recordAuditLog(
          'CUSTOMER_STATUS_CHANGE',
          'customer',
          customerUid,
          `Customer ${customerUid} marked ${nextStatus}`
        );
      } catch (err) {
        console.warn('Customer status Firestore update notice:', err);
      }
      setCustomers((prev) =>
        prev.map((c) =>
          c.uid === customerUid || c.id === customerUid ? { ...c, status: nextStatus } : c
        )
      );
      showToast(`Customer account marked ${nextStatus}`);
    },
    [isAdminUser, recordAuditLog, showToast]
  );

  // Admin Settings
  const saveAdminSettings = useCallback(
    async (next: AdminSettings) => {
      if (!isAdminUser || !user) {
        showToast('Only Master Admin can modify platform settings');
        return;
      }
      const sanitized: AdminSettings = {
        defaultCommissionPct: Math.max(0, Math.min(50, Number(next.defaultCommissionPct) || 5)),
        gstRatePct: Math.max(0, Math.min(28, Number(next.gstRatePct) || 12)),
        codEnabled: Boolean(next.codEnabled),
        maxCodAmount: Math.max(0, Math.min(500000, Number(next.maxCodAmount) || 15000)),
        freeShippingThreshold: Math.max(0, Math.min(50000, Number(next.freeShippingThreshold) || 999)),
        storeNotice: (next.storeNotice || '').slice(0, 240),
        autoBackupNote: (next.autoBackupNote || '').slice(0, 200),
        updatedBy: user.email || ADMIN_EMAIL,
      };
      try {
        await setDoc(doc(db, 'admin_settings', 'global'), {
          ...sanitized,
          updatedAt: serverTimestamp(),
        });
        await recordAuditLog(
          'UPDATE_PLATFORM_SETTINGS',
          'settings',
          'global',
          `Commission=${sanitized.defaultCommissionPct}%, GST=${sanitized.gstRatePct}%, COD=${sanitized.codEnabled}`
        );
      } catch (err) {
        console.warn('Admin settings Firestore save notice:', err);
      }
      setAdminSettings(sanitized);
      showToast('Platform settings saved');
    },
    [isAdminUser, recordAuditLog, showToast, user]
  );

  // Banners & Offers (Admin Managed)
  const addBanner = useCallback(
    (banner: Omit<PromoBanner, 'id'>) => {
      setBanners((prev) => [{ ...banner, id: `bnr-${Date.now()}` }, ...prev]);
      showToast('Promotional banner added to homepage');
    },
    [showToast]
  );

  const updateBanner = useCallback(
    (id: string, updates: Partial<PromoBanner>) => {
      setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
      showToast('Banner updated');
    },
    [showToast]
  );

  const deleteBanner = useCallback(
    (id: string) => {
      setBanners((prev) => prev.filter((b) => b.id !== id));
      showToast('Banner removed');
    },
    [showToast]
  );

  const addOffer = useCallback(
    (offer: Omit<OfferCampaign, 'id'>) => {
      setOffers((prev) => [{ ...offer, id: `off-${Date.now()}` }, ...prev]);
      showToast(`Offer "${offer.title}" published`);
    },
    [showToast]
  );

  const toggleOfferActive = useCallback((id: string) => {
    setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, active: !o.active } : o)));
  }, []);

  const deleteOffer = useCallback(
    (id: string) => {
      setOffers((prev) => prev.filter((o) => o.id !== id));
      showToast('Offer deleted');
    },
    [showToast]
  );

  // Notifications
  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markNotificationRead = useCallback(
    async (id: string) => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      if (isVerifiedSession && user) {
        try {
          await updateDoc(doc(db, 'notifications', id), {
            read: true,
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Local notification fallback
        }
      }
    },
    [isVerifiedSession, user]
  );

  // Place Order -> Writes Orders + Payments + Commissions to Firestore
  const placeOrder = useCallback(
    async (input: {
      buyerName: string;
      buyerPhone: string;
      shippingAddress: string;
      pinCode: string;
      paymentMethod: string;
      couponCode?: string;
    }): Promise<OrderRecord> => {
      const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      const totalPairs = cart.reduce((sum, item) => sum + item.quantity, 0);
      const hasWholesale = cart.some((item) => item.mode === 'wholesale');
      const normalizedCoupon = (input.couponCode || '').trim().toUpperCase();
      let discount = 0;
      if (normalizedCoupon === 'FESTIVAL20') discount = Math.round(subtotal * 0.2);
      else if (normalizedCoupon === 'NARESH250') discount = Math.min(250, subtotal);
      else if (totalPairs >= 2 && !hasWholesale) discount = Math.round(subtotal * 0.1);

      const shippingFee = subtotal >= adminSettings.freeShippingThreshold ? 0 : 79;
      const finalAmount = Math.max(1, subtotal - discount + shippingFee);
      const orderNum = `ORD-${Math.floor(78000 + Math.random() * 19000)}`;
      const docId = `ord-${Date.now()}`;
      const txnDocId = `pay-${Date.now()}`;
      const commDocId = `comm-${Date.now()}`;
      const tracking = `DLV-${Math.floor(885000000 + Math.random() * 99999999)}`;
      const dateLabel = new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      const itemSummary =
        cart.map((c) => `${c.name} (${c.size} × ${c.quantity})`).join(', ').slice(0, 290) ||
        'Footwear Order';
      const paymentStatus: OrderRecord['paymentStatus'] = input.paymentMethod.includes('COD')
        ? 'Pending COD'
        : 'Paid';

      const sellerIds = Array.from(
        new Set(
          cart
            .map((c) => products.find((p) => p.id === c.productId)?.sellerUid || 'naresh-bhai-official')
            .filter((uid) => Boolean(uid))
        )
      ).slice(0, 20);
      const primarySellerUid = sellerIds[0] || 'naresh-bhai-official';
      const sellerObj = sellers.find((s) => s.uid === primarySellerUid);
      const commPct = sellerObj?.commissionPct ?? adminSettings.defaultCommissionPct;
      const commAmount = Math.round(finalAmount * (commPct / 100));
      const sellerNetAmount = Math.max(0, finalAmount - commAmount);

      const newOrder: OrderRecord = {
        id: docId,
        orderNumber: orderNum,
        userId: user?.uid || 'demo-user',
        sellerUid: primarySellerUid,
        sellerIds,
        buyerName: input.buyerName.trim(),
        buyerPhone: input.buyerPhone.trim(),
        shippingAddress: input.shippingAddress.trim(),
        pinCode: input.pinCode.trim(),
        orderMode: hasWholesale ? 'wholesale' : 'retail',
        itemSummary,
        totalPairs: Math.max(1, totalPairs),
        totalAmount: finalAmount,
        paymentMethod: input.paymentMethod,
        paymentStatus,
        orderStatus: 'Order Placed',
        courierName: 'Delhivery Express',
        trackingNumber: tracking,
        dateLabel,
        createdAtMs: Date.now(),
        imageUrl: cart[0]?.imageUrl || STITCH_IMAGES.shoe_runner_blue,
      };

      const newPayment: PaymentTransaction = {
        id: txnDocId,
        txnId: `TXN-${Math.floor(900000 + Math.random() * 99999)}`,
        orderId: docId,
        orderNumber: orderNum,
        userId: newOrder.userId,
        sellerUid: primarySellerUid,
        date: dateLabel,
        method: input.paymentMethod,
        amount: finalAmount,
        status: paymentStatus,
        createdAtMs: Date.now(),
      };

      const newCommission: CommissionRecord = {
        id: commDocId,
        orderId: docId,
        orderNumber: orderNum,
        sellerUid: primarySellerUid,
        shopName: sellerObj?.shopName || 'Naresh Bhai Official',
        grossAmount: finalAmount,
        commissionPct: commPct,
        commissionAmount: commAmount,
        sellerNetAmount,
        status: 'Pending',
        dateLabel,
        createdAtMs: Date.now(),
      };

      if (isVerifiedSession && user) {
        try {
          await setDoc(doc(db, 'orders', docId), {
            orderNumber: newOrder.orderNumber,
            userId: user.uid,
            sellerUid: primarySellerUid,
            sellerIds,
            buyerName: newOrder.buyerName,
            buyerPhone: newOrder.buyerPhone,
            shippingAddress: newOrder.shippingAddress,
            pinCode: newOrder.pinCode,
            orderMode: newOrder.orderMode,
            itemSummary: newOrder.itemSummary,
            totalPairs: newOrder.totalPairs,
            totalAmount: newOrder.totalAmount,
            paymentMethod: newOrder.paymentMethod,
            paymentStatus: newOrder.paymentStatus,
            orderStatus: newOrder.orderStatus,
            courierName: newOrder.courierName,
            trackingNumber: newOrder.trackingNumber,
            dateLabel,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          await setDoc(doc(db, 'payments', txnDocId), {
            txnId: newPayment.txnId,
            orderId: docId,
            orderNumber: orderNum,
            userId: user.uid,
            sellerUid: primarySellerUid,
            dateLabel,
            method: newPayment.method,
            amount: newPayment.amount,
            status: newPayment.status,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          await setDoc(doc(db, 'commissions', commDocId), {
            orderId: docId,
            orderNumber: orderNum,
            sellerUid: primarySellerUid,
            shopName: newCommission.shopName,
            grossAmount: newCommission.grossAmount,
            commissionPct: newCommission.commissionPct,
            commissionAmount: newCommission.commissionAmount,
            sellerNetAmount: newCommission.sellerNetAmount,
            status: 'Pending',
            dateLabel,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          console.warn('Firestore order/payment/commission write notice:', err);
        }
      }

      setOrders((prev) => [newOrder, ...prev]);
      setPayments((prev) => [newPayment, ...prev]);
      setCommissions((prev) => [newCommission, ...prev]);
      await pushUserNotification(
        user?.uid,
        `Order #${orderNum} Confirmed`,
        `${totalPairs} pair(s) scheduled for dispatch to PIN ${input.pinCode}.`,
        'orders'
      );
      clearCart();
      showToast(`Order #${orderNum} confirmed!`);
      return newOrder;
    },
    [
      adminSettings.defaultCommissionPct,
      adminSettings.freeShippingThreshold,
      cart,
      clearCart,
      isVerifiedSession,
      products,
      pushUserNotification,
      sellers,
      showToast,
      user,
    ]
  );

  const requestOrderAction = useCallback(
    async (orderId: string, nextStatus: OrderStatus) => {
      if (isVerifiedSession && user) {
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            orderStatus: nextStatus,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          console.warn('Firestore order update fallback:', err);
        }
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, orderStatus: nextStatus } : o))
      );
      showToast(`Order updated: ${nextStatus}`);
    },
    [isVerifiedSession, showToast, user]
  );

  const updateOrderStatusAdmin = useCallback(
    async (orderId: string, nextStatus: OrderStatus) => {
      const nextPaymentStatus: OrderRecord['paymentStatus'] | undefined =
        nextStatus === 'Delivered'
          ? 'Paid'
          : nextStatus === 'Cancelled' || nextStatus === 'Refunded'
          ? 'Refunded'
          : undefined;
      if (isAdminUser) {
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            orderStatus: nextStatus,
            ...(nextPaymentStatus ? { paymentStatus: nextPaymentStatus } : {}),
            updatedAt: serverTimestamp(),
          });
          await recordAuditLog(
            'ORDER_STATUS_UPDATE',
            'order',
            orderId,
            `Order ${orderId} updated to ${nextStatus}`
          );
        } catch (err) {
          console.warn('Admin order update fallback:', err);
        }
      }
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                orderStatus: nextStatus,
                paymentStatus: nextPaymentStatus || o.paymentStatus,
              }
            : o
        )
      );
      showToast(`Order status changed to ${nextStatus}`);
    },
    [isAdminUser, recordAuditLog, showToast]
  );

  const refundOrderAndPayment = useCallback(
    async (orderId: string, reason?: string) => {
      if (!isAdminUser) {
        showToast('Only Master Admin can authorize refunds');
        return;
      }
      const targetOrder = orders.find((o) => o.id === orderId);
      const relatedPayment = payments.find(
        (p) => p.orderId === orderId || (targetOrder && p.orderNumber === targetOrder.orderNumber)
      );
      const relatedComm = commissions.find(
        (c) => c.orderId === orderId || (targetOrder && c.orderNumber === targetOrder.orderNumber)
      );

      try {
        await updateDoc(doc(db, 'orders', orderId), {
          orderStatus: 'Refunded',
          paymentStatus: 'Refunded',
          updatedAt: serverTimestamp(),
        });
        if (relatedPayment) {
          await updateDoc(doc(db, 'payments', relatedPayment.id), {
            status: 'Refunded',
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
        if (relatedComm) {
          await updateDoc(doc(db, 'commissions', relatedComm.id), {
            status: 'Reversed',
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
        await recordAuditLog(
          'REFUND_PROCESSED',
          'payment',
          orderId,
          `Refunded order ${targetOrder?.orderNumber || orderId}${reason ? ` — ${reason}` : ''}`
        );
      } catch (err) {
        console.warn('Refund Firestore fallback:', err);
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, orderStatus: 'Refunded', paymentStatus: 'Refunded' } : o
        )
      );
      if (relatedPayment) {
        setPayments((prev) =>
          prev.map((p) => (p.id === relatedPayment.id ? { ...p, status: 'Refunded' } : p))
        );
      }
      if (relatedComm) {
        setCommissions((prev) =>
          prev.map((c) => (c.id === relatedComm.id ? { ...c, status: 'Reversed' } : c))
        );
      }
      showToast(`Refund processed for #${targetOrder?.orderNumber || orderId}`);
    },
    [commissions, isAdminUser, orders, payments, recordAuditLog, showToast]
  );

  // Admin Direct Product Publish
  const publishProduct = useCallback(
    async (input: {
      name: string;
      category: string;
      categoryGroup?: string;
      retailPrice: number;
      originalPrice?: number;
      wholesalePrice: number;
      moq: number;
      stockQty?: number;
      description?: string;
      section?: Product['section'];
      imageKey?: string;
      imageUrl?: string;
    }): Promise<Product> => {
      const cleanName = input.name.trim().slice(0, 120);
      const id = `prod-${Date.now()}`;
      const sku = `NB-${input.category.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'FTW'}-${Math.floor(100 + Math.random() * 899)}`;
      const imageKeyMap: Record<string, string> = {
        "Men's Shoes": 'shoe_high_top',
        "Men's Sandals": 'shoe_sandal_sport',
        "Women's Sandals": 'shoe_sandal_sport',
        "Women's Heels": 'shoe_loafer_tan',
        Flats: 'shoe_loafer_tan',
        'Kids Footwear': 'shoe_sneaker_white',
        Slippers: 'shoe_sandal_sport',
        'Sports Shoes': 'shoe_runner_blue',
        'Casual Shoes': 'shoe_knit_black',
        'Formal Shoes': 'shoe_oxford_espresso',
      };
      const imgKey = input.imageKey || imageKeyMap[input.category] || 'shoe_runner_blue';
      const customHttps =
        input.imageUrl &&
        /^https?:\/\//i.test(input.imageUrl.trim()) &&
        input.imageUrl.trim().length <= 600
          ? input.imageUrl.trim()
          : '';
      const resolvedImageUrl = customHttps || STITCH_IMAGES[imgKey] || STITCH_IMAGES.shoe_runner_blue;
      const mrp = input.originalPrice || Math.round(Number(input.retailPrice) * 1.25);
      const discountPct =
        mrp > input.retailPrice ? Math.round(((mrp - input.retailPrice) / mrp) * 100) : undefined;
      const historyEntry = `${new Date().toLocaleDateString('en-IN')}: Direct published by Master Admin (Approved)`;

      const newProduct: Product = {
        id,
        sku,
        name: cleanName,
        category: input.category,
        categoryGroup: input.categoryGroup || input.category,
        brand: 'Naresh Bhai Signature',
        manufacturer: 'Naresh Bhai Official',
        retailPrice: Number(input.retailPrice),
        originalPrice: mrp,
        wholesalePrice: Number(input.wholesalePrice),
        moq: Number(input.moq),
        stockQty: Number(input.stockQty || 180),
        rating: 4.8,
        reviewCount: 12,
        description: (
          input.description?.trim() ||
          `${cleanName} crafted for comfort, durability, and dual retail + B2B wholesale distribution across India.`
        ).slice(0, 1000),
        imageKey: imgKey,
        imageUrl: resolvedImageUrl,
        badge: 'New Listing',
        discountPct,
        section: input.section || 'newarrival',
        colors: ['Standard Edition', 'Matte Black'],
        sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
        upperMaterial: 'Engineered Composite',
        sellerUid: user?.uid || 'naresh-bhai-official',
        sellerId: 'ADMIN-001',
        sellerName: 'Naresh Bhai Official',
        approvalStatus: 'Approved',
        approvalHistory: [historyEntry],
      };

      if (isAdminUser && user) {
        try {
          await setDoc(doc(db, 'products', id), {
            sku: newProduct.sku,
            name: newProduct.name,
            category: newProduct.category,
            categoryGroup: newProduct.categoryGroup,
            brand: newProduct.brand,
            manufacturer: newProduct.manufacturer,
            retailPrice: newProduct.retailPrice,
            originalPrice: newProduct.originalPrice,
            wholesalePrice: newProduct.wholesalePrice,
            moq: newProduct.moq,
            stockQty: newProduct.stockQty,
            rating: newProduct.rating,
            reviewCount: newProduct.reviewCount,
            description: newProduct.description,
            imageKey: newProduct.imageKey,
            imageUrl: resolvedImageUrl.slice(0, 600),
            section: newProduct.section,
            sellerUid: user.uid,
            sellerId: 'ADMIN-001',
            sellerName: 'Naresh Bhai Official',
            approvalStatus: 'Approved',
            approvalHistory: [historyEntry],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await recordAuditLog(
            'ADMIN_PUBLISH_PRODUCT',
            'product',
            id,
            `Published "${cleanName}" (${sku})`
          );
        } catch (err) {
          console.warn('Firestore direct publish fallback:', err);
        }
      }

      setProducts((prev) => [newProduct, ...prev]);
      showToast(`${cleanName} published live to catalog!`);
      return newProduct;
    },
    [isAdminUser, recordAuditLog, showToast, user]
  );

  const updateProductAdmin = useCallback(
    async (productId: string, updates: Partial<Product>) => {
      if (isAdminUser) {
        try {
          const firestoreUpdates: Record<string, unknown> = { updatedAt: serverTimestamp() };
          if (updates.name !== undefined) firestoreUpdates.name = updates.name.slice(0, 120);
          if (updates.category !== undefined) {
            firestoreUpdates.category = updates.category;
            firestoreUpdates.categoryGroup = updates.categoryGroup || updates.category;
          }
          if (updates.description !== undefined)
            firestoreUpdates.description = updates.description.slice(0, 1000);
          if (updates.retailPrice !== undefined)
            firestoreUpdates.retailPrice = Number(updates.retailPrice);
          if (updates.originalPrice !== undefined)
            firestoreUpdates.originalPrice = Number(updates.originalPrice);
          if (updates.wholesalePrice !== undefined)
            firestoreUpdates.wholesalePrice = Number(updates.wholesalePrice);
          if (updates.moq !== undefined) firestoreUpdates.moq = Number(updates.moq);
          if (updates.stockQty !== undefined) firestoreUpdates.stockQty = Number(updates.stockQty);
          if (updates.section !== undefined) firestoreUpdates.section = updates.section;

          await updateDoc(doc(db, 'products', productId), firestoreUpdates);
          await recordAuditLog(
            'ADMIN_UPDATE_PRODUCT',
            'product',
            productId,
            `Updated pricing/stock for product ${productId}`
          );
        } catch (err) {
          console.warn('Firestore admin product update fallback:', err);
        }
      }
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const nextRetail = updates.retailPrice ?? p.retailPrice;
          const nextMrp = updates.originalPrice ?? p.originalPrice;
          const nextDiscount =
            nextMrp && nextMrp > nextRetail
              ? Math.round(((nextMrp - nextRetail) / nextMrp) * 100)
              : p.discountPct;
          return { ...p, ...updates, discountPct: nextDiscount };
        })
      );
      showToast('Product pricing & inventory updated');
    },
    [isAdminUser, recordAuditLog, showToast]
  );

  const deleteProductAdmin = useCallback(
    async (productId: string) => {
      if (!isAdminUser) {
        showToast('Only Master Admin can remove products');
        return;
      }
      try {
        await deleteDoc(doc(db, 'products', productId));
        await recordAuditLog('DELETE_PRODUCT', 'product', productId, `Removed product ${productId}`);
      } catch (err) {
        console.warn('Firestore admin delete fallback:', err);
      }
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      showToast('Product removed from catalog');
    },
    [isAdminUser, recordAuditLog, showToast]
  );

  // Read isolated Seller Private Bank Details (strictly owner or Admin)
  const getSellerPrivateBankDetails = useCallback(
    async (sellerUid: string): Promise<SellerBankDetails | null> => {
      if (!user || (!isAdminUser && user.uid !== sellerUid)) return null;
      try {
        const snap = await getDoc(doc(db, 'sellers', sellerUid, 'private', 'bankDetails'));
        if (!snap.exists()) return null;
        const d = snap.data();
        return {
          sellerUid: String(d.sellerUid || sellerUid),
          accountHolder: String(d.accountHolder || ''),
          bankAccount: String(d.bankAccount || ''),
          ifsc: String(d.ifsc || ''),
        };
      } catch (err) {
        console.warn('Private bank details fetch notice:', err);
        return null;
      }
    },
    [isAdminUser, user]
  );

  // --- MULTI-VENDOR SELLER ACTIONS ---
  const registerSellerAccount = useCallback(
    async (input: {
      ownerName: string;
      mobile: string;
      shopName: string;
      accountType: BusinessAccountType;
      address: string;
      gstin: string;
      pan: string;
      bankAccount: string;
      ifsc: string;
      kycDocUrl?: string;
    }): Promise<SellerProfile | null> => {
      if (!user || !isVerifiedSession) {
        showToast('Verify your +91 mobile number with 6-digit OTP first');
        return null;
      }
      const existing = sellers.find((s) => s.uid === user.uid);
      const sellerCode = existing?.sellerId || `SLR-${user.uid.slice(0, 6).toUpperCase()}`;
      const masked = maskBankAccount(input.bankAccount.trim());
      const profile: SellerProfile = {
        uid: user.uid,
        sellerId: sellerCode,
        ownerName: input.ownerName.trim().slice(0, 100),
        mobile: (user.phoneNumber || input.mobile).trim().slice(0, 20),
        shopName: input.shopName.trim().slice(0, 140),
        accountType: input.accountType,
        address: input.address.trim().slice(0, 300),
        gstin: input.gstin.trim().toUpperCase().slice(0, 20),
        pan: input.pan.trim().toUpperCase().slice(0, 20),
        bankAccount: masked,
        ifsc: input.ifsc.trim().toUpperCase().slice(0, 20),
        kycDocUrl: input.kycDocUrl?.slice(0, 600),
        commissionPct: existing?.commissionPct ?? adminSettings.defaultCommissionPct,
        status: 'Pending Approval',
        joinedDate: existing?.joinedDate || 'Today',
      };

      try {
        if (existing && (existing.status === 'Pending Approval' || existing.status === 'Rejected')) {
          await updateDoc(doc(db, 'sellers', user.uid), {
            ownerName: profile.ownerName,
            shopName: profile.shopName,
            address: profile.address,
            gstin: profile.gstin,
            pan: profile.pan,
            maskedBank: masked,
            ifsc: profile.ifsc,
            ...(profile.kycDocUrl ? { kycDocUrl: profile.kycDocUrl } : {}),
            status: 'Pending Approval',
            updatedAt: serverTimestamp(),
          });
        } else if (!existing) {
          await setDoc(doc(db, 'sellers', user.uid), {
            uid: profile.uid,
            sellerId: sellerCode,
            ownerName: profile.ownerName,
            mobile: profile.mobile,
            shopName: profile.shopName,
            accountType: profile.accountType,
            address: profile.address,
            gstin: profile.gstin,
            pan: profile.pan,
            maskedBank: masked,
            ifsc: profile.ifsc,
            ...(profile.kycDocUrl ? { kycDocUrl: profile.kycDocUrl } : {}),
            commissionPct: 5,
            status: 'Pending Approval',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        // Write sensitive bank credentials strictly to private subcollection
        await setDoc(doc(db, 'sellers', user.uid, 'private', 'bankDetails'), {
          sellerUid: user.uid,
          accountHolder: profile.ownerName,
          bankAccount: input.bankAccount.trim().slice(0, 40),
          ifsc: profile.ifsc,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Seller registration Firestore sync notice:', err);
      }

      setSellers((prev) => {
        const rest = prev.filter((s) => s.uid !== profile.uid);
        return [profile, ...rest];
      });
      showToast('Seller KYC submitted! Awaiting Master Admin approval.');
      return profile;
    },
    [adminSettings.defaultCommissionPct, isVerifiedSession, sellers, showToast, user]
  );

  const submitSellerProduct = useCallback(
    async (input: {
      name: string;
      category: string;
      description: string;
      retailPrice: number;
      originalPrice?: number;
      wholesalePrice: number;
      moq: number;
      stockQty: number;
      imageKey: string;
      imageUrl?: string;
    }): Promise<Product | null> => {
      if (!user || !isVerifiedSession) {
        showToast('Please sign in with +91 OTP first');
        return null;
      }
      const seller = sellers.find((s) => s.uid === user.uid);
      if (!seller || seller.status !== 'Approved') {
        showToast('Only Admin-approved sellers can submit products.');
        return null;
      }

      const id = `sprod-${Date.now()}`;
      const cleanName = input.name.trim().slice(0, 120);
      const sku = `MV-${input.category.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'FTW'}-${Math.floor(100 + Math.random() * 899)}`;
      const validCustomUrl =
        input.imageUrl &&
        /^https?:\/\//i.test(input.imageUrl.trim()) &&
        input.imageUrl.trim().length <= 600
          ? input.imageUrl.trim()
          : '';
      const resolvedUrl =
        validCustomUrl || STITCH_IMAGES[input.imageKey] || STITCH_IMAGES.shoe_runner_blue;
      const mrp = Math.max(
        Number(input.retailPrice),
        Number(input.originalPrice || Math.round(Number(input.retailPrice) * 1.25))
      );
      const discountPct =
        mrp > input.retailPrice ? Math.round(((mrp - input.retailPrice) / mrp) * 100) : undefined;
      const historyEntry = `${new Date().toLocaleDateString('en-IN')}: Submitted by ${seller.shopName} (Pending)`;

      // Mandatory: All seller products ALWAYS start as 'Pending'
      const newProduct: Product = {
        id,
        sku,
        name: cleanName,
        category: input.category,
        categoryGroup: input.category,
        brand: seller.shopName.slice(0, 80),
        manufacturer: seller.shopName.slice(0, 120),
        retailPrice: Math.max(1, Number(input.retailPrice)),
        originalPrice: mrp,
        wholesalePrice: Math.max(1, Number(input.wholesalePrice)),
        moq: Math.max(1, Number(input.moq)),
        stockQty: Math.max(0, Number(input.stockQty)),
        rating: 4.8,
        reviewCount: 0,
        description: input.description.trim().slice(0, 1000),
        imageKey: input.imageKey || 'shoe_runner_blue',
        imageUrl: resolvedUrl,
        badge: 'Pending',
        discountPct,
        section: 'newarrival',
        colors: ['Standard Edition', 'Matte Black'],
        sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
        upperMaterial: 'Engineered Footwear Upper',
        sellerUid: user.uid,
        sellerId: seller.sellerId,
        sellerName: seller.shopName,
        approvalStatus: 'Pending',
        approvalHistory: [historyEntry],
      };

      try {
        await setDoc(doc(db, 'products', id), {
          sku: newProduct.sku,
          name: newProduct.name,
          category: newProduct.category,
          categoryGroup: newProduct.categoryGroup,
          brand: newProduct.brand,
          manufacturer: newProduct.manufacturer,
          retailPrice: newProduct.retailPrice,
          originalPrice: newProduct.originalPrice,
          wholesalePrice: newProduct.wholesalePrice,
          moq: newProduct.moq,
          stockQty: newProduct.stockQty,
          rating: newProduct.rating,
          reviewCount: newProduct.reviewCount,
          description: newProduct.description,
          imageKey: newProduct.imageKey,
          imageUrl: resolvedUrl.slice(0, 600),
          section: newProduct.section,
          sellerUid: user.uid,
          sellerId: seller.sellerId,
          sellerName: seller.shopName,
          approvalStatus: 'Pending',
          approvalHistory: [historyEntry],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Seller product submission Firestore notice:', err);
      }

      setProducts((prev) => [newProduct, ...prev]);
      showToast(`"${cleanName}" submitted for Admin approval!`);
      return newProduct;
    },
    [isVerifiedSession, sellers, showToast, user]
  );

  const editSellerProduct = useCallback(
    async (
      productId: string,
      updates: {
        name: string;
        category: string;
        description: string;
        retailPrice: number;
        originalPrice?: number;
        wholesalePrice: number;
        moq: number;
        stockQty: number;
        imageKey: string;
        imageUrl?: string;
      }
    ): Promise<boolean> => {
      if (!user || !isVerifiedSession) {
        showToast('Please sign in first');
        return false;
      }
      const seller = sellers.find((s) => s.uid === user.uid);
      if (!seller || seller.status !== 'Approved') {
        showToast('Seller account must be Approved to edit products');
        return false;
      }
      const target = products.find((p) => p.id === productId);
      if (!target || target.sellerUid !== user.uid) {
        showToast('You can only edit your own products');
        return false;
      }

      const validCustomUrl =
        updates.imageUrl &&
        /^https?:\/\//i.test(updates.imageUrl.trim()) &&
        updates.imageUrl.trim().length <= 600
          ? updates.imageUrl.trim()
          : '';
      const resolvedUrl = validCustomUrl || STITCH_IMAGES[updates.imageKey] || target.imageUrl;
      const mrp = Math.max(
        Number(updates.retailPrice),
        Number(updates.originalPrice || Math.round(Number(updates.retailPrice) * 1.25))
      );
      const nextHistory = [
        ...(target.approvalHistory || []),
        `${new Date().toLocaleDateString('en-IN')}: Edited & re-submitted by seller (Pending)`,
      ].slice(-20);

      try {
        await updateDoc(doc(db, 'products', productId), {
          name: updates.name.trim().slice(0, 120),
          category: updates.category,
          categoryGroup: updates.category,
          description: updates.description.trim().slice(0, 1000),
          retailPrice: Math.max(1, Number(updates.retailPrice)),
          originalPrice: mrp,
          wholesalePrice: Math.max(1, Number(updates.wholesalePrice)),
          moq: Math.max(1, Number(updates.moq)),
          stockQty: Math.max(0, Number(updates.stockQty)),
          imageKey: updates.imageKey,
          imageUrl: resolvedUrl.slice(0, 600),
          approvalStatus: 'Pending',
          approvalHistory: nextHistory,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Seller edit Firestore notice:', err);
      }

      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                name: updates.name.trim().slice(0, 120),
                category: updates.category,
                categoryGroup: updates.category,
                description: updates.description.trim().slice(0, 1000),
                retailPrice: Math.max(1, Number(updates.retailPrice)),
                originalPrice: mrp,
                wholesalePrice: Math.max(1, Number(updates.wholesalePrice)),
                moq: Math.max(1, Number(updates.moq)),
                stockQty: Math.max(0, Number(updates.stockQty)),
                imageKey: updates.imageKey,
                imageUrl: resolvedUrl,
                approvalStatus: 'Pending',
                rejectionReason: undefined,
                approvalHistory: nextHistory,
              }
            : p
        )
      );
      showToast('Product updated & re-submitted for Admin approval');
      return true;
    },
    [isVerifiedSession, products, sellers, showToast, user]
  );

  const updateSellerProductStock = useCallback(
    async (productId: string, stockQty: number) => {
      if (!user) return;
      const target = products.find((p) => p.id === productId);
      if (!target || target.sellerUid !== user.uid) {
        showToast('You can only update stock for your own products');
        return;
      }
      const cleanStock = Math.max(0, Math.min(1000000, Math.round(stockQty)));
      if (target.approvalStatus === 'Approved') {
        try {
          await updateDoc(doc(db, 'products', productId), {
            stockQty: cleanStock,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          console.warn('Stock update fallback:', err);
        }
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, stockQty: cleanStock } : p))
      );
      showToast(`Stock updated to ${cleanStock} pairs`);
    },
    [products, showToast, user]
  );

  const updateSellerOrderStatus = useCallback(
    async (
      orderId: string,
      orderStatus: 'Dispatched' | 'In Transit' | 'Delivered',
      courierName?: string,
      trackingNumber?: string
    ) => {
      if (!user) return;
      const seller = sellers.find((s) => s.uid === user.uid);
      if (!seller || seller.status !== 'Approved') {
        showToast('Approved seller account required');
        return;
      }
      const existingOrd = orders.find((o) => o.id === orderId);
      const nextCourier = (courierName?.trim() || existingOrd?.courierName || 'Delhivery Express').slice(0, 60);
      const nextTracking = (trackingNumber?.trim() || existingOrd?.trackingNumber || 'DLV-TRACK').slice(0, 60);

      try {
        await updateDoc(doc(db, 'orders', orderId), {
          orderStatus,
          courierName: nextCourier,
          trackingNumber: nextTracking,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Seller order status update fallback:', err);
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                orderStatus,
                courierName: nextCourier,
                trackingNumber: nextTracking,
                paymentStatus: orderStatus === 'Delivered' ? 'Paid' : o.paymentStatus,
              }
            : o
        )
      );
      showToast(`Order marked as ${orderStatus}`);
    },
    [orders, sellers, showToast, user]
  );

  // --- ADMIN MODERATION & PAYOUT ACTIONS ---
  const moderateSellerAccount = useCallback(
    async (sellerUid: string, status: SellerAccountStatus, rejectionReason?: string) => {
      if (!isAdminUser) {
        showToast('Only Master Admin can approve, reject, or suspend sellers');
        return;
      }
      const cleanReason = (rejectionReason || '').trim().slice(0, 300);
      const target = sellers.find((s) => s.uid === sellerUid);
      try {
        const payload: Record<string, unknown> = {
          status,
          updatedAt: serverTimestamp(),
        };
        if (cleanReason) payload.rejectionReason = cleanReason;
        await updateDoc(doc(db, 'sellers', sellerUid), payload);
        await recordAuditLog(
          `SELLER_${status.toUpperCase().replace(/\s+/g, '_')}`,
          'seller',
          sellerUid,
          `Seller ${target?.shopName || sellerUid} set to ${status}${cleanReason ? ` (${cleanReason})` : ''}`
        );
      } catch (err) {
        console.warn('Firestore seller moderation fallback:', err);
      }

      setSellers((prev) =>
        prev.map((s) =>
          s.uid === sellerUid
            ? {
                ...s,
                status,
                rejectionReason:
                  cleanReason || (status === 'Approved' ? undefined : s.rejectionReason),
              }
            : s
        )
      );
      showToast(`Seller account status changed to ${status}`);
    },
    [isAdminUser, recordAuditLog, sellers, showToast]
  );

  const updateSellerCommission = useCallback(
    async (sellerUid: string, commissionPct: number) => {
      if (!isAdminUser) {
        showToast('Only Master Admin can edit seller commissions');
        return;
      }
      const clamped = Math.max(0, Math.min(50, Number(commissionPct) || 0));
      try {
        await updateDoc(doc(db, 'sellers', sellerUid), {
          commissionPct: clamped,
          updatedAt: serverTimestamp(),
        });
        await recordAuditLog(
          'UPDATE_SELLER_COMMISSION',
          'seller',
          sellerUid,
          `Seller ${sellerUid} commission updated to ${clamped}%`
        );
      } catch (err) {
        console.warn('Commission update fallback:', err);
      }
      setSellers((prev) =>
        prev.map((s) => (s.uid === sellerUid ? { ...s, commissionPct: clamped } : s))
      );
      showToast(`Commission updated to ${clamped}%`);
    },
    [isAdminUser, recordAuditLog, showToast]
  );

  const moderateProduct = useCallback(
    async (productId: string, approvalStatus: ProductApprovalStatus, rejectionReason?: string) => {
      if (!isAdminUser) {
        showToast('Only Master Admin can moderate products');
        return;
      }
      const cleanReason = (rejectionReason || '').trim().slice(0, 300);
      const target = products.find((p) => p.id === productId);
      const historyNote = `${new Date().toLocaleDateString('en-IN')}: ${approvalStatus} by Admin${
        cleanReason ? ` — ${cleanReason.slice(0, 90)}` : ''
      }`;
      const nextHistory = [...(target?.approvalHistory || []), historyNote].slice(-20);

      try {
        const payload: Record<string, unknown> = {
          approvalStatus,
          approvalHistory: nextHistory,
          updatedAt: serverTimestamp(),
        };
        if (cleanReason) {
          payload.rejectionReason = cleanReason;
        } else if (approvalStatus === 'Approved') {
          payload.rejectionReason = '';
        }
        await updateDoc(doc(db, 'products', productId), payload);
        await recordAuditLog(
          `PRODUCT_${approvalStatus.toUpperCase()}`,
          'product',
          productId,
          `Product "${target?.name || productId}" marked ${approvalStatus}`
        );
      } catch (err) {
        console.warn('Firestore product moderation fallback:', err);
      }

      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                approvalStatus,
                badge:
                  approvalStatus === 'Approved'
                    ? 'Verified'
                    : approvalStatus,
                rejectionReason:
                  approvalStatus === 'Approved' ? undefined : cleanReason || p.rejectionReason,
                approvalHistory: nextHistory,
              }
            : p
        )
      );
      showToast(`Product marked: ${approvalStatus}`);
    },
    [isAdminUser, products, recordAuditLog, showToast]
  );

  const settleSellerPayout = useCallback(
    async (sellerUid: string, grossSales: number) => {
      if (!isAdminUser) {
        showToast('Only Master Admin can settle seller payouts');
        return;
      }
      const seller = sellers.find((s) => s.uid === sellerUid);
      if (!seller) return;
      const cleanGross = Math.max(100, Math.round(grossSales));
      const pct = seller.commissionPct ?? 5;
      const commission = Math.round(cleanGross * (pct / 100));
      const netPayout = Math.max(0, cleanGross - commission);
      const id = `pay-${Date.now()}`;
      const payoutId = `PAY-2026-${Math.floor(100 + Math.random() * 899)}`;
      const utrNumber = `UTR ${Math.floor(100000 + Math.random() * 899999)}`;
      const settlementDate = new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

      const newPayout: PayoutRecord = {
        id,
        payoutId,
        sellerUid: seller.uid,
        shopName: seller.shopName,
        settlementDate,
        grossSales: cleanGross,
        commissionPct: pct,
        commission,
        netPayout,
        utrNumber,
        status: 'Settled',
      };

      try {
        await setDoc(doc(db, 'seller_payouts', id), {
          payoutId,
          sellerUid: seller.uid,
          shopName: seller.shopName,
          settlementDate,
          grossSales: cleanGross,
          commissionPct: pct,
          commission,
          netPayout,
          utrNumber,
          status: 'Settled',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        // Mark pending commissions for this seller as Settled
        const pendingSellerComms = commissions.filter(
          (c) => c.sellerUid === seller.uid && c.status === 'Pending'
        );
        for (const c of pendingSellerComms.slice(0, 10)) {
          await updateDoc(doc(db, 'commissions', c.id), {
            status: 'Settled',
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }

        await recordAuditLog(
          'SETTLE_SELLER_PAYOUT',
          'payout',
          id,
          `Settled ₹${netPayout.toLocaleString('en-IN')} to ${seller.shopName} (${utrNumber})`
        );
      } catch (err) {
        console.warn('Firestore payout fallback:', err);
      }

      setCommissions((prev) =>
        prev.map((c) =>
          c.sellerUid === seller.uid && c.status === 'Pending' ? { ...c, status: 'Settled' } : c
        )
      );
      setPayouts((prev) => [newPayout, ...prev]);
      showToast(`Settled ₹${netPayout.toLocaleString('en-IN')} to ${seller.shopName}`);
    },
    [commissions, isAdminUser, recordAuditLog, sellers, showToast]
  );

  const updateBulkOrderStatus = useCallback(
    (id: string, status: BulkOrderRecord['status']) => {
      setBulkOrders((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
      showToast(`Bulk order marked ${status}`);
    },
    [showToast]
  );

  const submitBusinessRegistration = useCallback(
    async (input: {
      accountType: BusinessAccountType;
      businessName: string;
      ownerName: string;
      mobile: string;
      email: string;
      gstin: string;
      pan: string;
      address: string;
      bankAccount: string;
      ifsc: string;
      partyToPartyEnabled: boolean;
    }): Promise<BusinessApplication> => {
      const id = `kyc-${Date.now()}`;
      const code = `#KYC-${Math.floor(4100 + Math.random() * 5800)}`;
      const appRecord: BusinessApplication = {
        id,
        applicationCode: code,
        ownerUid: user?.uid || 'demo-seller',
        accountType: input.accountType,
        businessName: input.businessName.trim(),
        ownerName: input.ownerName.trim(),
        mobile: input.mobile.trim(),
        email: input.email.trim(),
        gstin: input.gstin.trim().toUpperCase(),
        pan: input.pan.trim().toUpperCase(),
        address: input.address.trim(),
        bankAccount: input.bankAccount.trim(),
        ifsc: input.ifsc.trim().toUpperCase(),
        partyToPartyEnabled: input.partyToPartyEnabled,
        status: 'Pending Review',
        shopImageUrl: STITCH_IMAGES.promo_formal,
        docsSummary: 'GST_Cert.pdf · Cancelled_Cheque.jpg',
      };

      if (isVerifiedSession && user) {
        try {
          await setDoc(doc(db, 'businessApplications', id), {
            applicationCode: appRecord.applicationCode,
            ownerUid: user.uid,
            accountType: appRecord.accountType,
            businessName: appRecord.businessName,
            ownerName: appRecord.ownerName,
            mobile: appRecord.mobile,
            email: appRecord.email,
            gstin: appRecord.gstin,
            pan: appRecord.pan,
            address: appRecord.address,
            bankAccount: appRecord.bankAccount,
            ifsc: appRecord.ifsc,
            partyToPartyEnabled: appRecord.partyToPartyEnabled,
            status: 'Pending Review',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          console.warn('Business app Firestore notice:', err);
        }
      }

      setBusinessApps((prev) => [appRecord, ...prev]);
      showToast(`Application ${code} submitted for KYC Review!`);
      return appRecord;
    },
    [isVerifiedSession, showToast, user]
  );

  const updateVerificationStatus = useCallback(
    async (appId: string, status: VerificationStatus) => {
      if (isAdminUser) {
        try {
          await updateDoc(doc(db, 'businessApplications', appId), {
            status,
            updatedAt: serverTimestamp(),
          });
          await recordAuditLog(
            'KYC_VERIFICATION_UPDATE',
            'seller',
            appId,
            `B2B KYC application ${appId} marked ${status}`
          );
        } catch (err) {
          console.warn('Firestore KYC update fallback:', err);
        }
      }
      setBusinessApps((prev) => prev.map((a) => (a.id === appId ? { ...a, status } : a)));
      showToast(`Business application marked ${status}`);
    },
    [isAdminUser, recordAuditLog, showToast]
  );

  const submitSupportTicket = useCallback(
    async (input: {
      ticketType: TicketType;
      senderName: string;
      contactInfo: string;
      category: string;
      details: string;
    }): Promise<SupportTicket> => {
      const id = `tkt-${Date.now()}`;
      const code = `#NB-TKT-2026-${Math.floor(1000 + Math.random() * 8999)}`;
      const ticket: SupportTicket = {
        id,
        ticketCode: code,
        userId: user?.uid || 'demo-user',
        ticketType: input.ticketType,
        senderName: input.senderName.trim(),
        contactInfo: input.contactInfo.trim(),
        category: input.category,
        details: input.details.trim(),
        status: 'Open',
        createdAtLabel: 'Just now',
      };

      if (isVerifiedSession && user) {
        try {
          await setDoc(doc(db, 'supportTickets', id), {
            ticketCode: ticket.ticketCode,
            userId: user.uid,
            ticketType: ticket.ticketType,
            senderName: ticket.senderName,
            contactInfo: ticket.contactInfo,
            category: ticket.category,
            details: ticket.details,
            status: 'Open',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          console.warn('Support ticket Firestore notice:', err);
        }
      }

      setTickets((prev) => [ticket, ...prev]);
      showToast(`Ticket ${code} registered & Admin notified`);
      return ticket;
    },
    [isVerifiedSession, showToast, user]
  );

  // Full Multi-Collection Backup & Export (JSON / CSV + Optional Google Drive Vault)
  const exportDatabaseBackup = useCallback(
    async (format: 'json' | 'csv', uploadToDrive = false) => {
      if (!isAdminUser) {
        showToast('Only Master Admin can export database backups');
        return;
      }
      const dateStr = new Date().toISOString().slice(0, 10);
      let fileName = `NareshBhai_FullBackup_${dateStr}.json`;
      let mimeType = 'application/json';
      let content = '';

      if (format === 'json') {
        content = JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            projectId: 'robotic-year-g6t0w',
            collections: {
              customers: customers.map(({ uid, customerCode, name, phone, city, accountMode, status, totalOrders, totalSpent }) => ({
                uid,
                customerCode,
                name,
                phone,
                city,
                accountMode,
                status,
                totalOrders,
                totalSpent,
              })),
              sellers: sellers.map(({ uid, sellerId, shopName, ownerName, gstin, status, commissionPct }) => ({
                uid,
                sellerId,
                shopName,
                ownerName,
                gstin,
                status,
                commissionPct,
              })),
              categories,
              products,
              orders,
              payments,
              commissions,
              seller_payouts: payouts,
              admin_settings: adminSettings,
              audit_logs: auditLogs,
            },
          },
          null,
          2
        );
      } else {
        fileName = `NareshBhai_Orders_Financials_${dateStr}.csv`;
        mimeType = 'text/csv;charset=utf-8';
        const rows = [
          'OrderNumber,BuyerName,OrderMode,TotalPairs,TotalAmount,PaymentMethod,PaymentStatus,OrderStatus,Date',
          ...orders.map(
            (o) =>
              `${o.orderNumber},"${o.buyerName.replace(/"/g, '""')}",${o.orderMode},${o.totalPairs},${o.totalAmount},"${o.paymentMethod}",${o.paymentStatus},${o.orderStatus},${o.dateLabel}`
          ),
        ];
        content = rows.join('\n');
      }

      if (uploadToDrive) {
        const uploaded = await saveDocumentToDrive(fileName, content, mimeType);
        if (uploaded) {
          await recordAuditLog(
            'BACKUP_EXPORT_DRIVE',
            'backup',
            fileName,
            `Exported ${format.toUpperCase()} database backup to Google Drive`
          );
        }
        return;
      }

      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
      await recordAuditLog(
        'BACKUP_EXPORT_LOCAL',
        'backup',
        fileName,
        `Downloaded ${format.toUpperCase()} multi-collection snapshot`
      );
      showToast(`Backup downloaded: ${fileName}`);
    },
    [
      adminSettings,
      auditLogs,
      categories,
      commissions,
      customers,
      isAdminUser,
      orders,
      payments,
      payouts,
      products,
      recordAuditLog,
      saveDocumentToDrive,
      sellers,
      showToast,
    ]
  );

  // Explicit Admin Action to Seed Initial 10 Categories & Global Settings into Firestore
  const seedInitialCategoriesAndSettings = useCallback(async () => {
    if (!isAdminUser || !user) {
      showToast('Master Admin sign-in required to seed Firestore');
      return;
    }
    try {
      for (const c of INITIAL_CATEGORY_RECORDS.slice(0, 10)) {
        await setDoc(doc(db, 'categories', c.id), {
          slug: c.slug,
          label: c.label,
          labelHi: c.labelHi,
          subtitle: c.subtitle,
          icon: c.icon,
          imageUrl: c.imageUrl,
          active: c.active,
          displayOrder: c.displayOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await setDoc(doc(db, 'admin_settings', 'global'), {
        ...DEFAULT_ADMIN_SETTINGS,
        updatedBy: user.email || ADMIN_EMAIL,
        updatedAt: serverTimestamp(),
      });
      await recordAuditLog(
        'SEED_CATEGORIES_SETTINGS',
        'settings',
        'global',
        'Initialized 10 footwear categories & global admin settings in Firestore'
      );
      showToast('10 Footwear Categories & Settings initialized in Cloud Firestore!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to initialize Firestore categories');
    }
  }, [isAdminUser, recordAuditLog, showToast, user]);

  // ================= COURIER MANAGEMENT ACTIONS =================

  const calculateShippingEstimate = useCallback(
    async (
      pickupPin: string,
      deliveryPin: string,
      weightKg: number,
      lengthCm: number,
      widthCm: number,
      heightCm: number,
      paymentMode: 'Prepaid' | 'COD',
      collectableAmount: number
    ) => {
      try {
        const res = await fetch('/api/courier/rate-estimate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pickupPinCode: pickupPin,
            deliveryPinCode: deliveryPin,
            weightKg,
            lengthCm,
            widthCm,
            heightCm,
            paymentMode,
            collectableAmount,
          }),
        });
        const data = await res.json();
        if (data.success && data.data) {
          return data.data;
        }
      } catch (err) {
        console.warn('API rate estimate fetch notice:', err);
      }
      // Offline fallback rate calculation
      const vol = (Math.max(1, lengthCm) * Math.max(1, widthCm) * Math.max(1, heightCm)) / 5000;
      const chargeable = Math.max(weightKg || 0.5, vol);
      const base = 58 + Math.max(0, chargeable - 0.5) * 42;
      const cod = paymentMode === 'COD' ? Math.max(40, collectableAmount * 0.018) : 0;
      const total = Math.round((base + cod + base * 0.1) * 1.18);
      return {
        zone: 'national',
        chargeableWeight: Number(chargeable.toFixed(2)),
        volumetricWeight: Number(vol.toFixed(2)),
        baseFreight: Math.round(base),
        fuelSurcharge: Math.round(base * 0.1),
        codFee: Math.round(cod),
        gst: Math.round((base + cod + base * 0.1) * 0.18),
        totalEstimatedCharges: total,
      };
    },
    []
  );

  const requestCourierBooking = useCallback(
    async (input: {
      orderId: string;
      orderNumber: string;
      sellerUid: string;
      sellerName: string;
      sellerPhone: string;
      buyerName: string;
      buyerPhone: string;
      deliveryAddress: string;
      deliveryPinCode: string;
      pickupAddress: string;
      pickupPinCode: string;
      weightKg: number;
      lengthCm: number;
      widthCm: number;
      heightCm: number;
      packageCount: number;
      paymentMode: 'Prepaid' | 'COD';
      collectableAmount: number;
      estimatedCharges: number;
      preferredPartner?: string;
    }) => {
      const requestId = `crq-${Date.now()}`;
      const volKg = Number(((input.lengthCm * input.widthCm * input.heightCm) / 5000).toFixed(2));
      const reqRecord: CourierBookingRequest = {
        id: requestId,
        orderId: input.orderId,
        orderNumber: input.orderNumber,
        sellerUid: input.sellerUid,
        sellerName: input.sellerName,
        sellerPhone: input.sellerPhone,
        buyerName: input.buyerName,
        buyerPhone: input.buyerPhone,
        deliveryAddress: input.deliveryAddress,
        deliveryPinCode: input.deliveryPinCode,
        pickupAddress: input.pickupAddress,
        pickupPinCode: input.pickupPinCode,
        weightKg: input.weightKg,
        lengthCm: input.lengthCm,
        widthCm: input.widthCm,
        heightCm: input.heightCm,
        volumetricWeightKg: volKg,
        packageCount: input.packageCount,
        paymentMode: input.paymentMode,
        collectableAmount: input.collectableAmount,
        estimatedCharges: input.estimatedCharges,
        preferredPartner: input.preferredPartner || 'Shiprocket Multi-Carrier',
        status: 'Pending Approval',
        adminNotes: 'Awaiting Master Admin dispatch authorization',
        createdAtLabel: new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        createdAtMs: Date.now(),
      };

      setCourierRequests((prev) => [reqRecord, ...prev]);

      if (isVerifiedSession && user) {
        try {
          await setDoc(doc(db, 'courier_requests', requestId), {
            orderId: input.orderId,
            orderNumber: input.orderNumber,
            sellerUid: input.sellerUid,
            sellerName: input.sellerName,
            sellerPhone: input.sellerPhone,
            buyerName: input.buyerName,
            buyerPhone: input.buyerPhone,
            deliveryAddress: input.deliveryAddress,
            deliveryPinCode: input.deliveryPinCode,
            pickupAddress: input.pickupAddress,
            pickupPinCode: input.pickupPinCode,
            weightKg: input.weightKg,
            lengthCm: input.lengthCm,
            widthCm: input.widthCm,
            heightCm: input.heightCm,
            volumetricWeightKg: volKg,
            packageCount: input.packageCount,
            paymentMode: input.paymentMode,
            collectableAmount: input.collectableAmount,
            estimatedCharges: input.estimatedCharges,
            preferredPartner: reqRecord.preferredPartner,
            status: 'Pending Approval',
            adminNotes: reqRecord.adminNotes,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          console.warn('courier_requests Firestore write skipped:', err);
        }
      }

      await pushUserNotification(
        input.sellerUid,
        'Courier Booking Requested',
        `Courier booking request submitted for Order #${input.orderNumber}. Awaiting Admin clearance.`,
        'orders'
      );
      showToast(`Courier booking requested for Order #${input.orderNumber}`);
      return reqRecord;
    },
    [isVerifiedSession, pushUserNotification, showToast, user]
  );

  const approveCourierBooking = useCallback(
    async (
      requestId: string,
      assignedPartner: string,
      approvedCharges?: number,
      adminNotes?: string
    ) => {
      setCourierRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: 'Approved',
                assignedPartner,
                approvedCharges: approvedCharges ?? r.estimatedCharges,
                adminNotes: adminNotes || 'Booking approved by Master Admin; ready for AWB generation',
              }
            : r
        )
      );

      const target = courierRequests.find((r) => r.id === requestId);
      if (isVerifiedSession && user && target) {
        try {
          await updateDoc(doc(db, 'courier_requests', requestId), {
            status: 'Approved',
            assignedPartner,
            approvedCharges: approvedCharges ?? target.estimatedCharges,
            adminNotes: adminNotes || 'Booking approved by Master Admin',
            updatedAt: serverTimestamp(),
          });
          await recordAuditLog(
            'APPROVE_COURIER_REQUEST',
            'courier',
            requestId,
            `Approved courier request for Order #${target.orderNumber} via ${assignedPartner}`
          );
        } catch (err) {
          console.warn('courier_requests Firestore update skipped:', err);
        }
      }

      if (target) {
        await pushUserNotification(
          target.sellerUid,
          'Courier Request Approved',
          `Your courier booking for Order #${target.orderNumber} was approved via ${assignedPartner}.`,
          'orders'
        );
      }
      showToast('Courier booking request approved!');
    },
    [courierRequests, isVerifiedSession, pushUserNotification, recordAuditLog, showToast, user]
  );

  const rejectCourierBooking = useCallback(
    async (requestId: string, rejectionReason: string) => {
      setCourierRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: 'Rejected',
                rejectionReason,
                adminNotes: `Rejected: ${rejectionReason}`,
              }
            : r
        )
      );

      const target = courierRequests.find((r) => r.id === requestId);
      if (isVerifiedSession && user && target) {
        try {
          await updateDoc(doc(db, 'courier_requests', requestId), {
            status: 'Rejected',
            rejectionReason,
            adminNotes: `Rejected: ${rejectionReason}`,
            updatedAt: serverTimestamp(),
          });
          await recordAuditLog(
            'REJECT_COURIER_REQUEST',
            'courier',
            requestId,
            `Rejected courier request for Order #${target.orderNumber}: ${rejectionReason}`
          );
        } catch (err) {
          console.warn('courier_requests rejection update skipped:', err);
        }
      }

      if (target) {
        await pushUserNotification(
          target.sellerUid,
          'Courier Booking Request Rejected',
          `Courier request for Order #${target.orderNumber} was rejected: ${rejectionReason}`,
          'orders'
        );
      }
      showToast('Courier booking request rejected');
    },
    [courierRequests, isVerifiedSession, pushUserNotification, recordAuditLog, showToast, user]
  );

  const bookShipment = useCallback(
    async (bookingData: {
      requestId?: string;
      orderId: string;
      orderNumber: string;
      sellerUid: string;
      sellerName: string;
      buyerName: string;
      buyerPhone: string;
      deliveryAddress: string;
      pinCode: string;
      courierPartnerId: string;
      courierName: string;
      courierCode: string;
      isManual: boolean;
      manualAwb?: string;
      weightKg: number;
      dimensions: string;
      shippingCharges: number;
      codAmount: number;
      paymentMode: 'Prepaid' | 'COD';
      pickupDate: string;
      pickupTimeSlot: string;
      estimatedDelivery?: string;
    }) => {
      let finalAwb = bookingData.manualAwb?.trim();

      // Attempt server proxy booking
      try {
        const res = await fetch('/api/courier/book', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bookingData),
        });
        const json = await res.json();
        if (json.success && json.data?.awbNumber) {
          finalAwb = json.data.awbNumber;
        }
      } catch (err) {
        console.warn('Courier server booking notice:', err);
      }

      if (!finalAwb) {
        const partnerPrefixMap: Record<string, string> = {
          shiprocket: 'SR',
          shadowfax: 'SFX',
          delhivery: 'DEL',
          bluedart: 'BLU',
          dtdc: 'DTC',
          manual: 'NBR',
        };
        const prefix = partnerPrefixMap[bookingData.courierCode] || 'NBR';
        finalAwb = `${prefix}${Date.now().toString().slice(-8)}${Math.floor(100 + Math.random() * 900)}`;
      }

      const shipmentDocId = `shp-${Date.now()}`;
      const shipmentNumber = `SHP-${Date.now().toString().slice(-6)}`;
      const estDate =
        bookingData.estimatedDelivery ||
        new Date(Date.now() + 3 * 86400000).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });

      const newShipment: Shipment = {
        id: shipmentDocId,
        shipmentId: shipmentNumber,
        orderId: bookingData.orderId,
        orderNumber: bookingData.orderNumber,
        sellerUid: bookingData.sellerUid,
        sellerName: bookingData.sellerName,
        buyerName: bookingData.buyerName,
        buyerPhone: bookingData.buyerPhone,
        deliveryAddress: bookingData.deliveryAddress,
        pinCode: bookingData.pinCode,
        courierPartnerId: bookingData.courierPartnerId,
        courierName: bookingData.courierName,
        awbNumber: finalAwb,
        weightKg: bookingData.weightKg,
        dimensions: bookingData.dimensions,
        shippingCharges: bookingData.shippingCharges,
        codAmount: bookingData.codAmount,
        paymentMode: bookingData.paymentMode,
        status: 'Manifested',
        pickupDate: bookingData.pickupDate,
        pickupTimeSlot: bookingData.pickupTimeSlot,
        trackingUrl: `https://track.nareshbhaifootwear.com/${finalAwb}`,
        currentLocation: 'Consignment Created at Origin Warehouse',
        estimatedDelivery: estDate,
        createdAtLabel: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        createdAtMs: Date.now(),
      };

      setShipments((prev) => [newShipment, ...prev]);

      // Add initial tracking checkpoint
      const trkId = `trk-${Date.now()}`;
      const trkEvent: ShipmentTrackingEvent = {
        id: trkId,
        shipmentId: shipmentDocId,
        awbNumber: finalAwb,
        orderNumber: bookingData.orderNumber,
        status: 'Manifested',
        activity: `Consignment booked via ${bookingData.courierName}. Shipping label generated.`,
        location: `${bookingData.sellerName} Warehouse`,
        timestampLabel: new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        timestampMs: Date.now(),
      };
      setTrackingEvents((prev) => [trkEvent, ...prev]);

      // Update linked order
      setOrders((prev) =>
        prev.map((o) =>
          o.orderNumber === bookingData.orderNumber || o.id === bookingData.orderId
            ? {
                ...o,
                orderStatus: 'Dispatched',
                courierName: bookingData.courierName,
                trackingNumber: finalAwb,
              }
            : o
        )
      );

      // If linked to a courier request, mark request 'Booked'
      if (bookingData.requestId) {
        setCourierRequests((prev) =>
          prev.map((r) => (r.id === bookingData.requestId ? { ...r, status: 'Booked' } : r))
        );
      }

      // Add courier freight payment record
      const payRecord: CourierPaymentRecord = {
        id: `cpm-${Date.now()}`,
        shipmentId: shipmentDocId,
        awbNumber: finalAwb,
        courierName: bookingData.courierName,
        shippingFreight: bookingData.shippingCharges,
        codHandlingFee: bookingData.paymentMode === 'COD' ? 40 : 0,
        totalCourierFee: bookingData.shippingCharges + (bookingData.paymentMode === 'COD' ? 40 : 0),
        codAmountCollected: bookingData.codAmount,
        codRemittanceStatus: bookingData.paymentMode === 'COD' ? 'Pending' : 'Not Applicable',
        paymentDateLabel: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      };
      setCourierPayments((prev) => [payRecord, ...prev]);

      // Sync to Firestore
      if (isVerifiedSession && user) {
        try {
          await setDoc(doc(db, 'shipments', shipmentDocId), {
            shipmentId: shipmentNumber,
            orderId: bookingData.orderId,
            orderNumber: bookingData.orderNumber,
            sellerUid: bookingData.sellerUid,
            sellerName: bookingData.sellerName,
            buyerName: bookingData.buyerName,
            buyerPhone: bookingData.buyerPhone,
            deliveryAddress: bookingData.deliveryAddress,
            pinCode: bookingData.pinCode,
            courierPartnerId: bookingData.courierPartnerId,
            courierName: bookingData.courierName,
            awbNumber: finalAwb,
            weightKg: bookingData.weightKg,
            dimensions: bookingData.dimensions,
            shippingCharges: bookingData.shippingCharges,
            codAmount: bookingData.codAmount,
            paymentMode: bookingData.paymentMode,
            status: 'Manifested',
            pickupDate: bookingData.pickupDate,
            pickupTimeSlot: bookingData.pickupTimeSlot,
            trackingUrl: newShipment.trackingUrl,
            currentLocation: newShipment.currentLocation,
            estimatedDelivery: estDate,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          await setDoc(doc(db, 'shipment_tracking', trkId), {
            shipmentId: shipmentDocId,
            awbNumber: finalAwb,
            orderNumber: bookingData.orderNumber,
            status: 'Manifested',
            activity: trkEvent.activity,
            location: trkEvent.location,
            timestampLabel: trkEvent.timestampLabel,
            timestamp: serverTimestamp(),
          });

          await updateDoc(doc(db, 'orders', bookingData.orderId), {
            orderStatus: 'Dispatched',
            courierName: bookingData.courierName,
            trackingNumber: finalAwb,
            updatedAt: serverTimestamp(),
          });

          if (bookingData.requestId) {
            await updateDoc(doc(db, 'courier_requests', bookingData.requestId), {
              status: 'Booked',
              updatedAt: serverTimestamp(),
            });
          }

          await setDoc(doc(db, 'courier_payments', payRecord.id), {
            shipmentId: shipmentDocId,
            awbNumber: finalAwb,
            courierName: bookingData.courierName,
            shippingFreight: payRecord.shippingFreight,
            codHandlingFee: payRecord.codHandlingFee,
            totalCourierFee: payRecord.totalCourierFee,
            codAmountCollected: payRecord.codAmountCollected,
            codRemittanceStatus: payRecord.codRemittanceStatus,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          await recordAuditLog(
            'BOOK_COURIER_SHIPMENT',
            'shipment',
            shipmentDocId,
            `Booked shipment ${shipmentNumber} (AWB: ${finalAwb}) via ${bookingData.courierName}`
          );
        } catch (err) {
          console.warn('Shipment booking Firestore write skipped:', err);
        }
      }

      await pushUserNotification(
        bookingData.sellerUid,
        'Shipment Dispatched & AWB Assigned',
        `Consignment #${shipmentNumber} booked via ${bookingData.courierName}. AWB: ${finalAwb}.`,
        'orders'
      );
      showToast(`Shipment booked successfully! AWB: ${finalAwb}`);
      return newShipment;
    },
    [isVerifiedSession, pushUserNotification, recordAuditLog, showToast, user]
  );

  const schedulePickup = useCallback(
    async (input: {
      shipmentIds: string[];
      courierPartner: string;
      sellerUid: string;
      pickupAddress: string;
      pickupDate: string;
      timeSlot: string;
      notes?: string;
    }) => {
      const pickupDocId = `pkp-${Date.now()}`;
      const token = `TKN-${input.courierPartner.slice(0, 3).toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`;

      const newPickup: PickupRequest = {
        id: pickupDocId,
        pickupId: `PKP-${Date.now().toString().slice(-4)}`,
        shipmentIds: input.shipmentIds,
        courierPartner: input.courierPartner,
        sellerUid: input.sellerUid,
        pickupAddress: input.pickupAddress,
        pickupDate: input.pickupDate,
        timeSlot: input.timeSlot,
        packagesCount: input.shipmentIds.length,
        status: 'Scheduled',
        pickupTokenNumber: token,
        notes: input.notes,
      };

      setPickupRequests((prev) => [newPickup, ...prev]);

      // Advance linked shipments to 'Pickup Scheduled'
      setShipments((prev) =>
        prev.map((s) => (input.shipmentIds.includes(s.id) ? { ...s, status: 'Pickup Scheduled' } : s))
      );

      if (isVerifiedSession && user) {
        try {
          await setDoc(doc(db, 'pickup_requests', pickupDocId), {
            pickupId: newPickup.pickupId,
            shipmentIds: input.shipmentIds,
            courierPartner: input.courierPartner,
            sellerUid: input.sellerUid,
            pickupAddress: input.pickupAddress,
            pickupDate: input.pickupDate,
            timeSlot: input.timeSlot,
            packagesCount: input.shipmentIds.length,
            status: 'Scheduled',
            pickupTokenNumber: token,
            notes: input.notes || '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await recordAuditLog(
            'SCHEDULE_COURIER_PICKUP',
            'courier',
            pickupDocId,
            `Scheduled pickup for ${input.shipmentIds.length} parcels via ${input.courierPartner} (Token: ${token})`
          );
        } catch (err) {
          console.warn('pickup_requests Firestore write skipped:', err);
        }
      }

      showToast(`Pickup scheduled! Token: ${token}`);
      return newPickup;
    },
    [isVerifiedSession, recordAuditLog, showToast, user]
  );

  const updateShipmentStatus = useCallback(
    async (
      shipmentId: string,
      nextStatus: ShipmentStatus,
      location?: string,
      remarks?: string
    ) => {
      setShipments((prev) =>
        prev.map((s) =>
          s.id === shipmentId
            ? {
                ...s,
                status: nextStatus,
                currentLocation: location || s.currentLocation,
              }
            : s
        )
      );

      const target = shipments.find((s) => s.id === shipmentId);
      if (target) {
        const trkId = `trk-${Date.now()}`;
        const newEvent: ShipmentTrackingEvent = {
          id: trkId,
          shipmentId,
          awbNumber: target.awbNumber,
          orderNumber: target.orderNumber,
          status: nextStatus,
          activity: remarks || `Consignment status updated to ${nextStatus}`,
          location: location || target.currentLocation || 'In Transit Hub',
          timestampLabel: new Date().toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
          timestampMs: Date.now(),
        };
        setTrackingEvents((prev) => [newEvent, ...prev]);

        // Sync order status
        if (nextStatus === 'Delivered') {
          setOrders((prev) =>
            prev.map((o) =>
              o.orderNumber === target.orderNumber
                ? {
                    ...o,
                    orderStatus: 'Delivered',
                    paymentStatus: o.orderMode === 'wholesale' ? o.paymentStatus : 'Paid',
                  }
                : o
            )
          );
        }

        if (isVerifiedSession && user) {
          try {
            await updateDoc(doc(db, 'shipments', shipmentId), {
              status: nextStatus,
              currentLocation: newEvent.location,
              updatedAt: serverTimestamp(),
            });
            await setDoc(doc(db, 'shipment_tracking', trkId), {
              shipmentId,
              awbNumber: target.awbNumber,
              orderNumber: target.orderNumber,
              status: nextStatus,
              activity: newEvent.activity,
              location: newEvent.location,
              timestampLabel: newEvent.timestampLabel,
              timestamp: serverTimestamp(),
            });
            if (nextStatus === 'Delivered') {
              await updateDoc(doc(db, 'orders', target.orderId), {
                orderStatus: 'Delivered',
                updatedAt: serverTimestamp(),
              });
            }
            await recordAuditLog(
              'UPDATE_SHIPMENT_STATUS',
              'shipment',
              shipmentId,
              `Updated shipment ${target.awbNumber} to ${nextStatus}`
            );
          } catch (err) {
            console.warn('Shipment status update Firestore write skipped:', err);
          }
        }

        await pushUserNotification(
          target.sellerUid,
          `Shipment #${target.awbNumber} ${nextStatus}`,
          `Shipment for Order #${target.orderNumber} is now ${nextStatus} at ${newEvent.location}.`,
          'orders'
        );
        showToast(`Shipment ${target.awbNumber} status updated to ${nextStatus}`);
      }
    },
    [isVerifiedSession, pushUserNotification, recordAuditLog, shipments, showToast, user]
  );

  const cancelShipment = useCallback(
    async (shipmentId: string, reason: string) => {
      setShipments((prev) =>
        prev.map((s) => (s.id === shipmentId ? { ...s, status: 'Cancelled' } : s))
      );
      const target = shipments.find((s) => s.id === shipmentId);
      if (target && isVerifiedSession && user) {
        try {
          await updateDoc(doc(db, 'shipments', shipmentId), {
            status: 'Cancelled',
            updatedAt: serverTimestamp(),
          });
          await recordAuditLog(
            'CANCEL_SHIPMENT',
            'shipment',
            shipmentId,
            `Cancelled shipment ${target.awbNumber}: ${reason}`
          );
        } catch (err) {
          console.warn('cancelShipment Firestore update skipped:', err);
        }
      }
      showToast('Shipment marked as Cancelled');
    },
    [isVerifiedSession, recordAuditLog, shipments, showToast, user]
  );

  const processReturnAction = useCallback(
    async (returnId: string, nextStatus: ReturnRecord['status'], refundAmount?: number) => {
      setReturns((prev) =>
        prev.map((r) =>
          r.id === returnId
            ? { ...r, status: nextStatus, refundAmount: refundAmount ?? r.refundAmount }
            : r
        )
      );
      const target = returns.find((r) => r.id === returnId);
      if (target && isVerifiedSession && user) {
        try {
          await updateDoc(doc(db, 'returns', returnId), {
            status: nextStatus,
            refundAmount: refundAmount ?? target.refundAmount,
            updatedAt: serverTimestamp(),
          });
          await recordAuditLog(
            'UPDATE_RETURN_STATUS',
            'courier',
            returnId,
            `Updated return ${target.returnId} to ${nextStatus}`
          );
        } catch (err) {
          console.warn('returns Firestore update skipped:', err);
        }
      }
      showToast(`Return ${target?.returnId || returnId} updated to ${nextStatus}`);
    },
    [isVerifiedSession, recordAuditLog, returns, showToast, user]
  );

  const openTrackingForOrder = useCallback(
    (orderNumber: string, awbNumber?: string) => {
      const match = shipments.find(
        (s) => s.orderNumber === orderNumber || (awbNumber && s.awbNumber === awbNumber)
      );
      if (match) {
        setActiveTrackingAwb(match.awbNumber);
      } else if (awbNumber) {
        setActiveTrackingAwb(awbNumber);
      } else {
        setActiveTrackingAwb('DEL83920194');
      }
      setIsTrackingModalOpen(true);
    },
    [shipments]
  );

  const addCourierPartner = useCallback(
    async (input: Omit<CourierPartner, 'id'>) => {
      const id = `prt-${Date.now()}`;
      const newPrt: CourierPartner = { ...input, id };
      setCourierPartners((prev) => [newPrt, ...prev]);
      if (isVerifiedSession && user && isAdminUser) {
        try {
          await setDoc(doc(db, 'courier_partners', id), {
            ...input,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await recordAuditLog(
            'ADD_COURIER_PARTNER',
            'courier',
            id,
            `Added courier partner ${input.name}`
          );
        } catch (err) {
          console.warn('courier_partners Firestore write skipped:', err);
        }
      }
      showToast(`Courier partner ${input.name} added!`);
    },
    [isAdminUser, isVerifiedSession, recordAuditLog, showToast, user]
  );

  const toggleCourierPartnerActive = useCallback(
    async (partnerId: string) => {
      let nextActive = false;
      setCourierPartners((prev) =>
        prev.map((p) => {
          if (p.id === partnerId) {
            nextActive = !p.active;
            return { ...p, active: nextActive };
          }
          return p;
        })
      );
      if (isVerifiedSession && user && isAdminUser) {
        try {
          await updateDoc(doc(db, 'courier_partners', partnerId), {
            active: nextActive,
            updatedAt: serverTimestamp(),
          });
          await recordAuditLog(
            'TOGGLE_COURIER_PARTNER',
            'courier',
            partnerId,
            `Toggled active state`
          );
        } catch (err) {
          console.warn('courier_partners Firestore update skipped:', err);
        }
      }
      showToast('Courier partner status updated');
    },
    [isAdminUser, isVerifiedSession, recordAuditLog, showToast, user]
  );

  return (
    <MarketplaceContext.Provider
      value={{
        route,
        navigate,
        selectedProduct,
        setSelectedProductById,
        language,
        toggleLanguage,
        shoppingMode,
        setShoppingMode,
        user,
        authReady,
        isAdminUser,
        isCustomerPhoneUser,
        customerProfile,
        updateCustomerDisplayName,
        isApprovedBusinessCustomer,
        approvedBusinessName,
        hasPendingBusinessApp,
        b2bPreviewActive,
        setB2bPreviewActive,
        isPhoneAuthModalOpen,
        setIsPhoneAuthModalOpen,
        completePhoneAuthSession,
        isAdminSigningIn,
        adminAuthError,
        handleAdminSignIn,
        driveAccessToken,
        isCheckingDriveAuth,
        isDriveSigningIn,
        driveAuthNotice,
        connectGoogleDrive,
        invalidateDriveToken,
        saveDocumentToDrive,
        handleSignIn,
        handleSignOut,
        isSyncingData,
        syncError,
        refreshMarketplaceData,
        products,
        approvedProducts,
        categories,
        saveCategoryAdmin,
        deleteCategoryAdmin,
        sellers,
        currentSeller,
        getSellerPrivateBankDetails,
        searchQuery,
        setSearchQuery,
        activeCategoryFilter,
        setActiveCategoryFilter,
        cart,
        totalCartCount,
        wishlistIds,
        toggleWishlist,
        addToCart,
        updateCartQty,
        removeCartItem,
        clearCart,
        isBagDrawerOpen,
        setIsBagDrawerOpen,
        deliveryAddresses,
        selectedAddress,
        isAddressModalOpen,
        setIsAddressModalOpen,
        addDeliveryAddress,
        selectDeliveryAddress,
        deleteDeliveryAddress,
        banners,
        addBanner,
        updateBanner,
        deleteBanner,
        offers,
        addOffer,
        toggleOfferActive,
        deleteOffer,
        notifications,
        unreadNotificationCount,
        markAllNotificationsRead,
        markNotificationRead,
        customers,
        toggleCustomerStatus,
        orders,
        payments,
        commissions,
        adminSettings,
        saveAdminSettings,
        auditLogs,
        placeOrder,
        requestOrderAction,
        updateOrderStatusAdmin,
        refundOrderAndPayment,
        publishProduct,
        updateProductAdmin,
        deleteProductAdmin,
        registerSellerAccount,
        submitSellerProduct,
        editSellerProduct,
        updateSellerProductStock,
        updateSellerOrderStatus,
        moderateSellerAccount,
        updateSellerCommission,
        moderateProduct,
        settleSellerPayout,
        bulkOrders,
        updateBulkOrderStatus,
        payouts,
        businessApps,
        submitBusinessRegistration,
        updateVerificationStatus,
        tickets,
        submitSupportTicket,
        exportDatabaseBackup,
        seedInitialCategoriesAndSettings,
        // Courier Management
        courierPartners,
        shippingRates,
        courierRequests,
        shipments,
        trackingEvents,
        pickupRequests,
        courierPayments,
        returns,
        activeTrackingAwb,
        setActiveTrackingAwb,
        isTrackingModalOpen,
        setIsTrackingModalOpen,
        openTrackingForOrder,
        calculateShippingEstimate,
        requestCourierBooking,
        approveCourierBooking,
        rejectCourierBooking,
        bookShipment,
        schedulePickup,
        updateShipmentStatus,
        cancelShipment,
        processReturnAction,
        addCourierPartner,
        toggleCourierPartnerActive,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error('useMarketplace must be used inside MarketplaceProvider');
  return ctx;
}
