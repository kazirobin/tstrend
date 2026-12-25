import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RotateCcw, Truck, Wallet } from "lucide-react";
import { AddToCart } from "@/components/add-to-cart";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import {
  CATEGORY_LABELS,
  formatMoney,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FLAT_RATE,
} from "@/lib/catalog";
import { getProductBySlug, listProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Piece not found" };
  return {
    title: product.name,
    description: product.description.slice(0, 155),
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const onSale =
    product.compareAtPrice !== null && product.compareAtPrice > product.price;
  const discount = onSale
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : 0;

  const related = listProducts({ category: product.category, limit: 4 })
    .filter((item) => item.id !== product.id)
    .slice(0, 3);
  const suggestions =
    related.length > 0 ? related : listProducts({ limit: 3 }).filter((item) => item.id !== product.id);

  const label = product.badge ?? (onSale ? "Sale" : null);

  return (
    <div className="container-x py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/shop" className="hover:text-ink">
          Shop
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/shop?category=${product.category}`} className="hover:text-ink">
          {CATEGORY_LABELS[product.category]}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductGallery images={product.images} name={product.name} label={label} />

        <div className="lg:pt-4">
          <p className="eyebrow">{CATEGORY_LABELS[product.category]}</p>
          <h1 className="display-title mt-2 text-4xl sm:text-5xl">{product.name}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-2xl font-semibold">{formatMoney(product.price)}</span>
            {onSale ? (
              <>
                <span className="text-base text-muted line-through">
                  {formatMoney(product.compareAtPrice!)}
                </span>
                <span className="status-pill bg-clay text-white">Save {discount}%</span>
              </>
            ) : null}
          </div>

          <p className="mt-5 text-[15px] leading-relaxed text-muted">{product.description}</p>

          <div className="mt-8">
            <AddToCart product={product} />
          </div>

          <div className="mt-9 grid gap-3 rounded-2xl bg-cream/70 p-5 text-sm sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <Truck className="mt-0.5 size-4 shrink-0 text-clay" />
              <span className="text-xs leading-relaxed text-muted">
                Free shipping over {formatMoney(FREE_SHIPPING_THRESHOLD)}, flat{" "}
                {formatMoney(SHIPPING_FLAT_RATE)} below.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <RotateCcw className="mt-0.5 size-4 shrink-0 text-clay" />
              <span className="text-xs leading-relaxed text-muted">
                30-day returns on unworn pieces.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <Wallet className="mt-0.5 size-4 shrink-0 text-clay" />
              <span className="text-xs leading-relaxed text-muted">
                Cash on delivery or bank transfer.
              </span>
            </div>
          </div>

          {product.details.length > 0 ? (
            <div className="mt-9">
              <h2 className="eyebrow">Details</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-ink/85">
                {product.details.map((detail, index) => (
                  <li key={index} className="flex gap-2.5">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-clay" />
                    <span className="leading-relaxed">{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      {suggestions.length > 0 ? (
        <section className="mt-20 border-t border-line pt-12 sm:mt-24">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Pairs well with</p>
              <h2 className="display-title mt-2 text-3xl sm:text-4xl">You may also like</h2>
            </div>
            <Link href="/shop" className="link-line hidden text-sm font-semibold sm:inline-block">
              Shop all
            </Link>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-3">
            {suggestions.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
