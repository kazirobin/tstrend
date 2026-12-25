import type { Metadata } from "next";
import { OrdersManager } from "@/components/admin/orders-manager";
import { listOrders } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Orders" };

export default function AdminOrdersPage() {
  const orders = listOrders();
  return <OrdersManager orders={orders} />;
}
