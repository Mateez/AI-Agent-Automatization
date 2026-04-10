import { createClient } from "@supabase/supabase-js";
import type { Order, CreateOrderPayload } from "@/types/order";
import { generateOrderNumber } from "@/lib/utils/order-number";
import { logger } from "@/lib/utils/logger";

// ---------------------------------------------------------------------------
// Server-only Supabase client (uses the service-role key)
// ---------------------------------------------------------------------------

function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing Supabase environment variables. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false },
  });
}

// ---------------------------------------------------------------------------
// Insert a new order into existing tables: orders, addresses, order_items
// ---------------------------------------------------------------------------

export async function insertOrder(payload: CreateOrderPayload): Promise<Order> {
  const supabase = getSupabaseAdmin();
  const orderNumber = generateOrderNumber();

  // 1. Insert into `orders`
  const orderRow = {
    order_number: orderNumber,
    customer_name: payload.customerName,
    customer_email: payload.customerEmail,
    customer_phone: payload.customerPhone,
    subtotal_price: payload.subtotalPrice,
    shipping_price: payload.shippingPrice,
    total_price: payload.totalPrice,
    payment_status: "pending",
    order_status: "new",
    payment_provider: "manual",
    note: payload.note ?? null,
  };

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert(orderRow)
    .select("*")
    .single();

  if (orderError || !order) {
    logger.error("Failed to insert order", { error: orderError });
    throw new Error(`Supabase order insert failed: ${orderError?.message}`);
  }

  logger.info("Order inserted", { orderId: order.id, orderNumber });

  // 2. Insert into `addresses`
  const addressRow = {
    order_id: order.id,
    full_name: payload.shippingAddress.fullName,
    street: payload.shippingAddress.street,
    city: payload.shippingAddress.city,
    zip: payload.shippingAddress.zip,
    country: payload.shippingAddress.country,
  };

  const { error: addressError } = await supabase
    .from("addresses")
    .insert(addressRow);

  if (addressError) {
    logger.error("Failed to insert address", { error: addressError, orderId: order.id });
    throw new Error(`Supabase address insert failed: ${addressError.message}`);
  }

  logger.info("Address inserted", { orderId: order.id });

  // 3. Insert into `order_items`
  const itemRows = payload.items.map((item) => ({
    order_id: order.id,
    product_id: item.productId,
    variant_id: item.variantId ?? null,
    product_name_snapshot: item.productNameSnapshot,
    variant_snapshot: item.variantSnapshot ?? null,
    unit_price: item.unitPrice,
    quantity: item.quantity,
    line_total: item.lineTotal,
    selected_brand_name: item.selectedBrandName,
    selected_model_name: item.selectedModelName,
  }));

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(itemRows);

  if (itemsError) {
    logger.error("Failed to insert order items", { error: itemsError, orderId: order.id });
    throw new Error(`Supabase order-items insert failed: ${itemsError.message}`);
  }

  logger.info("Order items inserted", { orderId: order.id, count: itemRows.length });

  // 4. Map to Order type and return
  const result: Order = {
    id: order.id,
    orderNumber: order.order_number ?? orderNumber,
    orderStatus: order.order_status,
    paymentStatus: order.payment_status,
    paymentProvider: order.payment_provider,
    createdAt: order.created_at,
    customerName: payload.customerName,
    customerEmail: payload.customerEmail,
    customerPhone: payload.customerPhone,
    shippingAddress: payload.shippingAddress,
    items: payload.items,
    subtotalPrice: payload.subtotalPrice,
    shippingPrice: payload.shippingPrice,
    totalPrice: payload.totalPrice,
    note: payload.note,
  };

  return result;
}
