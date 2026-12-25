import Link from "next/link";
import { AlertTriangle, ArrowRight, Package, ShoppingBag, Wallet } from "lucide-react";
import { OrderStatusPill } from "@/components/order-status-pill";
import { formatDateTime, formatMoney } from "@/lib/catalog";
import { getDashboardData } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function AdminDashboardPage() {
  const data = getDashboardData();

  const stats = [
    {
      label: "Revenue",
      value: formatMoney(data.revenue),
      hint: `${data.orderCount} ${data.orderCount === 1 ? "order" : "orders"} (not cancelled)`,
      icon: Wallet,
    },
    {
      label: "Orders",
      value: String(data.orderCount),
      hint: "All active orders",
      icon: ShoppingBag,
    },
    {
      label: "Products",
      value: `${data.activeProductCount} / ${data.productCount}`,
      hint: "Active / total",
      icon: Package,
    },
    {
      label: "Low stock",
      value: String(data.lowStock.length),
      hint: "Active pieces with 5 or fewer",
      icon: AlertTriangle,
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Overview</p>
          <h1 className="display-title mt-2 text-4xl">Welcome back</h1>
          <p className="mt-2 text-sm text-muted">
            A quick look at your store today.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/admin/products/new" className="btn btn-primary !px-5 !py-2.5 !text-xs">
            Add product
          </Link>
          <Link href="/admin/orders" className="btn btn-outline !px-5 !py-2.5 !text-xs">
            View orders
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card-soft p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
                {stat.label}
              </p>
              <span className="flex size-9 items-center justify-center rounded-full bg-cream text-clay">
                <stat.icon className="size-4" strokeWidth={1.7} />
              </span>
            </div>
            <p className="display-title mt-3 text-3xl sm:text-4xl">{stat.value}</p>
            <p className="mt-1.5 text-xs text-muted">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="card-soft overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
            <h2 className="display-title text-2xl">Recent orders</h2>
            <Link href="/admin/orders" className="link-line text-xs font-semibold">
              All orders
            </Link>
          </div>

          {data.recentOrders.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-muted">
              No orders yet. Orders from the store will show up here.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {data.recentOrders.map((order) => (
                <li key={order.id}>
                  <Link
                    href="/admin/orders"
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-cream/50 sm:px-6"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{order.orderNumber}</p>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {order.customer.fullName} · {formatDateTime(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold">{formatMoney(order.total)}</span>
                      <OrderStatusPill status={order.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card-soft overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
            <h2 className="display-title text-2xl">Low stock</h2>
            <Link href="/admin/products" className="link-line text-xs font-semibold">
              Products
            </Link>
          </div>

          {data.lowStock.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-muted">
              Every active piece has more than 5 in stock.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {data.lowStock.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-cream/50 sm:px-6"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{product.name}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatMoney(product.price)}
                      </p>
                    </div>
                    <span
                      className={`status-pill ${
                        product.stock === 0
                          ? "bg-clay/10 text-clay-dark"
                          : "bg-sand text-ink"
                      }`}
                    >
                      {product.stock === 0 ? "Sold out" : `${product.stock} left`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink px-6 py-5 text-paper">
        <p className="text-sm text-paper/80">
          Payment is set to cash on delivery and bank transfer. No card gateway is connected yet.
        </p>
        <Link
          href="/admin/products/new"
          className="link-line flex items-center gap-1.5 text-sm font-semibold"
        >
          Add a new piece
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
