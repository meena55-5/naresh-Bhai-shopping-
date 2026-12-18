export type PageRoute =
  | 'home'
  | 'categories'
  | 'deals'
  | 'account'
  | 'product'
  | 'orders'
  | 'seller'
  | 'register'
  | 'verification'
  | 'admin'
  | 'contact'
  | 'support'
  | 'marketing'
  | 'checkout'
  | 'drive';

export type ShoppingMode = 'retail' | 'wholesale';

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
  iconLink?: string;
  parents?: string[];
  trashed?: boolean;
}

export interface CustomerProfile {
  uid: string;
  displayName: string;
  phoneNumber: string;
  role: 'customer';
}

export interface DeliveryAddress {
  id: string;
  userId?: string;
  label: string;
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault?: boolean;
}

export interface PromoBanner {
  id: string;
  title: string;
  titleHi: string;
  subtitle: string;
  badge: string;
  ctaLabel: string;
  ctaTarget: 'deals' | 'categories' | 'wholesale' | 'register' | 'best-selling';
  imageUrl: string;
  accentTheme: 'royal' | 'amber' | 'slate';
  active: boolean;
}

export interface OfferCampaign {
  id: string;
  tag: string;
  title: string;
  description: string;
  couponCode?: string;
  discountText: string;
  tone: 'primary' | 'dark' | 'amber';
  active: boolean;
}

export interface AppNotification {
  id: string;
  userId?: string;
  title: string;
  message: string;
  timeLabel: string;
  read: boolean;
  targetRoute?: PageRoute;
}

export type CustomerStatus = 'Active' | 'Suspended';

export interface CustomerDirectoryRecord {
  id: string;
  uid?: string;
  customerCode: string;
  name: string;
  phone: string;
  city: string;
  accountMode: 'Retail' | 'Approved B2B';
  status: CustomerStatus;
  totalOrders: number;
  totalSpent: number;
  joinedDate: string;
}

export type Language = 'en' | 'hi';

export type ProductSection =
  | 'latest'
  | 'trending'
  | 'bestselling'
  | 'newarrival'
  | 'discount'
  | 'recommended';

export type SellerAccountStatus = 'Pending Approval' | 'Approved' | 'Rejected' | 'Suspended';
export type ProductApprovalStatus = 'Pending' | 'Approved' | 'Rejected' | 'Suspended';

export interface SellerBankDetails {
  sellerUid: string;
  accountHolder: string;
  bankAccount: string;
  ifsc: string;
}

export interface SellerProfile {
  uid: string;
  sellerId: string;
  ownerName: string;
  mobile: string;
  shopName: string;
  accountType: BusinessAccountType;
  address: string;
  gstin: string;
  pan: string;
  bankAccount: string; // Masked for directory display, full stored in private/bankDetails
  ifsc: string;
  kycDocUrl?: string;
  commissionPct: number;
  status: SellerAccountStatus;
  rejectionReason?: string;
  joinedDate: string;
}

export interface CategoryRecord {
  id: string;
  slug: string;
  label: string;
  labelHi: string;
  subtitle: string;
  icon: string;
  imageUrl: string;
  active: boolean;
  displayOrder: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  categoryGroup: string;
  brand: string;
  manufacturer: string;
  retailPrice: number;
  originalPrice?: number;
  wholesalePrice: number;
  moq: number;
  stockQty: number;
  rating: number;
  reviewCount: number;
  description: string;
  imageKey: string;
  imageUrl: string;
  badge?: string;
  discountPct?: number;
  section: ProductSection;
  colors: string[];
  sizes: string[];
  upperMaterial: string;
  sellerUid?: string;
  sellerId?: string;
  sellerName?: string;
  approvalStatus: ProductApprovalStatus;
  rejectionReason?: string;
  approvalHistory?: string[];
}

export interface CartItem {
  productId: string;
  name: string;
  category: string;
  imageUrl: string;
  imageKey: string;
  size: string;
  color: string;
  mode: 'retail' | 'wholesale';
  quantity: number;
  unitPrice: number;
  moq: number;
}

export type OrderStatus =
  | 'Order Placed'
  | 'Dispatched'
  | 'In Transit'
  | 'Delivered'
  | 'Return Requested'
  | 'Refunded'
  | 'Cancelled';

export type PaymentStatus = 'Paid' | 'Pending COD' | 'Refunded';

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  sellerUid?: string;
  sellerIds?: string[];
  buyerName: string;
  buyerPhone: string;
  shippingAddress: string;
  pinCode: string;
  orderMode: 'retail' | 'wholesale';
  itemSummary: string;
  totalPairs: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  courierName: string;
  trackingNumber: string;
  dateLabel: string;
  createdAtMs?: number;
  imageUrl: string;
}

export interface PaymentTransaction {
  id: string;
  txnId: string;
  orderId?: string;
  orderNumber?: string;
  userId?: string;
  sellerUid?: string;
  date: string;
  method: string;
  amount: number;
  status: PaymentStatus;
  createdAtMs?: number;
}

export interface CommissionRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  sellerUid: string;
  shopName: string;
  grossAmount: number;
  commissionPct: number;
  commissionAmount: number;
  sellerNetAmount: number;
  status: 'Pending' | 'Settled' | 'Reversed';
  dateLabel: string;
  createdAtMs?: number;
}

export interface AdminSettings {
  defaultCommissionPct: number;
  gstRatePct: number;
  codEnabled: boolean;
  maxCodAmount: number;
  freeShippingThreshold: number;
  storeNotice: string;
  autoBackupNote: string;
  updatedBy: string;
}

export interface AuditLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  entityType:
    | 'seller'
    | 'product'
    | 'order'
    | 'payment'
    | 'payout'
    | 'customer'
    | 'category'
    | 'settings'
    | 'backup'
    | 'courier'
    | 'shipment';
  entityId: string;
  summary: string;
  timestampLabel: string;
  createdAtMs?: number;
}

export type BusinessAccountType = 'Manufacturer' | 'Wholesaler' | 'Distributor' | 'Retailer';
export type VerificationStatus = 'Pending Review' | 'Approved' | 'Rejected';

export interface BusinessApplication {
  id: string;
  applicationCode: string;
  ownerUid: string;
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
  status: VerificationStatus;
  shopImageUrl: string;
  docsSummary: string;
}

export type TicketType = 'Customer Complaint' | 'Seller Enquiry' | 'Business Partnership';

export interface SupportTicket {
  id: string;
  ticketCode: string;
  userId: string;
  ticketType: TicketType;
  senderName: string;
  contactInfo: string;
  category: string;
  details: string;
  status: 'Open' | 'In Review' | 'Resolved';
  createdAtLabel: string;
}

export interface BulkOrderRecord {
  id: string;
  poNumber: string;
  buyerCompany: string;
  buyerRole: string;
  city: string;
  pairs: number;
  productName: string;
  tierPrice: number;
  gstin: string;
  totalAmount: number;
  status: 'Ready for Dispatch' | 'Awaiting Approval' | 'Dispatched';
}

export interface PayoutRecord {
  id: string;
  payoutId: string;
  sellerUid?: string;
  shopName?: string;
  settlementDate: string;
  grossSales: number;
  commissionPct?: number;
  commission: number;
  netPayout: number;
  utrNumber: string;
  status?: 'Settled' | 'Processing';
}

// ================= COURIER MANAGEMENT SYSTEM =================

export type CourierCode =
  | 'shiprocket'
  | 'shadowfax'
  | 'delhivery'
  | 'bluedart'
  | 'dtdc'
  | 'manual';

export interface CourierPartner {
  id: string;
  code: CourierCode | string;
  name: string;
  active: boolean;
  apiMode: 'live' | 'test' | 'manual';
  trackingUrlTemplate: string;
  rating: number;
  avgDeliveryDays: number;
  codSupported: boolean;
  pickupSupported: boolean;
  apiEndpoint?: string;
  hasCredentials: boolean;
}

export interface ShippingRate {
  id: string;
  partnerId: string;
  partnerName: string;
  zone: 'local' | 'regional' | 'metro' | 'national' | 'special';
  baseWeightKg: number;
  baseRate: number;
  additionalPerKgRate: number;
  codChargesFixed: number;
  codChargesPct: number;
}

export type CourierRequestStatus =
  | 'Pending Approval'
  | 'Approved'
  | 'Rejected'
  | 'Booked'
  | 'Cancelled';

export interface CourierBookingRequest {
  id: string;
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
  volumetricWeightKg: number;
  packageCount: number;
  paymentMode: 'Prepaid' | 'COD';
  collectableAmount: number;
  estimatedCharges: number;
  approvedCharges?: number;
  preferredPartner?: string;
  assignedPartner?: string;
  status: CourierRequestStatus;
  adminNotes?: string;
  rejectionReason?: string;
  createdAtLabel: string;
  createdAtMs: number;
}

export type ShipmentStatus =
  | 'Manifested'
  | 'Pickup Scheduled'
  | 'Picked Up'
  | 'In Transit'
  | 'Out for Delivery'
  | 'Delivered'
  | 'RTO Initiated'
  | 'RTO Delivered'
  | 'Cancelled';

export interface Shipment {
  id: string;
  shipmentId: string;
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
  awbNumber: string;
  weightKg: number;
  dimensions: string;
  shippingCharges: number;
  codAmount: number;
  paymentMode: 'Prepaid' | 'COD';
  status: ShipmentStatus;
  pickupDate: string;
  pickupTimeSlot: string;
  labelUrl?: string;
  trackingUrl?: string;
  currentLocation?: string;
  estimatedDelivery: string;
  createdAtLabel: string;
  createdAtMs: number;
}

export interface ShipmentTrackingEvent {
  id: string;
  shipmentId: string;
  awbNumber: string;
  orderNumber: string;
  status: string;
  activity: string;
  location: string;
  timestampLabel: string;
  timestampMs: number;
}

export interface PickupRequest {
  id: string;
  pickupId: string;
  shipmentIds: string[];
  courierPartner: string;
  sellerUid: string;
  pickupAddress: string;
  pickupDate: string;
  timeSlot: string;
  packagesCount: number;
  status: 'Scheduled' | 'Picked Up' | 'Failed' | 'Rescheduled';
  pickupTokenNumber?: string;
  notes?: string;
}

export interface CourierPaymentRecord {
  id: string;
  shipmentId: string;
  awbNumber: string;
  courierName: string;
  shippingFreight: number;
  codHandlingFee: number;
  totalCourierFee: number;
  codAmountCollected: number;
  codRemittanceStatus: 'Pending' | 'Remitted' | 'Not Applicable';
  remittanceUtr?: string;
  paymentDateLabel: string;
}

export interface ReturnRecord {
  id: string;
  returnId: string;
  orderId: string;
  orderNumber: string;
  awbNumber: string;
  type: 'Buyer Return' | 'RTO (Undelivered)';
  reason: string;
  sellerUid: string;
  status:
    | 'Initiated'
    | 'In Transit to Seller'
    | 'Received by Seller'
    | 'Inspected & Refunded'
    | 'Rejected';
  refundAmount: number;
  trackingNumber: string;
  initiatedDateLabel: string;
}
