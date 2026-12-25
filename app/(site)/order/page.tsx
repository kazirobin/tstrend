import type { Metadata } from "next";
import { OrderLookupForm } from "@/components/order-lookup-form";

export const metadata: Metadata = {
  title: "Find your order",
  description: "Look up a TS Trend Collection order with your order number.",
};

export default function OrderLookupPage() {
  return (
    <div className="container-x py-16 sm:py-24">
      <div className="mx-auto max-w-xl text-center">
        <p className="eyebrow">Order lookup</p>
        <h1 className="display-title mt-3 text-4xl sm:text-5xl">Find your order</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
          Enter the order number from your confirmation. It starts with TS- and has
          10 more characters.
        </p>
        <div className="mx-auto max-w-md text-left">
          <OrderLookupForm />
        </div>
      </div>
    </div>
  );
}
