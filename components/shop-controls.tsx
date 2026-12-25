"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CATEGORY_LABELS, CATEGORY_SLUGS, SORT_OPTIONS, type SortValue } from "@/lib/catalog";

interface ShopControlsProps {
  category: string | null;
  sale: boolean;
  sort: SortValue;
}

function buildHref(options: { category?: string | null; sale?: boolean; sort?: string | null }) {
  const params = new URLSearchParams();
  if (options.category) params.set("category", options.category);
  if (options.sale) params.set("sale", "1");
  if (options.sort && options.sort !== "featured") params.set("sort", options.sort);
  const query = params.toString();
  return query ? `/shop?${query}` : "/shop";
}

function pillClass(active: boolean): string {
  return `whitespace-nowrap rounded-full border px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors ${
    active
      ? "border-ink bg-ink text-paper"
      : "border-line bg-white text-ink hover:border-ink"
  }`;
}

export function ShopControls({ category, sale, sort }: ShopControlsProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-4 border-y border-line py-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        <Link href={buildHref({ sort, sale })} className={pillClass(!category && !sale)}>
          All pieces
        </Link>
        {CATEGORY_SLUGS.map((slug) => (
          <Link
            key={slug}
            href={buildHref({ category: slug, sort, sale })}
            className={pillClass(category === slug && !sale)}
          >
            {CATEGORY_LABELS[slug]}
          </Link>
        ))}
        <Link
          href={buildHref({ category, sort, sale: !sale })}
          className={`whitespace-nowrap rounded-full border px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors ${
            sale
              ? "border-clay bg-clay text-white"
              : "border-clay/40 bg-white text-clay hover:border-clay"
          }`}
        >
          On sale
        </Link>
      </div>

      <label className="flex items-center gap-3 text-sm">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
          Sort
        </span>
        <select
          value={sort}
          onChange={(event) => {
            const next = event.target.value;
            router.push(buildHref({ category, sale, sort: next }), { scroll: false });
          }}
          className="field !w-auto !py-2 !text-sm"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
