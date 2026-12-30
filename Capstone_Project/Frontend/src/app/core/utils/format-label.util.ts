const STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: 'Pending Payment',
  PAYMENT_FAILED: 'Payment Failed',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Processing',
  PACKED: 'Packed',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  ORDER_CREATED: 'Order Placed',
  PAYMENT_COMPLETED: 'Payment Successful',
  NEW_CONFIRMED_ORDER: 'New Confirmed Order',
  ORDER_STATUS: 'Order Status Updated',
  ORDER_CANCELLED: 'Order Cancelled',
  LOW_STOCK: 'Low Stock Alert',
  WELCOME: 'Welcome',
  INITIATED: 'Initiated',
  SUCCESS: 'Payment Successful',
  FAILED: 'Payment Failed',
  REFUNDED: 'Refunded',
  VERIFIED: 'Verified',
  PENDING: 'Pending',
  REJECTED: 'Rejected',
  SUSPENDED: 'Suspended',
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  ENABLED: 'Enabled',
  DISABLED: 'Disabled',
  SANDBOX_UPI: 'Sandbox UPI',
  SANDBOX_CARD: 'Sandbox Card',
  SANDBOX_NETBANKING: 'Sandbox NetBanking',
  COD: 'Cash on Delivery'
};

export function formatStatusLabel(raw: string | null | undefined): string {
  if (!raw) return '';
  const key = raw.trim().toUpperCase();
  if (STATUS_LABELS[key]) {
    return STATUS_LABELS[key];
  }
  return raw
    .trim()
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatCurrencyText(text: string | null | undefined): string {
  if (!text) return '';
  let out = text.replace(/\bINR\s+(\d+(?:\.\d+)?)/gi, (_, num) => {
    const val = Number(num);
    return Number.isFinite(val) ? `₹${val.toFixed(2)}` : `₹${num}`;
  });
  for (const [key, label] of Object.entries(STATUS_LABELS)) {
    out = out.replace(new RegExp(`\\b${key}\\b`, 'g'), label);
  }
  return out;
}
