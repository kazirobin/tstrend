"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { OrderStatusPill } from "@/components/order-status-pill";
import {
  formatDateTime,
  formatMoney,
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  type OrderStatus,
} from "@/lib/catalog";
import type { Order } from "@/lib/types";

export function OrdersManager({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [items, setItems] = useState(orders);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleStatusChange(order: Order, next: OrderStatus) {
    if (busyId !== null || next === order.status) return;
    setBusyId(order.id);
    setError(null);
    try {
      const response = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = (await response.json().catch(() => null)) as
        | { order?: Order; error?: string }
        | null;
      if (!response.ok || !data?.order) {
        setError(data?.error ?? "The order could not be updated.");
        setBusyId(null);
        return;
      }
      setItems((current) =>
        current.map((entry) => (entry.id === order.id ? data.order! : entry)),
      );
      setBusyId(null);
      router.refresh();
    } catch {
      setError("Could not connect to the store. Please try again.");
      setBusyId(null);
    }
  }

  return (
    <div>
      <div>
        <p className="eyebrow">Sales</p>
        <h1 className="display-title mt-2 text-4xl">Orders</h1>
        <p className="mt-2 text-sm text-muted">
          {items.length === 0
            ? "No orders yet."
            : `${items.length} ${items.length === 1 ? "order" : "orders"}. Change a status to update the customer view.`}
        </p>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-clay/30 bg-clay/10 px-4 py-3 text-sm text-clay-dark"
        >
          {error}
        </p>
      ) : null}

      {items.length === 0 ? (
        <div className="card-soft mt-8 px-6 py-16 text-center">
          <h2 className="display-title text-3xl">No orders yet</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm text-muted">
            When a customer places an order, it will appear here with its items and
            delivery details.
          </p>
        </div>
      ) : (
        <ul className="mt-8 space-y-5">
          {items.map((order) => {
            const busy = busyId === order.id;
            return (
              <li key={order.id} className="card-soft overflow-hidden">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line bg-cream/50 px-5 py-4 sm:px-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-mono text-sm font-bold tracking-wider">
                        {order.orderNumber}
                      </h2>
                      <OrderStatusPill status={order.status} />
                    </div>
                    <p className="mt-1.5 text-xs text-muted">
                      {formatDateTime(order.createdAt)} · {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <label htmlFor={`status-${order.id}`} className="sr-only">
                      Order status
                    </label>
                    <select
                      id={`status-${order.id}`}
                      value={order.status}
                      disabled={busyId !== null}
                      onChange={(event) =>
                        handleStatusChange(order, event.target.value as OrderStatus)
                      }
                      className="field !w-auto !py-2 !text-sm"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {ORDER_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                    {busy ? <span className="text-xs text-muted">Saving…</span> : null}
                  </div>
                </div>

                <div className="grid gap-6 px-5 py-5 sm:px-6 lg:grid-cols-[1.4fr_1fr]">
                  <div>
                    <ul className="divide-y divide-line">
                      {order.items.map((item) => (
                        <li key={item.id} className="flex items-center gap-3 py-3 first:pt-0">
                          <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-md bg-cream">
                            {item.image ? (
                              <Image
                                src={item.image}
                                alt=""
                                fill
                                unoptimized
                                sizes="44px"
                                className="object-cover object-[center_35%]"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">{item.name}</p>
                            <p className="text-xs text-muted">
                              {item.color} · {item.size} · Qty {item.quantity} ·{" "}
                              {formatMoney(item.price)}
                            </p>
                          </div>
                          <p className="text-sm font-semibold">
                            {formatMoney(item.price * item.quantity)}
                          </p>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex flex-wrap justify-end gap-x-6 gap-y-1 border-t border-line pt-3 text-sm">
                      <span className="text-muted">
                        Subtotal <span className="ml-1 font-medium text-ink">{formatMoney(order.subtotal)}</span>
                      </span>
                      <span className="text-muted">
                        Shipping{" "}
                        <span className="ml-1 font-medium text-ink">
                          {order.shipping === 0 ? "Free" : formatMoney(order.shipping)}
                        </span>
                      </span>
                      <span className="font-semibold">Total {formatMoney(order.total)}</span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-cream/60 p-4 text-sm">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                      Customer
                    </p>
                    <p className="mt-2 font-semibold">{order.customer.fullName}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {order.customer.email}
                      <br />
                      {order.customer.phone}
                    </p>
                    <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                      Deliver to
                    </p>
                    <address className="mt-1.5 text-xs not-italic leading-relaxed text-ink/85">
                      {order.customer.address}
                      <br />
                      {order.customer.city}, {order.customer.postalCode}
                      <br />
                      {order.customer.country}
                    </address>
                    {order.customer.note ? (
                      <p className="mt-3 rounded-lg bg-white px-3 py-2 text-xs leading-relaxed text-muted">
                        <span className="font-semibold text-ink">Note:</span> {order.customer.note}
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
