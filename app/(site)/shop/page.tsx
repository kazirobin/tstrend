import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { ShopControls } from "@/components/shop-controls";
import {
  CATEGORY_LABELS,
  isCategory,
  isSortValue,
  type Category,
  type SortValue,
} from "@/lib/catalog";
import { listProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop all pieces",
  description: "Shop dresses, knitwear, outerwear, tops, and bottoms from TS Trend Collection.",
};

interface ShopPageProps {
  searchParams: Promise<{ category?: string; sale?: string; sort?: string }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const category: Category | null = isCategory(params.category) ? params.category : null;
  const sale = params.sale === "1";
  const sort: SortValue = isSortValue(params.sort) ? params.sort : "featured";

  const products = listProducts({ category, sale, sort });

  const heading = sale
    ? "The sale edit"
    : category
      ? CATEGORY_LABELS[category]
      : "The collection";

  const intro = sale
    ? "Loved pieces at a softer price, while stock lasts."
    : category
      ? `Our ${CATEGORY_LABELS[category].toLowerCase()} in warm neutrals, made in small runs.`
      : "Satin slips, soft knits, and easy tailoring in a quiet palette of cream, clay, and olive.";

  return (
    <div className="container-x py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{sale ? "Sale" : category ? CATEGORY_LABELS[category] : "Shop"}</span>
      </nav>

      <div className="mt-5 max-w-2xl">
        <h1 className="display-title text-4xl sm:text-5xl">{heading}</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{intro}</p>
      </div>

      <div className="mt-8">
        <ShopControls category={category} sale={sale} sort={sort} />
      </div>

      <p className="mt-5 text-xs font-medium uppercase tracking-[0.14em] text-muted">
        {products.length} {products.length === 1 ? "piece" : "pieces"}
      </p>

      {products.length === 0 ? (
        <div className="mt-10 rounded-[1.4rem] border border-dashed border-line bg-cream/60 px-6 py-16 text-center">
          <h2 className="display-title text-3xl">Nothing here yet</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm text-muted">
            There are no pieces in this selection right now. Try another category or
            view the full collection.
          </p>
          <Link href="/shop" className="btn btn-primary mt-6">
            View all pieces
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 4} />
          ))}
        </div>
      )}
    </div>
  );
}
