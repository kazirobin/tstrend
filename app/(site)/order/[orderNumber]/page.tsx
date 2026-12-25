import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { OrderStatusPill } from "@/components/order-status-pill";
import {
  formatDateTime,
  formatMoney,
  PAYMENT_METHOD_LABELS,
} from "@/lib/catalog";
import { getOrderByNumber } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order confirmation",
  description: "Your TS Trend Collection order details.",
};

interface OrderPageProps {
  params: Promise<{ orderNumber: string }>;
}

const PAYMENT_NOTES: Record<string, string> = {
  cod: "Pay the courier in cash when your order arrives. We will email you when it ships.",
  bank_transfer:
    "We will email you the bank details. Your order moves to processing after we receive the transfer.",
};

export default async function OrderPage({ params }: OrderPageProps) {
  const { orderNumber } = await params;
  const order = getOrderByNumber(decodeURIComponent(orderNumber).trim().toUpperCase());

  if (!order) {
    return (
      <div className="container-x py-20 text-center">
        <p className="eyebrow">Order lookup</p>
        <h1 className="display-title mt-3 text-4xl">We could not find that order</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
          Check the order number from your confirmation and try again. It starts with
          TS- and has 10 more characters.
        </p>
        <Link href="/order" className="btn btn-primary mt-8">
          Try another number
        </Link>
      </div>
    );
  }

  return (
    <div className="container-x py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow flex items-center gap-2">
            <CheckCircle2 className="size-4" />
            Order confirmed
          </p>
          <h1 className="display-title mt-2 text-4xl sm:text-5xl">Thank you, {order.customer.fullName.split(" ")[0]}.</h1>
          <p className="mt-3 text-sm text-muted">
            Order <span className="font-semibold text-ink">{order.orderNumber}</span> ·{" "}
            {formatDateTime(order.createdAt)}
          </p>
        </div>
        <OrderStatusPill status={order.status} />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <div className="card-soft p-6 sm:p-7">
            <h2 className="display-title text-2xl">Your pieces</h2>
            <ul className="mt-5 divide-y divide-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-cream">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized
                        sizes="64px"
                        className="object-cover object-[center_35%]"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/product/${item.slug}`}
                      className="text-sm font-semibold hover:text-clay"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-xs text-muted">
                      {item.color} · Size {item.size} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">
                    {formatMoney(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span>{formatMoney(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Shipping</span>
                <span>{order.shipping === 0 ? "Free" : formatMoney(order.shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
                <span>Total</span>
                <span>{formatMoney(order.total)}</span>
              </div>
            </div>
          </div>

          {order.status === "cancelled" ? (
            <p className="rounded-2xl border border-clay/30 bg-clay/10 px-5 py-4 text-sm text-clay-dark">
              This order was cancelled. Contact us if this was a mistake.
            </p>
          ) : (
            <div className="rounded-2xl bg-olive/10 px-5 py-4 text-sm leading-relaxed text-olive">
              <span className="font-semibold">
                {PAYMENT_METHOD_LABELS[order.paymentMethod]}:
              </span>{" "}
              {PAYMENT_NOTES[order.paymentMethod]}
            </div>
          )}
        </div>

        <aside className="h-fit space-y-6">
          <div className="card-soft p-6 sm:p-7">
            <h2 className="display-title text-2xl">Delivery</h2>
            <address className="mt-4 space-y-1 text-sm not-italic leading-relaxed text-ink/85">
              <p className="font-semibold text-ink">{order.customer.fullName}</p>
              <p>{order.customer.address}</p>
              <p>
                {order.customer.city}, {order.customer.postalCode}
              </p>
              <p>{order.customer.country}</p>
              <p className="pt-2 text-muted">{order.customer.email}</p>
              <p className="text-muted">{order.customer.phone}</p>
            </address>
            {order.customer.note ? (
              <div className="mt-4 rounded-xl bg-cream px-4 py-3 text-xs leading-relaxed text-muted">
                <span className="font-semibold text-ink">Note:</span> {order.customer.note}
              </div>
            ) : null}
          </div>

          <div className="card-soft p-6 sm:p-7">
            <h2 className="display-title text-2xl">Keep this number</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Save your order number to check the status later.
            </p>
            <p className="mt-3 rounded-xl border border-dashed border-line bg-cream px-4 py-3 text-center font-mono text-base font-semibold tracking-wider">
              {order.orderNumber}
            </p>
            <Link href="/shop" className="btn btn-primary mt-5 w-full">
              Continue shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
