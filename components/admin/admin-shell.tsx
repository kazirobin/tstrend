"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingBag,
} from "lucide-react";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package, exact: false },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, exact: false },
];

function isActive(pathname: string, href: string, exact: boolean): boolean {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      // Sign out locally even if the request fails.
    }
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-cream/50 lg:flex">
      <aside className="flex flex-col bg-ink text-paper lg:fixed lg:inset-y-0 lg:w-64">
        <div className="flex items-center justify-between px-5 py-5 lg:block lg:px-6 lg:py-7">
          <div>
            <Link href="/admin" className="flex items-center gap-2.5">
              <Image
                src="/logo.webp"
                alt=""
                width={800}
                height={652}
                className="h-10 w-auto shrink-0"
              />
              <span className="display-title text-xl font-semibold leading-[0.95] tracking-[0.03em]">
                TS Trend<span className="block"> Collection</span>
              </span>
            </Link>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.22em] text-sand">
              Store studio
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-2 rounded-full border border-paper/25 px-3.5 py-2 text-xs font-semibold text-paper/85 transition-colors hover:border-paper/60 hover:text-paper lg:hidden"
          >
            <LogOut className="size-3.5" />
            {loggingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>

        <nav
          aria-label="Admin menu"
          className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-4 lg:flex-1 lg:flex-col lg:gap-1 lg:px-4 lg:pb-0"
        >
          {NAV.map((item) => {
            const active = isActive(pathname, item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium transition-colors lg:rounded-xl ${
                  active
                    ? "bg-paper text-ink"
                    : "text-paper/70 hover:bg-paper/10 hover:text-paper"
                }`}
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium text-paper/70 transition-colors hover:bg-paper/10 hover:text-paper lg:mt-4 lg:rounded-xl lg:border-t lg:border-paper/15 lg:pt-5"
          >
            <ExternalLink className="size-4" />
            View store
          </Link>
        </nav>

        <div className="hidden px-4 pb-6 lg:block">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium text-paper/70 transition-colors hover:bg-paper/10 hover:text-paper"
          >
            <LogOut className="size-4" />
            {loggingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1 lg:pl-64">
        <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:py-10">{children}</div>
      </div>
    </div>
  );
}
