import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Add product" };

export default function AdminNewProductPage() {
  return <ProductForm />;
}
