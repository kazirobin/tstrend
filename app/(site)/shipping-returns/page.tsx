import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Shipping and returns",
  description: "How TS Trend Collection ships orders, how you pay, and how returns work.",
};

export default function ShippingReturnsPage() {
  return (
    <div className="container-x py-12 sm:py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">Help</p>
        <h1 className="display-title mt-3 text-4xl sm:text-6xl">Shipping and returns</h1>
        <p className="mt-5 text-[15px] leading-relaxed text-muted">
          Clear, simple details about delivery, payment, and returns.
        </p>

        <div className="mt-12 space-y-10">
          <section>
            <h2 className="display-title text-3xl">Shipping</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink/85">
              <li className="flex gap-3">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-clay" />
                <span>
                  <strong className="font-semibold">Free shipping</strong> on orders of
                  $150 or more.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-clay" />
                <span>
                  Orders under $150 have a flat shipping fee of <strong>$9.50</strong>.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-clay" />
                <span>
                  Orders are prepared in 1–2 business days. You can check your order
                  status any time with your order number on the{" "}
                  <Link href="/order" className="link-line font-semibold text-ink">
                    order lookup page
                  </Link>
                  .
                </span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="display-title text-3xl">Payment</h2>
            <p className="mt-4 text-sm leading-relaxed text-ink/85">
              Card payment is not available yet. You can pay in two ways:
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="card-soft p-5">
                <h3 className="text-sm font-semibold">Cash on delivery</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Pay the courier in cash when your order arrives at your door.
                </p>
              </div>
              <div className="card-soft p-5">
                <h3 className="text-sm font-semibold">Bank transfer</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Place your order and we will email you the bank details. We ship the
                  order after we receive the transfer.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="display-title text-3xl">Returns</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink/85">
              <li className="flex gap-3">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-clay" />
                <span>You have 30 days from delivery to return a piece.</span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-clay" />
                <span>
                  Pieces must be unworn, unwashed, and with their original tags.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-clay" />
                <span>
                  To start a return, reply to your order email or write to{" "}
                  <a
                    href="mailto:hello@tstrendcollection.com"
                    className="link-line font-semibold text-ink"
                  >
                    hello@tstrendcollection.com
                  </a>{" "}
                  with your order number. We will tell you the return address.
                </span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="display-title text-3xl">Need help?</h2>
            <p className="mt-4 text-sm leading-relaxed text-ink/85">
              Have a question about a piece, a size, or an order? Check your order on
              the{" "}
              <Link href="/order" className="link-line font-semibold text-ink">
                order lookup page
              </Link>{" "}
              or email us at{" "}
              <a
                href="mailto:hello@tstrendcollection.com"
                className="link-line font-semibold text-ink"
              >
                hello@tstrendcollection.com
              </a>
              . We reply within one business day.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
