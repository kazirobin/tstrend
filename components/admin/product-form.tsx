"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowLeft, ImagePlus, Link2, Star, Trash2, Upload } from "lucide-react";
import { CATEGORY_LABELS, CATEGORY_SLUGS } from "@/lib/catalog";
import type { Product } from "@/lib/types";

const MAX_IMAGES = 8;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140);
}

function toCents(value: string): number | null {
  if (value.trim() === "") return null;
  const dollars = Number(value);
  if (!Number.isFinite(dollars)) return null;
  return Math.round(dollars * 100);
}

function splitList(value: string): string[] {
  return value
    .split(/[,\n]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

interface ProductFormProps {
  product?: Product;
}

export function ProductForm({ product }: ProductFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editing = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(editing);
  const [category, setCategory] = useState(product?.category ?? CATEGORY_SLUGS[0]);
  const [description, setDescription] = useState(product?.description ?? "");
  const [detailsText, setDetailsText] = useState((product?.details ?? []).join("\n"));
  const [price, setPrice] = useState(
    product ? String(product.price / 100) : "",
  );
  const [compareAtPrice, setCompareAtPrice] = useState(
    product?.compareAtPrice ? String(product.compareAtPrice / 100) : "",
  );
  const [colorsText, setColorsText] = useState((product?.colors ?? []).join(", "));
  const [sizesText, setSizesText] = useState(
    (product?.sizes ?? ["XS", "S", "M", "L", "XL"]).join(", "),
  );
  const [badge, setBadge] = useState(product?.badge ?? "");
  const [stock, setStock] = useState(product ? String(product.stock) : "10");
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [active, setActive] = useState(product?.active ?? true);
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  function addImage(url: string) {
    const clean = url.trim();
    if (!clean) return;
    setError(null);
    if (images.includes(clean)) {
      setError("That photo is already in the list.");
      return;
    }
    if (images.length >= MAX_IMAGES) {
      setError(`You can add up to ${MAX_IMAGES} photos.`);
      return;
    }
    setImages((current) => [...current, clean]);
  }

  async function handleUpload(file: File) {
    if (uploading) return;
    if (images.length >= MAX_IMAGES) {
      setError(`You can add up to ${MAX_IMAGES} photos.`);
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await response.json().catch(() => null)) as
        | { url?: string; error?: string }
        | null;
      if (!response.ok || !data?.url) {
        setError(data?.error ?? "The photo could not be uploaded.");
      } else {
        addImage(data.url);
      }
    } catch {
      setError("Could not upload the photo. Check your connection and try again.");
    }
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function moveToCover(index: number) {
    setImages((current) => {
      const chosen = current[index];
      if (!chosen) return current;
      return [chosen, ...current.filter((_, i) => i !== index)];
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError(null);

    const priceCents = toCents(price);
    if (priceCents === null || priceCents < 100) {
      setError("Enter a price of at least $1.");
      return;
    }
    const compareCents = compareAtPrice.trim() === "" ? null : toCents(compareAtPrice);
    if (compareAtPrice.trim() !== "" && compareCents === null) {
      setError("Enter a valid compare-at price, or leave it empty.");
      return;
    }
    if (compareCents !== null && compareCents <= priceCents) {
      setError("The compare-at price must be higher than the price.");
      return;
    }
    const stockNumber = Number(stock);
    if (!Number.isInteger(stockNumber) || stockNumber < 0) {
      setError("Enter stock as a whole number, 0 or more.");
      return;
    }

    const payload = {
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      category,
      description: description.trim(),
      details: splitList(detailsText),
      price: priceCents,
      compareAtPrice: compareCents,
      images,
      colors: splitList(colorsText),
      sizes: splitList(sizesText),
      badge: badge.trim() === "" ? null : badge.trim(),
      stock: stockNumber,
      featured,
      active,
    };

    setSaving(true);
    try {
      const response = await fetch(
        editing ? `/api/products/${product!.id}` : "/api/products",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json().catch(() => null)) as
        | { product?: Product; error?: string }
        | null;
      if (!response.ok || !data?.product) {
        setError(data?.error ?? "The product could not be saved.");
        setSaving(false);
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Could not connect to the store. Please try again.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Link
        href="/admin/products"
        className="link-line inline-flex items-center gap-1.5 text-xs font-semibold text-muted"
      >
        <ArrowLeft className="size-3.5" />
        Back to products
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1 className="display-title mt-2 text-4xl">
            {editing ? "Edit product" : "Add product"}
          </h1>
        </div>
        <div className="flex gap-2.5">
          <Link href="/admin/products" className="btn btn-outline !px-5 !py-2.5 !text-xs">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || uploading}
            className="btn btn-primary !px-5 !py-2.5 !text-xs"
          >
            {saving ? "Saving…" : editing ? "Save changes" : "Create product"}
          </button>
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-clay/30 bg-clay/10 px-4 py-3 text-sm text-clay-dark"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="card-soft space-y-5 p-5 sm:p-6">
            <h2 className="display-title text-2xl">Basics</h2>

            <div>
              <label htmlFor="name" className="field-label">
                Name
              </label>
              <input
                id="name"
                required
                minLength={2}
                maxLength={120}
                value={name}
                onChange={(event) => handleNameChange(event.target.value)}
                className="field"
                placeholder="Amara Satin Slip Dress"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="slug" className="field-label">
                  URL slug
                </label>
                <input
                  id="slug"
                  required
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setSlug(event.target.value.toLowerCase());
                  }}
                  className="field"
                  placeholder="amara-satin-slip-dress"
                />
                <p className="mt-1.5 text-xs text-muted">
                  Product page: /product/{slug || "your-slug"}
                </p>
              </div>
              <div>
                <label htmlFor="category" className="field-label">
                  Category
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value as (typeof CATEGORY_SLUGS)[number])
                  }
                  className="field"
                >
                  {CATEGORY_SLUGS.map((slugValue) => (
                    <option key={slugValue} value={slugValue}>
                      {CATEGORY_LABELS[slugValue]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="description" className="field-label">
                Description
              </label>
              <textarea
                id="description"
                required
                minLength={20}
                maxLength={3000}
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="field resize-y"
                placeholder="Tell customers what makes this piece special."
              />
            </div>

            <div>
              <label htmlFor="details" className="field-label">
                Details <span className="normal-case tracking-normal">(one per line)</span>
              </label>
              <textarea
                id="details"
                rows={5}
                value={detailsText}
                onChange={(event) => setDetailsText(event.target.value)}
                className="field resize-y"
                placeholder={"Bias-cut satin\nFully lined\nDry clean only"}
              />
            </div>
          </section>

          <section className="card-soft p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="display-title text-2xl">Photos</h2>
              <span className="text-xs text-muted">
                {images.length} / {MAX_IMAGES}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              The first photo is the cover. Upload a file (JPG, PNG, WebP, AVIF, GIF; max
              6 MB) or paste an image link.
            </p>

            {images.length > 0 ? (
              <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((image, index) => (
                  <li
                    key={image}
                    className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-line bg-cream"
                  >
                    <Image
                      src={image}
                      alt=""
                      fill
                      unoptimized
                      sizes="180px"
                      className="object-cover object-[center_35%]"
                    />
                    {index === 0 ? (
                      <span className="status-pill absolute left-2 top-2 bg-ink text-paper">
                        Cover
                      </span>
                    ) : null}
                    <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-ink/80 to-transparent p-2 pt-6">
                      {index > 0 ? (
                        <button
                          type="button"
                          onClick={() => moveToCover(index)}
                          className="inline-flex items-center gap-1 rounded-full bg-paper/95 px-2.5 py-1.5 text-[10px] font-semibold text-ink hover:bg-paper"
                        >
                          <Star className="size-3" />
                          Make cover
                        </button>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        onClick={() => setImages((current) => current.filter((_, i) => i !== index))}
                        aria-label={`Remove photo ${index + 1}`}
                        className="inline-flex items-center rounded-full bg-paper/95 p-1.5 text-clay-dark hover:bg-paper"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-cream/50 px-4 py-10 text-center">
                <ImagePlus className="size-7 text-muted" strokeWidth={1.5} />
                <p className="mt-2 text-sm text-muted">No photos yet.</p>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <input
                ref={fileInputRef}
                id="photo-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void handleUpload(file);
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || images.length >= MAX_IMAGES}
                className="btn btn-outline !px-5 !py-2.5 !text-xs"
              >
                <Upload className="size-3.5" />
                {uploading ? "Uploading…" : "Upload photo"}
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <label htmlFor="imageUrl" className="sr-only">
                Image link
              </label>
              <input
                id="imageUrl"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                className="field flex-1"
                placeholder="/images/photo.jpg or https://…"
              />
              <button
                type="button"
                onClick={() => {
                  addImage(imageUrl);
                  setImageUrl("");
                }}
                disabled={!imageUrl.trim() || images.length >= MAX_IMAGES}
                className="btn btn-outline !px-5 !py-2.5 !text-xs"
              >
                <Link2 className="size-3.5" />
                Add link
              </button>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="card-soft space-y-5 p-5 sm:p-6">
            <h2 className="display-title text-2xl">Price and stock</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="price" className="field-label">
                  Price (USD)
                </label>
                <input
                  id="price"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="1"
                  required
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  className="field"
                  placeholder="148.00"
                />
              </div>
              <div>
                <label htmlFor="compareAtPrice" className="field-label">
                  Compare at (optional)
                </label>
                <input
                  id="compareAtPrice"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="1"
                  value={compareAtPrice}
                  onChange={(event) => setCompareAtPrice(event.target.value)}
                  className="field"
                  placeholder="178.00"
                />
              </div>
            </div>

            <div>
              <label htmlFor="stock" className="field-label">
                Stock
              </label>
              <input
                id="stock"
                type="number"
                inputMode="numeric"
                step="1"
                min="0"
                required
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                className="field"
                placeholder="10"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <label htmlFor="colors" className="field-label">
                  Colours <span className="normal-case tracking-normal">(comma separated)</span>
                </label>
                <input
                  id="colors"
                  required
                  value={colorsText}
                  onChange={(event) => setColorsText(event.target.value)}
                  className="field"
                  placeholder="Sage, Blush"
                />
              </div>
              <div>
                <label htmlFor="sizes" className="field-label">
                  Sizes <span className="normal-case tracking-normal">(comma separated)</span>
                </label>
                <input
                  id="sizes"
                  required
                  value={sizesText}
                  onChange={(event) => setSizesText(event.target.value)}
                  className="field"
                  placeholder="XS, S, M, L, XL"
                />
              </div>
            </div>

            <div>
              <label htmlFor="badge" className="field-label">
                Badge <span className="normal-case tracking-normal">(optional)</span>
              </label>
              <input
                id="badge"
                maxLength={40}
                value={badge}
                onChange={(event) => setBadge(event.target.value)}
                className="field"
                placeholder="New, Bestseller, Editor's pick"
              />
            </div>
          </section>

          <section className="card-soft space-y-3 p-5 sm:p-6">
            <h2 className="display-title text-2xl">Visibility</h2>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3.5">
              <input
                type="checkbox"
                checked={active}
                onChange={(event) => setActive(event.target.checked)}
                className="mt-0.5 size-4 accent-[#b05d43]"
              />
              <span>
                <span className="block text-sm font-semibold">Live on the store</span>
                <span className="mt-0.5 block text-xs text-muted">
                  Turn off to hide this product from customers.
                </span>
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3.5">
              <input
                type="checkbox"
                checked={featured}
                onChange={(event) => setFeatured(event.target.checked)}
                className="mt-0.5 size-4 accent-[#b05d43]"
              />
              <span>
                <span className="block text-sm font-semibold">Featured on the home page</span>
                <span className="mt-0.5 block text-xs text-muted">
                  Shows in the &ldquo;Pieces we reach for&rdquo; grid.
                </span>
              </span>
            </label>
          </section>

          <button
            type="submit"
            disabled={saving || uploading}
            className="btn btn-primary hidden w-full lg:inline-flex"
          >
            {saving ? "Saving…" : editing ? "Save changes" : "Create product"}
          </button>
        </div>
      </div>
    </form>
  );
}
