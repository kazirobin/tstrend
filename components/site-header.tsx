"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { formatMoney, FREE_SHIPPING_THRESHOLD } from "@/lib/catalog";

const NAV_LINKS = [
  { href: "/shop?sort=newest", label: "New in" },
  { href: "/shop?category=dresses", label: "Dresses" },
  { href: "/shop?category=knitwear", label: "Knitwear" },
  { href: "/shop?category=outerwear", label: "Outerwear" },
  { href: "/shop?sale=1", label: "Sale" },
];

function isActive(pathname: string, href: string): boolean {
  if (href.startsWith("/shop?")) return pathname === "/shop";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { count, ready } = useCart();
  // Remember which page the menu was opened on. The menu closes by itself
  // after the route changes.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath !== null && menuPath === pathname;

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-ink text-paper">
        <p className="container-x flex items-center justify-center gap-2 py-2.5 text-center text-[11px] font-medium uppercase tracking-[0.16em]">
          Free shipping over {formatMoney(FREE_SHIPPING_THRESHOLD)}
          <span className="hidden text-sand/70 sm:inline">·</span>
          <span className="hidden sm:inline">30-day easy returns</span>
        </p>
      </div>

      <div className="border-b border-line bg-paper/95 backdrop-blur">
        <div className="container-x relative flex h-16 items-center justify-between md:h-20">
          <button
            type="button"
            className="-ml-1 rounded-full p-2 text-ink md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuPath(menuOpen ? null : pathname)}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>

          <Link
            href="/"
            className="display-title absolute left-1/2 -translate-x-1/2 text-[1.9rem] font-semibold tracking-[0.04em] md:static md:left-auto md:translate-x-0 md:text-[2.1rem]"
          >
            Lunelle
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main menu">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`link-line text-[12px] font-semibold uppercase tracking-[0.16em] ${
                  link.label === "Sale" ? "text-clay" : "text-ink"
                }`}
                data-active={isActive(pathname, link.href)}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/about"
              className="link-line hidden text-[12px] font-semibold uppercase tracking-[0.16em] lg:inline-block"
              data-active={isActive(pathname, "/about")}
            >
              Our story
            </Link>
            <Link
              href="/cart"
              className="relative flex items-center gap-2 rounded-full border border-line bg-white/70 px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors hover:border-ink"
              aria-label={`Shopping bag, ${ready ? count : 0} items`}
            >
              <ShoppingBag className="size-4" />
              <span className="hidden sm:inline">Bag</span>
              <span className="flex size-5 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-paper">
                {ready ? count : 0}
              </span>
            </Link>
          </div>
        </div>

        {menuOpen ? (
          <nav className="border-t border-line bg-paper md:hidden" aria-label="Mobile menu">
            <div className="container-x flex flex-col py-3">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center justify-between border-b border-line/70 py-3.5 text-[13px] font-semibold uppercase tracking-[0.16em] last:border-b-0 ${
                    link.label === "Sale" ? "text-clay" : "text-ink"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/about"
                className="border-t border-line/70 py-3.5 text-[13px] font-semibold uppercase tracking-[0.16em] text-ink"
              >
                Our story
              </Link>
            </div>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
