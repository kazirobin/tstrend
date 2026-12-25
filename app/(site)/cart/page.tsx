import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = {
  title: "Your bag",
  description: "Review the pieces in your TS Trend Collection bag before checkout.",
};

export default function CartPage() {
  return <CartView />;
}
