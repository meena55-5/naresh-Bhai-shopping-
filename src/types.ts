export type PageRoute =
  | 'home'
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

export type Language = 'en' | 'hi';

export type ProductSection =
  | 'latest'
  | 'trending'
  | 'bestselling'
  | 'newarrival'
  | 'discount'
  | 'recommended';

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
  | 'Cancelled';

export type PaymentStatus = 'Paid' | 'Pending COD' | 'Refunded';

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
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
  imageUrl: string;
}

export interface PaymentTransaction {
  id: string;
  txnId: string;
  date: string;
  method: string;
  amount: number;
  status: PaymentStatus;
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
  settlementDate: string;
  grossSales: number;
  commission: number;
  netPayout: number;
  utrNumber: string;
}
