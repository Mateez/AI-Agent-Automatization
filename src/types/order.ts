// ---------------------------------------------------------------------------
// Order type definitions – aligned with existing Supabase schema
// Tables: orders, order_items, addresses
// ---------------------------------------------------------------------------

export interface OrderItem {
  /** Product UUID from the products table */
  productId: string;
  /** Variant UUID (nullable) from product_variants */
  variantId?: string | null;
  /** Snapshot of the product name at time of order */
  productNameSnapshot: string;
  /** Snapshot of variant details (e.g. "red / M") */
  variantSnapshot?: string | null;
  /** Unit price in CZK */
  unitPrice: number;
  /** Quantity ordered */
  quantity: number;
  /** quantity × unitPrice */
  lineTotal: number;
  /** Brand name selected by customer */
  selectedBrandName: string;
  /** Stroller model name selected by customer */
  selectedModelName: string;
}

export interface ShippingAddress {
  fullName: string;
  street: string;
  city: string;
  zip: string;
  country: string;
}

export type OrderStatus = "new" | "processing" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

/** Payload the frontend sends to POST /api/orders */
export interface CreateOrderPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  subtotalPrice: number;
  shippingPrice: number;
  totalPrice: number;
  note?: string;
}

/** Full order record returned after insert */
export interface Order extends CreateOrderPayload {
  id: string;
  orderNumber: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentProvider: string;
  createdAt: string;
}

/** Successful API response */
export interface OrderSuccessResponse {
  success: true;
  order: {
    id: string;
    orderNumber: string;
    orderStatus: OrderStatus;
    createdAt: string;
  };
  message: string;
}

/** Error API response */
export interface OrderErrorResponse {
  success: false;
  error: string;
  details?: unknown;
}

export type OrderApiResponse = OrderSuccessResponse | OrderErrorResponse;
