import Image from "next/image";
import Link from "next/link";
import { formatMoney } from "@/lib/catalog";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const onSale =
    product.compareAtPrice !== null && product.compareAtPrice > product.price;
  const discount = onSale
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : 0;
  const cover = product.images[0];
  const hoverImage = product.images[1];
  const soldOut = product.stock <= 0;
  const label = soldOut ? "Sold out" : product.badge ?? (onSale ? "Sale" : null);

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.1rem] bg-cream">
        {cover ? (
          <Image
            src={cover}
            alt={product.name}
            fill
            unoptimized
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className={`object-cover object-[center_35%] transition-all duration-700 ${
              hoverImage ? "group-hover:opacity-0" : "group-hover:scale-[1.04]"
            }`}
          />
        ) : null}
        {hoverImage ? (
          <Image
            src={hoverImage}
            alt=""
            fill
            unoptimized
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover object-[center_35%] opacity-0 transition-all duration-700 group-hover:scale-[1.03] group-hover:opacity-100"
          />
        ) : null}

        {label ? (
          <span
            className={`status-pill absolute left-3 top-3 ${
              soldOut
                ? "bg-white/90 text-muted"
                : label === "Sale"
                  ? "bg-clay text-white"
                  : "bg-paper/95 text-ink"
            }`}
          >
            {label}
            {onSale && !soldOut && discount > 0 ? ` −${discount}%` : ""}
          </span>
        ) : null}
      </div>

      <div className="mt-3.5 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold leading-snug text-ink group-hover:text-clay">
            {product.name}
          </h3>
          <p className="mt-1 text-xs text-muted">
            {product.colors.join(" · ")}
          </p>
        </div>
        <div className="shrink-0 text-right text-[15px]">
          <span className={onSale ? "font-semibold text-clay" : "font-semibold"}>
            {formatMoney(product.price)}
          </span>
          {onSale ? (
            <span className="ml-2 text-xs text-muted line-through">
              {formatMoney(product.compareAtPrice!)}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
