export interface CartLine {
  productId: number;
  farmerId: number;
  productName: string;
  unit: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  availableStock: number;
  inStock: boolean;
  imageUrl: string | null;
}

export interface CartResponse {
  cartId: number;
  customerId: number;
  items: CartLine[];
  subtotalAmount: number;
  deliveryFee: number;
  totalAmount: number;
  totalUnits: number;
}

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'PACKED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'PAYMENT_FAILED';

export interface OrderItem {
  id: number;
  productId: number;
  farmerId: number;
  productName: string;
  unit: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  fulfillmentStatus?: OrderStatus;
}

export interface OrderStatusHistoryItem {
  fromStatus: string | null;
  toStatus: string;
  changedByUserId: number | null;
  changedByRole: string | null;
  reason: string | null;
  createdAt: string;
}

export interface OrderResponse {
  id: number;
  orderNumber: string;
  customerId: number;
  status: OrderStatus;
  subtotalAmount: number;
  deliveryFee: number;
  totalAmount: number;
  currency: string;
  shippingAddressSnapshot: string;
  notes: string | null;
  items: OrderItem[];
  statusHistory: OrderStatusHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface FarmerSalesReport {
  totalOrders: number;
  activeOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
  topProducts: Array<{
    productId: number;
    productName: string;
    unitsSold: number;
    revenue: number;
  }>;
  dailyRevenue: Array<{
    date: string;
    revenue: number;
    orderCount: number;
  }>;
}

export type PaymentMethod = 'SANDBOX_UPI' | 'SANDBOX_CARD' | 'SANDBOX_NETBANKING' | 'COD';

export interface PaymentResponse {
  id: number;
  orderId: number;
  orderNumber: string;
  customerId: number;
  transactionRef: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  status: 'INITIATED' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  failureReason: string | null;
  providerMode: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: number;
  type: string;
  title: string;
  message: string;
  referenceType: string | null;
  referenceId: string | null;
  read: boolean;
  createdAt: string;
}
