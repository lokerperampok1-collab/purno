import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order) notFound();

  return (
    <div className="page-shell py-10">
      <div className="mb-10 max-w-2xl space-y-4">
        <p className="eyebrow">Order detail</p>
        <h1 className="display-title text-5xl text-ink">{order.orderNumber}</h1>
        <p className="text-sm leading-7 text-muted">
          Status: {order.orderStatus.replace(/_/g, " ")} • Payment: {order.paymentStatus.replace(/_/g, " ")}
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="glass-panel p-5">
              <p className="font-semibold text-ink">{item.productName}</p>
              <p className="mt-1 text-sm text-muted">
                {item.variantName ?? "Default variant"} • Qty {item.quantity}
              </p>
              <p className="mt-2 text-sm font-semibold text-ink">{formatCurrency(item.subtotal)}</p>
            </div>
          ))}
        </div>
        <aside className="glass-panel h-fit space-y-5 p-6">
          <div>
            <p className="eyebrow">Shipping to</p>
            <p className="mt-2 text-sm leading-7 text-muted">
              {order.customerFirst} {order.customerLast}
              <br />
              {order.addressLine1}
              {order.addressLine2 ? `, ${order.addressLine2}` : ""}
              <br />
              {order.city}, {order.province} {order.postalCode}
            </p>
          </div>
          <div className="space-y-3 border-t border-sand pt-4 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Shipping</span>
              <span>{formatCurrency(order.shippingCost)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold text-ink">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
          <Link href="/shop" className="inline-flex w-full justify-center rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
