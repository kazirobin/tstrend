import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your TS Trend Collection order with cash on delivery or bank transfer.",
};

export default function CheckoutPage() {
  return <CheckoutForm />;
}
