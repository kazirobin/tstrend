"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { CATEGORY_LABELS, formatMoney } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export function ProductsManager({ products }: { products: Product[] }) {
  const router = useRouter();
  const [removedIds, setRemovedIds] = useState<Set<number>>(() => new Set());
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const items = products.filter((product) => !removedIds.has(product.id));

  async function handleDelete(product: Product) {
    if (busyId !== null) return;
    const ok = window.confirm(
      `Delete "${product.name}"? This cannot be undone. Past orders keep their item details.`,
    );
    if (!ok) return;

    setBusyId(product.id);
    setError(null);
    try {
      const response = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;
      if (!response.ok || !data?.ok) {
        setError(data?.error ?? "The product could not be deleted.");
        setBusyId(null);
        return;
      }
      setRemovedIds((current) => new Set(current).add(product.id));
      setBusyId(null);
      router.refresh();
    } catch {
      setError("Could not connect to the store. Please try again.");
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1 className="display-title mt-2 text-4xl">Products</h1>
          <p className="mt-2 text-sm text-muted">
            {items.length} {items.length === 1 ? "product" : "products"} in the catalog.
          </p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary !px-5 !py-2.5 !text-xs">
          <Plus className="size-4" />
          Add product
        </Link>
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
          <h2 className="display-title text-3xl">No products yet</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm text-muted">
            Add your first piece to start selling.
          </p>
          <Link href="/admin/products/new" className="btn btn-primary mt-6">
            Add product
          </Link>
        </div>
      ) : (
        <div className="card-soft mt-8 overflow-hidden">
          <div className="hidden grid-cols-[minmax(0,2.2fr)_1fr_1fr_0.8fr_auto] gap-4 border-b border-line bg-cream/60 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-muted lg:grid">
            <span>Product</span>
            <span>Category</span>
            <span>Price</span>
            <span>Stock</span>
            <span className="text-right">Actions</span>
          </div>

          <ul className="divide-y divide-line">
            {items.map((product) => {
              const busy = busyId === product.id;
              return (
                <li
                  key={product.id}
                  className="grid gap-3 px-4 py-4 sm:px-5 lg:grid-cols-[minmax(0,2.2fr)_1fr_1fr_0.8fr_auto] lg:items-center lg:gap-4"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="relative h-16 w-13 shrink-0 overflow-hidden rounded-lg bg-cream">
                      {product.images[0] ? (
                        <Image
                          src={product.images[0]}
                          alt=""
                          fill
                          unoptimized
                          sizes="52px"
                          className="object-cover object-[center_35%]"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{product.name}</p>
                      <p className="mt-0.5 truncate text-xs text-muted">/{product.slug}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {product.active ? (
                          <span className="status-pill bg-olive/15 text-olive">Live</span>
                        ) : (
                          <span className="status-pill bg-sand text-ink">Hidden</span>
                        )}
                        {product.featured ? (
                          <span className="status-pill bg-cream text-clay">Featured</span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-muted lg:text-ink">
                    <span className="lg:hidden">Category: </span>
                    {CATEGORY_LABELS[product.category]}
                  </p>

                  <p className="text-sm font-semibold">
                    <span className="font-normal text-muted lg:hidden">Price: </span>
                    {formatMoney(product.price)}
                  </p>

                  <p className="text-sm">
                    <span className="text-muted lg:hidden">Stock: </span>
                    <span
                      className={
                        product.stock === 0
                          ? "font-semibold text-clay-dark"
                          : product.stock <= 5
                            ? "font-semibold text-clay"
                            : "font-medium"
                      }
                    >
                      {product.stock}
                    </span>
                  </p>

                  <div className="flex items-center gap-2 lg:justify-end">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-semibold transition-colors hover:border-ink"
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(product)}
                      disabled={busyId !== null}
                      aria-label={`Delete ${product.name}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-semibold text-clay-dark transition-colors hover:border-clay hover:bg-clay/5 disabled:opacity-50"
                    >
                      <Trash2 className="size-3.5" />
                      {busy ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
