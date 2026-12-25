import Image from "next/image";
import Link from "next/link";
import { formatMoney, FREE_SHIPPING_THRESHOLD } from "@/lib/catalog";

const SHOP_LINKS = [
  { href: "/shop", label: "All pieces" },
  { href: "/shop?category=dresses", label: "Dresses" },
  { href: "/shop?category=knitwear", label: "Knitwear" },
  { href: "/shop?category=outerwear", label: "Outerwear" },
  { href: "/shop?sale=1", label: "Sale" },
];

const HELP_LINKS = [
  { href: "/shipping-returns", label: "Shipping and returns" },
  { href: "/order", label: "Find an order" },
  { href: "/about", label: "About TS Trend Collection" },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-cream">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Link href="/" className="inline-flex items-center gap-3">
            <Image
              src="/logo.webp"
              alt=""
              width={800}
              height={652}
              className="h-14 w-auto"
            />
            <span className="display-title text-2xl font-semibold tracking-[0.03em]">
              TS Trend Collection
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Modern womenswear in warm neutrals. Small runs, soft fabrics, and pieces
            made to be worn again and again.
          </p>
          <p className="mt-5 text-xs leading-relaxed text-muted">
            Free shipping on orders over {formatMoney(FREE_SHIPPING_THRESHOLD)}. Flat{" "}
            {formatMoney(950)} below that. Pay by cash on delivery or bank transfer.
          </p>
          <ul className="mt-5 space-y-1.5 text-xs text-muted">
            <li>
              <a href="mailto:hello@tstrendcollection.com" className="link-line hover:text-ink">
                hello@tstrendcollection.com
              </a>
            </li>
            <li>
              <a
                href="https://tstrendcollection.com"
                className="link-line hover:text-ink"
              >
                tstrendcollection.com
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="eyebrow">Shop</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {SHOP_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="link-line text-ink/80 hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="eyebrow">Help</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {HELP_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="link-line text-ink/80 hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-line/80">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} TS Trend Collection. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <span>Photos from Pexels</span>
            <Link href="/admin/login" className="link-line hover:text-ink">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
