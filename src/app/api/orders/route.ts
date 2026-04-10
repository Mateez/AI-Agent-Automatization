import { NextRequest, NextResponse } from "next/server";
import { createOrderSchema } from "@/lib/validation/order-schema";
import { insertOrder } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/resend";
import {
  buildCustomerEmailHtml,
  buildCustomerEmailSubject,
} from "@/lib/email/templates/customer-confirmation";
import {
  buildAdminEmailHtml,
  buildAdminEmailSubject,
} from "@/lib/email/templates/admin-notification";
import { logger } from "@/lib/utils/logger";
import type { OrderApiResponse } from "@/types/order";

// ---------------------------------------------------------------------------
// POST /api/orders — receive and process a new order
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest) {
  try {
    // 1. Parse body
    const body: unknown = await request.json();

    // 2. Validate with Zod
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      logger.warn("Order validation failed", {
        errors: parsed.error.flatten(),
      });
      const response: OrderApiResponse = {
        success: false,
        error: "Validation failed",
        details: parsed.error.flatten(),
      };
      return NextResponse.json(response, { status: 400 });
    }

    const payload = parsed.data;

    // 3. Save to Supabase
    logger.info("Saving order to database", {
      email: payload.customerEmail,
      itemCount: payload.items.length,
    });
    const order = await insertOrder(payload);

    // 4. Send confirmation email to customer
    try {
      await sendEmail({
        to: order.customerEmail,
        subject: buildCustomerEmailSubject(order.orderNumber),
        html: buildCustomerEmailHtml(order),
      });
    } catch (emailError) {
      // Log but do not fail the order — email can be retried
      logger.error("Customer confirmation email failed", {
        orderId: order.id,
        error: emailError instanceof Error ? emailError.message : emailError,
      });
    }

    // 5. Send notification email to admin
    try {
      const adminEmail = process.env.ADMIN_EMAIL;
      if (adminEmail) {
        await sendEmail({
          to: adminEmail,
          subject: buildAdminEmailSubject(order.orderNumber),
          html: buildAdminEmailHtml(order),
        });
      } else {
        logger.warn("ADMIN_EMAIL not set — skipping admin notification");
      }
    } catch (emailError) {
      logger.error("Admin notification email failed", {
        orderId: order.id,
        error: emailError instanceof Error ? emailError.message : emailError,
      });
    }

    // 6. Return success
    logger.info("Order processed successfully", {
      orderId: order.id,
      orderNumber: order.orderNumber,
    });

    const response: OrderApiResponse = {
      success: true,
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        orderStatus: order.orderStatus,
        createdAt: order.createdAt,
      },
      message: "Order created successfully",
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    logger.error("Unhandled error in POST /api/orders", {
      error: error instanceof Error ? error.message : error,
    });

    const response: OrderApiResponse = {
      success: false,
      error: "Internal server error",
    };

    return NextResponse.json(response, { status: 500 });
  }
}
