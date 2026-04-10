import { z } from "zod";

// ---------------------------------------------------------------------------
// Zod schemas – aligned with existing Supabase schema
// ---------------------------------------------------------------------------

const shippingAddressSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  street: z.string().min(1, "Street is required"),
  city: z.string().min(1, "City is required"),
  zip: z.string().min(3, "ZIP code is required"),
  country: z.string().min(1, "Country is required"),
});

const orderItemSchema = z.object({
  productId: z.string().uuid("Product ID must be a valid UUID"),
  variantId: z.string().uuid().nullable().optional(),
  productNameSnapshot: z.string().min(1, "Product name is required"),
  variantSnapshot: z.string().nullable().optional(),
  unitPrice: z.number().positive("Unit price must be positive"),
  quantity: z.number().int().positive("Quantity must be a positive integer"),
  lineTotal: z.number().nonnegative("Line total must be non-negative"),
  selectedBrandName: z.string().min(1, "Brand name is required"),
  selectedModelName: z.string().min(1, "Model name is required"),
});

export const createOrderSchema = z.object({
  customerName: z.string().min(1, "Customer name is required"),
  customerEmail: z.string().email("Invalid email address"),
  customerPhone: z.string().min(5, "Phone number is required"),
  shippingAddress: shippingAddressSchema,
  items: z.array(orderItemSchema).min(1, "At least one item is required"),
  subtotalPrice: z.number().nonnegative(),
  shippingPrice: z.number().nonnegative(),
  totalPrice: z.number().positive("Total must be positive"),
  note: z.string().optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
