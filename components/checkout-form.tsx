"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import {
  formatMoney,
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
  type PaymentMethod,
} from "@/lib/catalog";

type FieldName =
  | "fullName"
  | "email"
  | "phone"
  | "address"
  | "city"
  | "postalCode"
  | "country"
  | "note";

const EMPTY_FORM: Record<FieldName, string> = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  postalCode: "",
  country: "",
  note: "",
};

const PAYMENT_HINTS: Record<PaymentMethod, string> = {
  cod: "Pay the courier in cash when your order arrives.",
  bank_transfer: "Place the order now. We will send bank details by email.",
};

export function CheckoutForm() {
  const router = useRouter();
  const { items, ready, subtotal, shipping, total, clearCart } = useCart();
  const [form, setForm] = useState(EMPTY_FORM);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (ready && items.length === 0) {
    return (
      <div className="container-x py-20 text-center">
        <p className="eyebrow">Checkout</p>
        <h1 className="display-title mt-3 text-4xl">Your bag is empty</h1>
        <p className="mx-auto mt-4 max-w-md text-sm text-muted">
          Add something you love before you check out.
        </p>
        <Link href="/shop" className="btn btn-primary mt-8">
          Explore the collection
        </Link>
      </div>
    );
  }

  function update(field: FieldName, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || items.length === 0) return;
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            size: item.size,
            color: item.color,
          })),
          paymentMethod,
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { orderNumber?: string; error?: string }
        | null;

      if (!response.ok || !data?.orderNumber) {
        setError(data?.error ?? "The order could not be placed. Please try again.");
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(`/order/${data.orderNumber}`);
    } catch {
      setError("Could not connect to the store. Check your internet and try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="container-x py-10 sm:py-14">
      <p className="eyebrow">Checkout</p>
      <h1 className="display-title mt-2 text-4xl sm:text-5xl">Almost yours</h1>

      <form onSubmit={handleSubmit} className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-10">
          <section>
            <h2 className="display-title text-2xl">Contact</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="fullName" className="field-label">
                  Full name
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  autoComplete="name"
                  required
                  minLength={2}
                  value={form.fullName}
                  onChange={(event) => update("fullName", event.target.value)}
                  className="field"
                  placeholder="Maya Chen"
                />
              </div>
              <div>
                <label htmlFor="email" className="field-label">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                  className="field"
                  placeholder="maya@example.com"
                />
              </div>
              <div>
                <label htmlFor="phone" className="field-label">
                  Phone
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  minLength={5}
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  className="field"
                  placeholder="+1 555 010 2030"
                />
              </div>
            </div>
          </section>

          <section>
            <h2 className="display-title text-2xl">Delivery address</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="address" className="field-label">
                  Street address
                </label>
                <input
                  id="address"
                  name="address"
                  autoComplete="street-address"
                  required
                  minLength={5}
                  value={form.address}
                  onChange={(event) => update("address", event.target.value)}
                  className="field"
                  placeholder="12 Willow Lane, Apt 4"
                />
              </div>
              <div>
                <label htmlFor="city" className="field-label">
                  City
                </label>
                <input
                  id="city"
                  name="city"
                  autoComplete="address-level2"
                  required
                  minLength={2}
                  value={form.city}
                  onChange={(event) => update("city", event.target.value)}
                  className="field"
                  placeholder="Portland"
                />
              </div>
              <div>
                <label htmlFor="postalCode" className="field-label">
                  Postal code
                </label>
                <input
                  id="postalCode"
                  name="postalCode"
                  autoComplete="postal-code"
                  required
                  minLength={2}
                  value={form.postalCode}
                  onChange={(event) => update("postalCode", event.target.value)}
                  className="field"
                  placeholder="97205"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="country" className="field-label">
                  Country
                </label>
                <input
                  id="country"
                  name="country"
                  autoComplete="country-name"
                  required
                  minLength={2}
                  value={form.country}
                  onChange={(event) => update("country", event.target.value)}
                  className="field"
                  placeholder="United States"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="note" className="field-label">
                  Order note <span className="normal-case tracking-normal">(optional)</span>
                </label>
                <textarea
                  id="note"
                  name="note"
                  rows={3}
                  maxLength={500}
                  value={form.note}
                  onChange={(event) => update("note", event.target.value)}
                  className="field resize-y"
                  placeholder="Delivery notes, gift message, or anything else we should know."
                />
              </div>
            </div>
          </section>

          <section>
            <h2 className="display-title text-2xl">Payment</h2>
            <p className="mt-2 text-sm text-muted">
              Card payment is not available yet. Choose one of these options:
            </p>
            <div className="mt-5 space-y-3">
              {PAYMENT_METHODS.map((method) => {
                const active = paymentMethod === method;
                return (
                  <label
                    key={method}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${
                      active ? "border-ink bg-white" : "border-line bg-white/60 hover:border-ink/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={active}
                      onChange={() => setPaymentMethod(method)}
                      className="mt-1 size-4 accent-[#b05d43]"
                    />
                    <span>
                      <span className="block text-sm font-semibold">
                        {PAYMENT_METHOD_LABELS[method]}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                        {PAYMENT_HINTS[method]}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="h-fit lg:sticky lg:top-36">
          <div className="card-soft p-6 sm:p-7">
            <h2 className="display-title text-2xl">Your order</h2>
            <ul className="mt-5 space-y-4">
              {items.map((item) => (
                <li
                  key={`${item.productId}|${item.size}|${item.color}`}
                  className="flex items-center gap-3"
                >
                  <div className="relative h-16 w-13 shrink-0 overflow-hidden rounded-lg bg-cream">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized
                        sizes="52px"
                        className="object-cover object-[center_35%]"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{item.name}</p>
                    <p className="text-xs text-muted">
                      {item.color} · {item.size} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-medium">{formatMoney(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>

            <div className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Shipping</span>
                <span>{shipping === 0 ? "Free" : formatMoney(shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
                <span>Total</span>
                <span>{formatMoney(total)}</span>
              </div>
            </div>

            {error ? (
              <p
                role="alert"
                className="mt-5 rounded-xl border border-clay/30 bg-clay/10 px-4 py-3 text-sm text-clay-dark"
              >
                {error}
              </p>
            ) : null}

            <button type="submit" disabled={submitting || items.length === 0} className="btn btn-clay mt-6 w-full">
              <Lock className="size-4" />
              {submitting ? "Placing order…" : "Place order"}
            </button>
            <p className="mt-3 text-center text-xs leading-relaxed text-muted">
              You will get an order number right after you place the order.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
