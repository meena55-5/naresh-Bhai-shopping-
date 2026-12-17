import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  clearAccessToken,
  db,
  googleSignIn,
  handleFirestoreError,
  initAuth,
  OperationType,
  signOutUser,
} from '../firebase';
import { DriveApiError, uploadFileToDrive } from '../services/driveApi';
import {
  INITIAL_BULK_ORDERS,
  INITIAL_BUSINESS_APPLICATIONS,
  INITIAL_ORDERS,
  INITIAL_PAYMENTS,
  INITIAL_PAYOUTS,
  INITIAL_PRODUCTS,
  INITIAL_TICKETS,
  STITCH_IMAGES,
} from '../data/seedData';
import {
  BulkOrderRecord,
  BusinessAccountType,
  BusinessApplication,
  CartItem,
  CustomerProfile,
  Language,
  OrderRecord,
  OrderStatus,
  PageRoute,
  PaymentTransaction,
  PayoutRecord,
  Product,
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
  user: User | null;
  authReady: boolean;
  isAdminUser: boolean;
  isCustomerPhoneUser: boolean;
  customerProfile: CustomerProfile | null;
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
  products: Product[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeCategoryFilter: string | null;
  setActiveCategoryFilter: (cat: string | null) => void;
  cart: CartItem[];
  totalCartCount: number;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  addToCart: (product: Product, options?: { size?: string; color?: string; mode?: 'retail' | 'wholesale'; quantity?: number }) => void;
  updateCartQty: (index: number, delta: number) => void;
  removeCartItem: (index: number) => void;
  clearCart: () => void;
  isBagDrawerOpen: boolean;
  setIsBagDrawerOpen: (open: boolean) => void;
  orders: OrderRecord[];
  payments: PaymentTransaction[];
  placeOrder: (input: {
    buyerName: string;
    buyerPhone: string;
    shippingAddress: string;
    pinCode: string;
    paymentMethod: string;
    couponCode?: string;
  }) => Promise<OrderRecord>;
  requestOrderAction: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  publishProduct: (input: {
    name: string;
    category: string;
    retailPrice: number;
    wholesalePrice: number;
    moq: number;
    stockQty?: number;
    description?: string;
  }) => Promise<Product>;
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
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

const ADMIN_EMAIL = 'nareshboy341@gmail.com';

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<PageRoute>('home');
  const [selectedProductId, setSelectedProductId] = useState<string>(INITIAL_PRODUCTS[0].id);
  const [language, setLanguage] = useState<Language>('en');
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

  const [products, setProducts] = useState<Product[]>(() =>
    loadLocal('nb_products_v1', INITIAL_PRODUCTS)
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
    loadLocal('nb_wishlist_v1', ['aeropulse-cobalt'])
  );
  const [isBagDrawerOpen, setIsBagDrawerOpen] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadLocal('nb_orders_v1', INITIAL_ORDERS)
  );
  const [payments, setPayments] = useState<PaymentTransaction[]>(() =>
    loadLocal('nb_payments_v1', INITIAL_PAYMENTS)
  );
  const [bulkOrders, setBulkOrders] = useState<BulkOrderRecord[]>(() =>
    loadLocal('nb_bulk_v1', INITIAL_BULK_ORDERS)
  );
  const [payouts] = useState<PayoutRecord[]>(INITIAL_PAYOUTS);
  const [businessApps, setBusinessApps] = useState<BusinessApplication[]>(() =>
    loadLocal('nb_apps_v1', INITIAL_BUSINESS_APPLICATIONS)
  );
  const [tickets, setTickets] = useState<SupportTicket[]>(() =>
    loadLocal('nb_tickets_v1', INITIAL_TICKETS)
  );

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
    localStorage.setItem('nb_products_v1', JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem('nb_cart_v1', JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem('nb_wishlist_v1', JSON.stringify(wishlistIds));
  }, [wishlistIds]);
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

  // Load public products from Firestore (one-time bounded fetch)
  useEffect(() => {
    let active = true;
    async function loadFirestoreProducts() {
      try {
        const q = query(collection(db, 'products'), limit(50));
        const snap = await getDocs(q);
        if (!active || snap.empty) return;
        const remoteProducts: Product[] = snap.docs.map((d) => {
          const data = d.data();
          const imgKey = String(data.imageKey || 'shoe_runner_blue');
          return {
            id: d.id,
            sku: String(data.sku || d.id.toUpperCase()),
            name: String(data.name || ''),
            category: String(data.category || 'Footwear'),
            categoryGroup: String(data.category || 'Sports'),
            brand: String(data.brand || 'Naresh Bhai'),
            manufacturer: String(data.manufacturer || 'Verified Manufacturer'),
            retailPrice: Number(data.retailPrice || 1999),
            originalPrice: data.originalPrice ? Number(data.originalPrice) : undefined,
            wholesalePrice: Number(data.wholesalePrice || 1299),
            moq: Number(data.moq || 12),
            stockQty: Number(data.stockQty || 100),
            rating: Number(data.rating || 4.8),
            reviewCount: Number(data.reviewCount || 12),
            description: String(data.description || ''),
            imageKey: imgKey,
            imageUrl: STITCH_IMAGES[imgKey] || STITCH_IMAGES.shoe_runner_blue,
            section: (data.section as Product['section']) || 'latest',
            colors: ['Cobalt Blue', 'Matte Black'],
            sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
            upperMaterial: 'Engineered Mesh',
            sellerUid: String(data.sellerUid || ''),
          };
        });
        setProducts((prev) => {
          const byId = new Map(prev.map((p) => [p.id, p]));
          remoteProducts.forEach((rp) => byId.set(rp.id, rp));
          return Array.from(byId.values());
        });
      } catch (err) {
        console.warn('Firestore public catalog load skipped:', err);
      }
    }
    loadFirestoreProducts();
    return () => {
      active = false;
    };
  }, []);

  // Load authenticated user's Orders, Business Applications & Support Tickets from Firestore
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;

    async function syncUserData() {
      const uid = user!.uid;

      if (user!.emailVerified && user!.email !== ADMIN_EMAIL) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', uid));
          if (active) setAdminDocExists(adminSnap.exists());
        } catch {
          if (active) setAdminDocExists(false);
        }
      } else if (active) {
        setAdminDocExists(false);
      }

      if (user!.phoneNumber) {
        try {
          const profileSnap = await getDoc(doc(db, 'users', uid));
          if (active) {
            if (profileSnap.exists()) {
              const data = profileSnap.data();
              setCustomerProfile({
                uid,
                displayName: String(data.displayName || user!.displayName || 'Customer'),
                phoneNumber: String(data.phoneNumber || user!.phoneNumber),
                role: 'customer',
              });
            } else {
              setCustomerProfile({
                uid,
                displayName: user!.displayName || 'Verified Customer',
                phoneNumber: user!.phoneNumber,
                role: 'customer',
              });
            }
          }
        } catch {
          if (active) {
            setCustomerProfile({
              uid,
              displayName: user!.displayName || 'Verified Customer',
              phoneNumber: user!.phoneNumber,
              role: 'customer',
            });
          }
        }
      }

      try {
        const ordersQuery = isAdminUser
          ? query(collection(db, 'orders'), limit(30))
          : query(collection(db, 'orders'), where('userId', '==', uid), limit(30));
        const ordersSnap = await getDocs(ordersQuery);
        if (active && !ordersSnap.empty) {
          const remoteOrders: OrderRecord[] = ordersSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              orderNumber: String(data.orderNumber),
              userId: String(data.userId),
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
              dateLabel: 'Synced Live',
              imageUrl: STITCH_IMAGES.shoe_runner_blue,
            };
          });
          setOrders((prev) => {
            const byId = new Map(prev.map((o) => [o.id, o]));
            remoteOrders.forEach((ro) => byId.set(ro.id, ro));
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }

      try {
        const appsQuery = isAdminUser
          ? query(collection(db, 'businessApplications'), limit(30))
          : query(collection(db, 'businessApplications'), where('ownerUid', '==', uid), limit(30));
        const appsSnap = await getDocs(appsQuery);
        if (active && !appsSnap.empty) {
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
        handleFirestoreError(err, OperationType.LIST, 'businessApplications');
      }

      try {
        const tktQuery = isAdminUser
          ? query(collection(db, 'supportTickets'), limit(30))
          : query(collection(db, 'supportTickets'), where('userId', '==', uid), limit(30));
        const tktSnap = await getDocs(tktQuery);
        if (active && !tktSnap.empty) {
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
              createdAtLabel: 'Synced Live',
            };
          });
          setTickets((prev) => {
            const byId = new Map(prev.map((t) => [t.id, t]));
            remoteTickets.forEach((rt) => byId.set(rt.id, rt));
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'supportTickets');
      }
    }

    syncUserData();
    return () => {
      active = false;
    };
  }, [authReady, user, isAdminUser]);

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
      if (!token) {
        return false;
      }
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

      setCustomerProfile({
        uid: signedInUser.uid,
        displayName: resolvedName,
        phoneNumber: cleanPhone,
        role: 'customer',
      });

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
        } catch (err) {
          console.warn('Customer profile Firestore sync skipped:', err);
        }
      }

      setIsPhoneAuthModalOpen(false);
      showToast(`Signed in with ${cleanPhone || 'mobile number'}`);
    },
    [showToast]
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
        showToast(`Admin verified: ${result.user.email}`);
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
        `Access denied for ${result.user.email || 'this account'}. Admin Control Center requires authorized Super Admin credentials.`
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
      const mode = options?.mode || 'retail';
      const size = options?.size || product.sizes[1] || 'UK 7';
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
      showToast(`${product.name} (${mode === 'wholesale' ? `${qty} pairs wholesale` : size}) added to bag`);
    },
    [showToast]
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

      const finalAmount = Math.max(1, subtotal - discount);
      const orderNum = `ORD-${Math.floor(78000 + Math.random() * 19000)}`;
      const docId = `ord-${Date.now()}`;
      const tracking = `DLV-${Math.floor(885000000 + Math.random() * 99999999)}`;
      const itemSummary =
        cart.map((c) => `${c.name} (${c.size} × ${c.quantity})`).join(', ').slice(0, 290) ||
        'Footwear Order';
      const paymentStatus: OrderRecord['paymentStatus'] = input.paymentMethod.includes('COD')
        ? 'Pending COD'
        : 'Paid';

      const newOrder: OrderRecord = {
        id: docId,
        orderNumber: orderNum,
        userId: user?.uid || 'demo-user',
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
        dateLabel: 'Today',
        imageUrl: cart[0]?.imageUrl || STITCH_IMAGES.shoe_runner_blue,
      };

      if (isVerifiedSession && user) {
        try {
          await setDoc(doc(db, 'orders', docId), {
            orderNumber: newOrder.orderNumber,
            userId: user.uid,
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
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `orders/${docId}`);
        }
      }

      setOrders((prev) => [newOrder, ...prev]);
      setPayments((prev) => [
        {
          id: `txn-${Date.now()}`,
          txnId: `TXN-${Math.floor(900000 + Math.random() * 99999)}`,
          date: '16 Dec 2026',
          method: input.paymentMethod,
          amount: finalAmount,
          status: paymentStatus,
        },
        ...prev,
      ]);
      clearCart();
      showToast(`Order #${orderNum} confirmed!`);
      return newOrder;
    },
    [cart, clearCart, isVerifiedSession, showToast, user]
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
          console.warn('Firestore order update fallback to local:', err);
        }
      }
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                orderStatus: nextStatus,
                paymentStatus: nextStatus === 'Cancelled' ? 'Refunded' : o.paymentStatus,
              }
            : o
        )
      );
      showToast(`Order updated: ${nextStatus}`);
    },
    [isVerifiedSession, showToast, user]
  );

  const publishProduct = useCallback(
    async (input: {
      name: string;
      category: string;
      retailPrice: number;
      wholesalePrice: number;
      moq: number;
      stockQty?: number;
      description?: string;
    }): Promise<Product> => {
      const cleanName = input.name.trim();
      const id = `prod-${Date.now()}`;
      const sku = `NB-${input.category.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;
      const imageKeyMap: Record<string, string> = {
        'Safety Shoes': 'shoe_trail_slate',
        'Sports Shoes': 'shoe_runner_blue',
        Sneakers: 'shoe_sneaker_white',
        'Formal Shoes': 'shoe_oxford_espresso',
        'School Shoes': 'shoe_knit_black',
        'Sandals & Slippers': 'shoe_sandal_sport',
      };
      const imgKey = imageKeyMap[input.category] || 'shoe_runner_blue';
      const newProduct: Product = {
        id,
        sku,
        name: cleanName,
        category: input.category,
        categoryGroup: input.category.split(' ')[0],
        brand: 'Apex Footwear',
        manufacturer: 'Apex Footwear Industries',
        retailPrice: Number(input.retailPrice),
        wholesalePrice: Number(input.wholesalePrice),
        moq: Number(input.moq),
        stockQty: Number(input.stockQty || 180),
        rating: 4.9,
        reviewCount: 1,
        description:
          input.description?.trim() ||
          `${cleanName} crafted for durability and dual retail + wholesale distribution across India.`,
        imageKey: imgKey,
        imageUrl: STITCH_IMAGES[imgKey] || STITCH_IMAGES.shoe_runner_blue,
        badge: 'New Listing',
        section: 'latest',
        colors: ['Standard Edition', 'Matte Black'],
        sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
        upperMaterial: 'Reinforced Composite',
        sellerUid: user?.uid || 'demo-seller',
      };

      if (isVerifiedSession && user) {
        try {
          await setDoc(doc(db, 'products', id), {
            sku: newProduct.sku,
            name: newProduct.name,
            category: newProduct.category,
            brand: newProduct.brand,
            manufacturer: newProduct.manufacturer,
            retailPrice: newProduct.retailPrice,
            wholesalePrice: newProduct.wholesalePrice,
            moq: newProduct.moq,
            stockQty: newProduct.stockQty,
            rating: newProduct.rating,
            reviewCount: newProduct.reviewCount,
            description: newProduct.description,
            imageKey: newProduct.imageKey,
            section: newProduct.section,
            sellerUid: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `products/${id}`);
        }
      }

      setProducts((prev) => [newProduct, ...prev]);
      showToast(`${cleanName} published to marketplace!`);
      return newProduct;
    },
    [isVerifiedSession, showToast, user]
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
          handleFirestoreError(err, OperationType.CREATE, `businessApplications/${id}`);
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
        } catch (err) {
          console.warn('Firestore KYC update fallback to local:', err);
        }
      }
      setBusinessApps((prev) => prev.map((a) => (a.id === appId ? { ...a, status } : a)));
      showToast(`Seller verification marked ${status}`);
    },
    [isAdminUser, showToast]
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
          handleFirestoreError(err, OperationType.CREATE, `supportTickets/${id}`);
        }
      }

      setTickets((prev) => [ticket, ...prev]);
      showToast(`Ticket ${code} registered & Admin notified`);
      return ticket;
    },
    [isVerifiedSession, showToast, user]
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
        user,
        authReady,
        isAdminUser,
        isCustomerPhoneUser,
        customerProfile,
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
        products,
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
        orders,
        payments,
        placeOrder,
        requestOrderAction,
        publishProduct,
        bulkOrders,
        updateBulkOrderStatus,
        payouts,
        businessApps,
        submitBusinessRegistration,
        updateVerificationStatus,
        tickets,
        submitSupportTicket,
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
