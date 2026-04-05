import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
  });

  if (!order) notFound();

  return (
    <div className="page-shell py-16">
      <div className="glass-panel mx-auto max-w-3xl p-10 text-center">
        <p className="eyebrow">Order placed</p>
        <h1 className="display-title mt-5 text-5xl text-ink">Thank you for your order.</h1>
        <p className="mt-4 text-sm leading-8 text-muted">
          Your order number is <span className="font-semibold text-ink">{order.orderNumber}</span>. The
          team will review it and follow up for {order.paymentMethod === "cod" ? "delivery confirmation" : "payment confirmation"}.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={`/orders/${order.orderNumber}`} className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white">
            View order detail
          </Link>
          <Link href="/shop" className="rounded-full border border-sand bg-white/70 px-5 py-3 text-sm font-semibold text-ink">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
