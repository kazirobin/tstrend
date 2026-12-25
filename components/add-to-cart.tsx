"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { MAX_ITEM_QUANTITY } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export function AddToCart({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [color, setColor] = useState(product.colors[0] ?? "");
  const [size, setSize] = useState(product.sizes[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const soldOut = product.stock <= 0;
  const limit = Math.min(product.stock, MAX_ITEM_QUANTITY);
  const canAddMore = added && quantity < limit;

  function handleAdd() {
    if (soldOut || !size || !color) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0] ?? "",
      size,
      color,
      quantity,
      stock: product.stock,
    });
    setAdded(true);
  }

  if (soldOut) {
    return (
      <div className="rounded-2xl border border-line bg-cream px-5 py-4 text-sm text-muted">
        This piece is sold out for now. Check back soon or explore other styles.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-baseline justify-between">
          <span className="field-label !mb-0">Colour</span>
          <span className="text-xs text-muted">{color}</span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {product.colors.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setColor(option);
                setAdded(false);
              }}
              aria-pressed={color === option}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                color === option
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-white text-ink hover:border-ink"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <span className="field-label !mb-0">Size</span>
          <span className="text-xs text-muted">
            {product.stock <= 5 ? `Only ${product.stock} left` : "True to size"}
          </span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {product.sizes.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setSize(option);
                setAdded(false);
              }}
              aria-pressed={size === option}
              className={`min-w-12 rounded-full border px-4 py-2 text-sm transition-colors ${
                size === option
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-white text-ink hover:border-ink"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className="field-label !mb-0">Quantity</span>
        <div className="flex items-center rounded-full border border-line bg-white">
          <button
            type="button"
            aria-label="Decrease quantity"
            className="p-2.5 text-ink disabled:opacity-35"
            disabled={quantity <= 1}
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
          >
            <Minus className="size-4" />
          </button>
          <span className="w-8 text-center text-sm font-semibold" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            className="p-2.5 text-ink disabled:opacity-35"
            disabled={quantity >= limit}
            onClick={() => setQuantity((value) => Math.min(limit, value + 1))}
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={handleAdd} className="btn btn-primary flex-1">
          <ShoppingBag className="size-4" />
          {added && !canAddMore ? "Add again" : "Add to bag"}
        </button>
      </div>

      <div aria-live="polite" className="min-h-6">
        {added ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-olive/10 px-4 py-3 text-sm text-olive">
            <span className="flex items-center gap-2 font-medium">
              <Check className="size-4" />
              Added to your bag.
            </span>
            <Link href="/cart" className="link-line font-semibold text-ink">
              View bag →
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
