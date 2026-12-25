"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, Trash2 } from "lucide-react";
import { itemKey, useCart } from "@/components/cart-provider";
import {
  formatMoney,
  FREE_SHIPPING_THRESHOLD,
  MAX_ITEM_QUANTITY,
} from "@/lib/catalog";

export function CartView() {
  const { items, ready, count, subtotal, shipping, total, updateQuantity, removeItem } =
    useCart();

  if (!ready) {
    return (
      <div className="container-x py-16">
        <p className="text-sm text-muted">Loading your bag…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-x py-20 text-center">
        <p className="eyebrow">Your bag</p>
        <h1 className="display-title mt-3 text-4xl sm:text-5xl">Your bag is empty</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
          Add a few soft neutrals to your bag and they will show up here.
        </p>
        <Link href="/shop" className="btn btn-primary mt-8">
          Explore the collection
        </Link>
      </div>
    );
  }

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <div className="container-x py-10 sm:py-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your bag</p>
          <h1 className="display-title mt-2 text-4xl sm:text-5xl">
            {count} {count === 1 ? "piece" : "pieces"}
          </h1>
        </div>
        <Link href="/shop" className="link-line hidden text-sm font-semibold sm:inline-block">
          Continue shopping
        </Link>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <ul className="divide-y divide-line border-y border-line">
          {items.map((item) => {
            const key = itemKey(item);
            const limit = Math.min(item.stock, MAX_ITEM_QUANTITY);
            const img = item.image ? (
              <Image
                src={item.image}
                alt={item.name}
                fill
                unoptimized
                sizes="112px"
                className="object-cover object-[center_35%]"
              />
            ) : null;

            return (
              <li key={key} className="flex gap-4 py-5 sm:gap-6">
                <Link
                  href={`/product/${item.slug}`}
                  className="relative block h-32 w-26 shrink-0 overflow-hidden rounded-xl bg-cream sm:h-36 sm:w-28"
                >
                  {img}
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/product/${item.slug}`}
                        className="text-[15px] font-semibold leading-snug hover:text-clay"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs text-muted">
                        {item.color} · Size {item.size}
                      </p>
                      <p className="mt-1 text-sm">{formatMoney(item.price)}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name} from bag`}
                      onClick={() => removeItem(key)}
                      className="rounded-full p-2 text-muted transition-colors hover:bg-cream hover:text-clay"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                    <div className="flex items-center rounded-full border border-line bg-white">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={item.quantity <= 1}
                        onClick={() => updateQuantity(key, item.quantity - 1)}
                        className="p-2 disabled:opacity-35"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-7 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={item.quantity >= limit}
                        onClick={() => updateQuantity(key, item.quantity + 1)}
                        className="p-2 disabled:opacity-35"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                    <p className="text-sm font-semibold">
                      {formatMoney(item.price * item.quantity)}
                    </p>
                  </div>
                  {item.quantity > item.stock ? (
                    <p className="mt-2 text-xs text-clay">
                      Only {item.stock} left. Lower the quantity to continue.
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="h-fit lg:sticky lg:top-36">
          <div className="card-soft p-6 sm:p-7">
            <h2 className="display-title text-2xl">Order summary</h2>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span className="font-medium">{formatMoney(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Shipping</span>
                <span className="font-medium">
                  {shipping === 0 ? "Free" : formatMoney(shipping)}
                </span>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
                <span>Total</span>
                <span>{formatMoney(total)}</span>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-cream p-4">
              {remaining > 0 ? (
                <p className="text-xs leading-relaxed text-muted">
                  Add <span className="font-semibold text-ink">{formatMoney(remaining)}</span>{" "}
                  more for free shipping.
                </p>
              ) : (
                <p className="text-xs font-medium text-olive">
                  You have free shipping on this order.
                </p>
              )}
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-clay transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <Link href="/checkout" className="btn btn-primary mt-6 w-full">
              Checkout
              <ArrowRight className="size-4" />
            </Link>
            <p className="mt-3 text-center text-xs text-muted">
              Taxes included. Pay by cash on delivery or bank transfer.
            </p>
            <Link
              href="/shop"
              className="link-line mx-auto mt-4 block w-fit text-xs font-semibold text-muted"
            >
              Continue shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
