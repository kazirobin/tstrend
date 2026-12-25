import Image from "next/image";
import Link from "next/link";
import { ArrowRight, RotateCcw, Truck, Wallet } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import {
  formatMoney,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FLAT_RATE,
} from "@/lib/catalog";
import { listProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

const CATEGORY_TILES = [
  { href: "/shop?category=dresses", label: "Dresses", image: "/images/amara.jpg" },
  { href: "/shop?category=knitwear", label: "Knitwear", image: "/images/margot-1.jpg" },
  { href: "/shop?category=outerwear", label: "Outerwear", image: "/images/ines.jpg" },
  { href: "/shop?category=tops", label: "Tops", image: "/images/elodie.jpg" },
  { href: "/shop?category=bottoms", label: "Bottoms", image: "/images/sienna-2.jpg" },
];

const TRUST_ITEMS = [
  {
    icon: Truck,
    title: "Free shipping over $150",
    text: `Flat ${formatMoney(SHIPPING_FLAT_RATE)} below that.`,
  },
  {
    icon: RotateCcw,
    title: "30-day returns",
    text: "Easy returns on unworn pieces.",
  },
  {
    icon: Wallet,
    title: "Pay your way",
    text: "Cash on delivery or bank transfer.",
  },
];

export default function HomePage() {
  const featured = listProducts({ featured: true, limit: 4 });
  const saleItems = listProducts({ sale: true, limit: 4 });

  return (
    <div>
      {/* Hero */}
      <section className="bg-cream">
        <div className="container-x grid items-center gap-10 py-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:py-16">
          <div className="animate-fade-up max-w-xl">
            <p className="eyebrow">The new season · Warm neutrals</p>
            <h1 className="display-title mt-5 text-[2.9rem] leading-[1.02] sm:text-6xl xl:text-7xl">
              Soft pieces for the woman who dresses for herself.
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted">
              Satin slips, easy knits, and clean tailoring in a quiet palette of cream,
              clay, and olive. Made in small runs so every piece feels special.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-primary">
                Shop the collection
                <ArrowRight className="size-4" />
              </Link>
              <Link href="/shop?category=dresses" className="btn btn-outline">
                Explore dresses
              </Link>
            </div>
            <p className="mt-6 text-xs text-muted">
              Free shipping on orders over {formatMoney(FREE_SHIPPING_THRESHOLD)}.
            </p>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.8rem] bg-sand sm:aspect-[5/5] lg:aspect-[4/4.6]">
              <Image
                src="/images/hero.jpg"
                alt="Woman in a flowing beige dress walking past sunlit architecture"
                fill
                unoptimized
                priority
                sizes="(min-width: 1024px) 52vw, 100vw"
                className="object-cover object-[center_30%]"
              />
            </div>
            <div className="absolute -bottom-5 left-5 hidden rounded-2xl border border-line bg-paper/95 px-5 py-3 shadow-sm backdrop-blur sm:block lg:left-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">
                Editor&apos;s pick
              </p>
              <p className="display-title mt-0.5 text-xl">Amara Satin Slip Dress</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-line bg-paper">
        <div className="container-x grid gap-6 py-8 sm:grid-cols-3 sm:py-10">
          {TRUST_ITEMS.map((item) => (
            <div key={item.title} className="flex items-start gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-cream text-clay">
                <item.icon className="size-5" strokeWidth={1.6} />
              </span>
              <div>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-x py-16 sm:py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Shop by category</p>
            <h2 className="display-title mt-2 text-4xl sm:text-5xl">Find your new favourite</h2>
          </div>
          <Link href="/shop" className="link-line hidden text-sm font-semibold sm:inline-block">
            View all
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORY_TILES.map((tile, index) => (
            <Link
              key={tile.href}
              href={tile.href}
              className={`group relative overflow-hidden rounded-[1.2rem] bg-cream ${
                index === 4 ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <div className="relative aspect-[4/5]">
                <Image
                  src={tile.image}
                  alt={tile.label}
                  fill
                  unoptimized
                  sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                  className="object-cover object-[center_30%] transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/5 to-transparent" />
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4 text-paper">
                <span className="display-title text-2xl">{tile.label}</span>
                <span className="flex size-8 items-center justify-center rounded-full bg-paper/15 transition-colors group-hover:bg-clay">
                  <ArrowRight className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="bg-cream/60 py-16 sm:py-20">
        <div className="container-x">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">The edit</p>
              <h2 className="display-title mt-2 text-4xl sm:text-5xl">Pieces we reach for</h2>
            </div>
            <Link href="/shop" className="link-line hidden text-sm font-semibold sm:inline-block">
              Shop all pieces
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
            {featured.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 2} />
            ))}
          </div>
        </div>
      </section>

      {/* Sale feature */}
      {saleItems.length > 0 ? (
        <section className="container-x py-16 sm:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="relative order-2 lg:order-1">
              <div className="relative aspect-[4/4.4] overflow-hidden rounded-[1.8rem] bg-cream">
                <Image
                  src="/images/camille.jpg"
                  alt="Woman in a flowing tiered terracotta maxi skirt"
                  fill
                  unoptimized
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover object-[center_30%]"
                />
              </div>
              <span className="status-pill absolute left-5 top-5 bg-clay text-white">
                Up to 30% off
              </span>
            </div>
            <div className="order-1 lg:order-2">
              <p className="eyebrow">The sale edit</p>
              <h2 className="display-title mt-3 text-4xl sm:text-5xl">
                End-of-season favourites, gently reduced.
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
                A small selection of loved pieces at a softer price. When they are
                gone, they are gone — we do not make more of these colours.
              </p>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {saleItems.map((product) => (
                  <li key={product.id}>
                    <Link
                      href={`/product/${product.slug}`}
                      className="group flex items-center justify-between gap-4 py-3.5"
                    >
                      <span className="text-sm font-semibold group-hover:text-clay">
                        {product.name}
                      </span>
                      <span className="text-sm">
                        <span className="font-semibold text-clay">
                          {formatMoney(product.price)}
                        </span>
                        {product.compareAtPrice ? (
                          <span className="ml-2 text-xs text-muted line-through">
                            {formatMoney(product.compareAtPrice)}
                          </span>
                        ) : null}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/shop?sale=1" className="btn btn-clay mt-8">
                Shop the sale
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* Story */}
      <section className="bg-ink text-paper">
        <div className="container-x grid items-center gap-10 py-16 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.8rem] bg-ink/40 lg:aspect-[4/3.4]">
            <Image
              src="/images/story.jpg"
              alt="Woman in a beige cardigan standing near a clothing rack"
              fill
              unoptimized
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-[center_30%]"
            />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-sand">
              Our story
            </p>
            <h2 className="display-title mt-4 text-4xl sm:text-5xl">
              Fewer pieces. Better pieces.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-paper/75">
              TS Trend Collection began with a simple idea: a small wardrobe of warm, wearable
              pieces should be enough. We choose soft fabrics, calm colours, and
              shapes that feel good from morning to evening.
            </p>
            <Link
              href="/about"
              className="btn mt-8 border border-paper/40 text-paper hover:bg-paper hover:text-ink"
            >
              Read our story
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="container-x py-16 text-center sm:py-24">
        <p className="eyebrow">Ready when you are</p>
        <h2 className="display-title mx-auto mt-3 max-w-2xl text-4xl sm:text-5xl">
          Your next favourite piece is waiting.
        </h2>
        <Link href="/shop" className="btn btn-primary mt-8">
          Shop all pieces
          <ArrowRight className="size-4" />
        </Link>
      </section>
    </div>
  );
}
