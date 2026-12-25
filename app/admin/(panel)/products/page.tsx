import type { Metadata } from "next";
import { ProductsManager } from "@/components/admin/products-manager";
import { listProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Products" };

export default function AdminProductsPage() {
  const products = listProducts({ includeInactive: true });
  return <ProductsManager products={products} />;
}
