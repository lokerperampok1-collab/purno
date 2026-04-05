import { ZodError } from "zod";
import { NextResponse } from "next/server";
import { checkoutSchema, createOrderNumber, normalizeCheckoutItems } from "@/lib/checkout";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const payload = checkoutSchema.parse(await request.json());
    const normalized = await normalizeCheckoutItems(payload);
    const orderNumber = createOrderNumber();

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerEmail: payload.email,
        customerFirst: payload.firstName,
        customerLast: payload.lastName,
        phone: payload.phone,
        addressLine1: payload.addressLine1,
        addressLine2: payload.addressLine2 || null,
        city: payload.city,
        province: payload.province,
        postalCode: payload.postalCode,
        notes: payload.notes || null,
        shippingMethod: payload.shippingMethod,
        paymentMethod: payload.paymentMethod,
        subtotal: normalized.subtotal,
        shippingCost: normalized.shippingCost,
        total: normalized.total,
        items: {
          create: normalized.items.map((item) => ({
            productSlug: item.productSlug,
            productName: item.productName,
            category: item.category,
            image: item.image,
            variantId: item.variantId,
            variantName: item.variantName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.subtotal,
          })),
        },
      },
      include: {
        items: true,
      },
    });

    return NextResponse.json({
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid checkout payload." }, { status: 400 });
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Checkout failed." },
      { status: 400 },
    );
  }
}
