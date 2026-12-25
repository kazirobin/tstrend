import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import {
  calculateShipping,
  FREE_SHIPPING_THRESHOLD,
  isCategory,
  isSortValue,
  MAX_ITEM_QUANTITY,
  SHIPPING_FLAT_RATE,
  type Category,
  type OrderStatus,
  type PaymentMethod,
  type SortValue,
} from "./catalog";
import type {
  DashboardData,
  Order,
  OrderCustomer,
  OrderItem,
  Product,
  ProductInput,
} from "./types";
import type { OrderInputSchema } from "./validation";

type DbGlobal = typeof globalThis & { __tstrendDb?: Database.Database };
const globalForDb = globalThis as DbGlobal;

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '[]',
  price INTEGER NOT NULL,
  compare_at_price INTEGER,
  images TEXT NOT NULL DEFAULT '[]',
  colors TEXT NOT NULL DEFAULT '[]',
  sizes TEXT NOT NULL DEFAULT '[]',
  badge TEXT,
  stock INTEGER NOT NULL DEFAULT 0,
  featured INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  country TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  payment_method TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  subtotal INTEGER NOT NULL,
  shipping INTEGER NOT NULL,
  total INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  price INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  size TEXT NOT NULL,
  color TEXT NOT NULL,
  image TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
`;

const SEED_PRODUCTS: ProductInput[] = [
  {
    slug: "amara-satin-slip-dress",
    name: "Amara Satin Slip Dress",
    category: "dresses",
    description:
      "A fluid, bias-cut slip dress in luminous champagne satin. Soft spaghetti straps and a gently draped neckline make it an easy choice for dinner, a wedding, or any evening that deserves a little shine.",
    details: [
      "Bias-cut satin with a soft, fluid drape",
      "Adjustable spaghetti straps",
      "Midi length: 128 cm in size S",
      "Fully lined",
      "Dry clean only",
    ],
    price: 14800,
    compareAtPrice: 17800,
    images: ["/images/amara.jpg"],
    colors: ["Champagne"],
    sizes: ["XS", "S", "M", "L", "XL"],
    badge: "Bestseller",
    stock: 14,
    featured: true,
    active: true,
  },
  {
    slug: "noa-satin-wrap-dress",
    name: "Noa Satin Wrap Dress",
    category: "dresses",
    description:
      "A flattering wrap silhouette in deep olive satin. The long sleeves, defined waist, and softly flowing midi skirt move beautifully from daytime plans to late evenings.",
    details: [
      "Wrap front with a self-tie waist",
      "Long sleeves with soft volume",
      "Midi length: 126 cm in size S",
      "Recycled satin blend",
      "Gentle hand wash",
    ],
    price: 12800,
    compareAtPrice: null,
    images: ["/images/noa.jpg"],
    colors: ["Olive"],
    sizes: ["XS", "S", "M", "L", "XL"],
    badge: "New",
    stock: 10,
    featured: true,
    active: true,
  },
  {
    slug: "ines-tailored-blazer",
    name: "Ines Tailored Blazer",
    category: "outerwear",
    description:
      "A longline blazer with clean shoulders and a relaxed, borrowed-from-him shape. Cut in a warm sand tone, it works over denim, tailoring, or a simple slip dress.",
    details: [
      "Longline, relaxed fit",
      "Notch lapel and single-button front",
      "Fully lined with a smooth inner finish",
      "Shell: 68% polyester, 29% viscose, 3% elastane",
      "Dry clean only",
    ],
    price: 16400,
    compareAtPrice: null,
    images: ["/images/ines.jpg"],
    colors: ["Sand"],
    sizes: ["XS", "S", "M", "L", "XL"],
    badge: "Editor's pick",
    stock: 12,
    featured: true,
    active: true,
  },
  {
    slug: "margot-ribbed-cardigan",
    name: "Margot Ribbed Cardigan",
    category: "knitwear",
    description:
      "A softly ribbed cardigan with a relaxed fit and pretty button front. Wear it buttoned as a light top or open as an easy layer over dresses and denim.",
    details: [
      "Fine rib knit with a soft hand feel",
      "Relaxed fit with dropped shoulders",
      "Natural shell-style buttons",
      "60% cotton, 40% recycled polyester",
      "Hand wash cold and dry flat",
    ],
    price: 11800,
    compareAtPrice: null,
    images: ["/images/margot-1.jpg", "/images/margot-2.jpg"],
    colors: ["Sage", "Blush"],
    sizes: ["XS", "S", "M", "L", "XL"],
    badge: "New",
    stock: 15,
    featured: true,
    active: true,
  },
  {
    slug: "lena-oversized-knit",
    name: "Lena Oversized Knit",
    category: "knitwear",
    description:
      "An oversized crew-neck knit in a warm oatmeal shade. Drop shoulders and a relaxed fit make it the layer you reach for on cool mornings and slow weekends.",
    details: [
      "Chunky rib-knit texture",
      "Relaxed, oversized fit",
      "Drop shoulder seams",
      "52% acrylic, 28% cotton, 20% wool",
      "Hand wash cold and dry flat",
    ],
    price: 9800,
    compareAtPrice: null,
    images: ["/images/lena-1.jpg", "/images/lena-2.jpg"],
    colors: ["Oatmeal"],
    sizes: ["XS", "S", "M", "L", "XL"],
    badge: null,
    stock: 18,
    featured: true,
    active: true,
  },
  {
    slug: "sienna-wide-leg-trousers",
    name: "Sienna Wide-Leg Trousers",
    category: "bottoms",
    description:
      "High-waisted trousers with a long, wide leg and an easy drape. The camel shade pairs with everything from soft knits to crisp shirting.",
    details: [
      "High-rise waist with a zip fly",
      "Wide leg with a soft press crease",
      "Inseam: 79 cm in size S",
      "Shell: 74% polyester, 22% viscose, 4% elastane",
      "Machine wash cold, hang to dry",
    ],
    price: 9600,
    compareAtPrice: null,
    images: ["/images/sienna-2.jpg", "/images/sienna-1.jpg"],
    colors: ["Camel"],
    sizes: ["XS", "S", "M", "L", "XL"],
    badge: null,
    stock: 16,
    featured: true,
    active: true,
  },
  {
    slug: "elodie-satin-tie-blouse",
    name: "Elodie Satin Tie Blouse",
    category: "tops",
    description:
      "A glossy satin blouse with a deep V neckline and slim ties at the front. The long sleeves and soft rose colour make it an effortless piece for evenings out.",
    details: [
      "Deep V neckline with front ties",
      "Long, slightly flared sleeves",
      "Relaxed fit",
      "Satin: 97% polyester, 3% elastane",
      "Hand wash cold and hang to dry",
    ],
    price: 8200,
    compareAtPrice: 9800,
    images: ["/images/elodie.jpg"],
    colors: ["Rose"],
    sizes: ["XS", "S", "M", "L", "XL"],
    badge: "Sale",
    stock: 20,
    featured: false,
    active: true,
  },
  {
    slug: "camille-tiered-maxi-skirt",
    name: "Camille Tiered Maxi Skirt",
    category: "bottoms",
    description:
      "A romantic tiered maxi skirt with a gathered waist and a soft, airy sweep. In sun-warmed terracotta, it is made for long lunches, city breaks, and golden-hour photos.",
    details: [
      "Three gathered tiers",
      "Elasticated back waistband",
      "Maxi length: 95 cm in size S",
      "Lightweight cotton blend",
      "Machine wash cold on a gentle cycle",
    ],
    price: 8800,
    compareAtPrice: 10800,
    images: ["/images/camille.jpg"],
    colors: ["Terracotta"],
    sizes: ["XS", "S", "M", "L", "XL"],
    badge: "Sale",
    stock: 9,
    featured: false,
    active: true,
  },
];

interface ProductRow {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  details: string;
  price: number;
  compare_at_price: number | null;
  images: string;
  colors: string;
  sizes: string;
  badge: string | null;
  stock: number;
  featured: number;
  active: number;
  created_at: string;
}

interface OrderRow {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address: string;
  city: string;
  postal_code: string;
  country: string;
  note: string;
  payment_method: PaymentMethod;
  status: OrderStatus;
  subtotal: number;
  shipping: number;
  total: number;
  created_at: string;
}

interface OrderItemRow {
  id: number;
  order_id: number;
  product_id: number | null;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  image: string;
}

export class StoreError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "StoreError";
    this.status = status;
  }
}

function parseStringArray(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

function productFromRow(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: (isCategory(row.category) ? row.category : "tops") as Category,
    description: row.description,
    details: parseStringArray(row.details),
    price: row.price,
    compareAtPrice: row.compare_at_price,
    images: parseStringArray(row.images),
    colors: parseStringArray(row.colors),
    sizes: parseStringArray(row.sizes),
    badge: row.badge,
    stock: row.stock,
    featured: Boolean(row.featured),
    active: Boolean(row.active),
    createdAt: row.created_at,
  };
}

function orderItemFromRow(row: OrderItemRow): OrderItem {
  return {
    id: row.id,
    orderId: row.order_id,
    productId: row.product_id,
    name: row.name,
    slug: row.slug,
    price: row.price,
    quantity: row.quantity,
    size: row.size,
    color: row.color,
    image: row.image,
  };
}

function orderFromRows(order: OrderRow, items: OrderItemRow[]): Order {
  return {
    id: order.id,
    orderNumber: order.order_number,
    customer: {
      fullName: order.customer_name,
      email: order.customer_email,
      phone: order.customer_phone,
      address: order.address,
      city: order.city,
      postalCode: order.postal_code,
      country: order.country,
      note: order.note,
    },
    paymentMethod: order.payment_method,
    status: order.status,
    subtotal: order.subtotal,
    shipping: order.shipping,
    total: order.total,
    createdAt: order.created_at,
    items: items.map(orderItemFromRow),
  };
}

function seedIfNeeded(db: Database.Database): void {
  const seeded = db.prepare("SELECT value FROM settings WHERE key = 'seeded'").get();
  if (seeded) return;

  const insertProduct = db.prepare(`
    INSERT INTO products (
      slug, name, category, description, details, price, compare_at_price,
      images, colors, sizes, badge, stock, featured, active, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seed = db.transaction(() => {
    const now = Date.now();
    SEED_PRODUCTS.forEach((product, index) => {
      insertProduct.run(
        product.slug,
        product.name,
        product.category,
        product.description,
        JSON.stringify(product.details),
        product.price,
        product.compareAtPrice,
        JSON.stringify(product.images),
        JSON.stringify(product.colors),
        JSON.stringify(product.sizes),
        product.badge,
        product.stock,
        product.featured ? 1 : 0,
        product.active ? 1 : 0,
        new Date(now - index * 86_400_000).toISOString(),
      );
    });
    db.prepare("INSERT INTO settings (key, value) VALUES ('seeded', '1')").run();
  });

  seed();
}

function openDatabase(): Database.Database {
  const configuredPath = process.env.DATABASE_PATH;
  const dbPath = configuredPath
    ? path.resolve(/* turbopackIgnore: true */ process.cwd(), configuredPath)
    : path.join(process.cwd(), "data", "tstrend.db");

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SCHEMA_SQL);
  seedIfNeeded(db);
  return db;
}

export function getDb(): Database.Database {
  if (!globalForDb.__tstrendDb) {
    globalForDb.__tstrendDb = openDatabase();
  }
  return globalForDb.__tstrendDb;
}

export interface ProductQuery {
  includeInactive?: boolean;
  category?: string | null;
  sale?: boolean;
  featured?: boolean;
  sort?: string | null;
  limit?: number;
}

const SORT_SQL: Record<SortValue, string> = {
  featured: "featured DESC, created_at DESC",
  newest: "created_at DESC",
  "price-asc": "price ASC, name ASC",
  "price-desc": "price DESC, name ASC",
};

export function listProducts(options: ProductQuery = {}): Product[] {
  const where: string[] = [];
  const params: (string | number)[] = [];

  if (!options.includeInactive) where.push("active = 1");
  if (isCategory(options.category)) {
    where.push("category = ?");
    params.push(options.category);
  }
  if (options.sale) where.push("compare_at_price IS NOT NULL AND compare_at_price > price");
  if (options.featured) where.push("featured = 1");

  const sort: SortValue = isSortValue(options.sort) ? options.sort : "featured";
  let sql = "SELECT * FROM products";
  if (where.length > 0) sql += ` WHERE ${where.join(" AND ")}`;
  sql += ` ORDER BY ${SORT_SQL[sort]}`;

  if (options.limit && options.limit > 0) {
    sql += " LIMIT ?";
    params.push(Math.floor(options.limit));
  }

  const rows = getDb().prepare(sql).all(...params) as ProductRow[];
  return rows.map(productFromRow);
}

export function getProductById(id: number): Product | null {
  const row = getDb().prepare("SELECT * FROM products WHERE id = ?").get(id) as
    | ProductRow
    | undefined;
  return row ? productFromRow(row) : null;
}

export function getProductBySlug(slug: string, includeInactive = false): Product | null {
  const sql = includeInactive
    ? "SELECT * FROM products WHERE slug = ?"
    : "SELECT * FROM products WHERE slug = ? AND active = 1";
  const row = getDb().prepare(sql).get(slug) as ProductRow | undefined;
  return row ? productFromRow(row) : null;
}

export function createProduct(input: ProductInput): Product {
  const now = new Date().toISOString();
  const info = getDb()
    .prepare(
      `INSERT INTO products (
        slug, name, category, description, details, price, compare_at_price,
        images, colors, sizes, badge, stock, featured, active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.slug,
      input.name,
      input.category,
      input.description,
      JSON.stringify(input.details),
      input.price,
      input.compareAtPrice,
      JSON.stringify(input.images),
      JSON.stringify(input.colors),
      JSON.stringify(input.sizes),
      input.badge,
      input.stock,
      input.featured ? 1 : 0,
      input.active ? 1 : 0,
      now,
    );

  const product = getProductById(Number(info.lastInsertRowid));
  if (!product) throw new StoreError("The product could not be loaded after saving.", 500);
  return product;
}

export function updateProduct(id: number, input: ProductInput): Product | null {
  const existing = getProductById(id);
  if (!existing) return null;

  getDb()
    .prepare(
      `UPDATE products SET
        slug = ?, name = ?, category = ?, description = ?, details = ?, price = ?,
        compare_at_price = ?, images = ?, colors = ?, sizes = ?, badge = ?, stock = ?,
        featured = ?, active = ?
      WHERE id = ?`,
    )
    .run(
      input.slug,
      input.name,
      input.category,
      input.description,
      JSON.stringify(input.details),
      input.price,
      input.compareAtPrice,
      JSON.stringify(input.images),
      JSON.stringify(input.colors),
      JSON.stringify(input.sizes),
      input.badge,
      input.stock,
      input.featured ? 1 : 0,
      input.active ? 1 : 0,
      id,
    );

  return getProductById(id);
}

export function deleteProduct(id: number): boolean {
  const info = getDb().prepare("DELETE FROM products WHERE id = ?").run(id);
  return info.changes > 0;
}

export function getOrderById(orderId: number): Order | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as
    | OrderRow
    | undefined;
  if (!row) return null;
  const items = db
    .prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id")
    .all(orderId) as OrderItemRow[];
  return orderFromRows(row, items);
}

export function getOrderByNumber(orderNumber: string): Order | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM orders WHERE order_number = ?").get(orderNumber) as
    | OrderRow
    | undefined;
  if (!row) return null;
  const items = db
    .prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id")
    .all(row.id) as OrderItemRow[];
  return orderFromRows(row, items);
}

export function listOrders(): Order[] {
  const db = getDb();
  const orderRows = db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all() as OrderRow[];
  if (orderRows.length === 0) return [];

  const itemRows = db
    .prepare(
      `SELECT oi.* FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       ORDER BY o.created_at DESC, oi.id ASC`,
    )
    .all() as OrderItemRow[];

  const grouped = new Map<number, OrderItemRow[]>();
  for (const item of itemRows) {
    const list = grouped.get(item.order_id);
    if (list) list.push(item);
    else grouped.set(item.order_id, [item]);
  }

  return orderRows.map((order) => orderFromRows(order, grouped.get(order.id) ?? []));
}

function generateOrderNumber(db: Database.Database): string {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidate = `TS-${randomBytes(5).toString("hex").toUpperCase()}`;
    const exists = db.prepare("SELECT 1 FROM orders WHERE order_number = ?").get(candidate);
    if (!exists) return candidate;
  }
  throw new StoreError("Could not create an order number. Please try again.", 500);
}

export function createOrder(input: OrderInputSchema): Order {
  const db = getDb();

  const placeOrder = db.transaction((): Order => {
    const productCache = new Map<number, Product>();
    const merged = new Map<
      string,
      { product: Product; quantity: number; size: string; color: string }
    >();

    for (const item of input.items) {
      let product = productCache.get(item.productId);
      if (!product) {
        const row = db.prepare("SELECT * FROM products WHERE id = ?").get(item.productId) as
          | ProductRow
          | undefined;
        if (!row) {
          throw new StoreError("One of the pieces in your bag is no longer available.", 409);
        }
        product = productFromRow(row);
        productCache.set(item.productId, product);
      }

      if (!product.active) {
        throw new StoreError(`${product.name} is no longer available. Please update your bag.`, 409);
      }
      if (!product.sizes.includes(item.size) || !product.colors.includes(item.color)) {
        throw new StoreError(
          `Please choose a valid size and colour for ${product.name}.`,
          400,
        );
      }

      const key = `${item.productId}|${item.size}|${item.color}`;
      const existing = merged.get(key);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        merged.set(key, {
          product,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        });
      }
    }

    const lines = [...merged.values()];
    let subtotal = 0;

    for (const line of lines) {
      if (line.quantity > MAX_ITEM_QUANTITY) {
        throw new StoreError(
          `You can order up to ${MAX_ITEM_QUANTITY} of ${line.product.name} in one order.`,
          400,
        );
      }
      if (line.product.stock < line.quantity) {
        throw new StoreError(
          line.product.stock === 0
            ? `${line.product.name} just sold out. Please update your bag.`
            : `Only ${line.product.stock} left of ${line.product.name}. Please update your bag.`,
          409,
        );
      }
      subtotal += line.product.price * line.quantity;
    }

    const shipping = calculateShipping(subtotal);
    const total = subtotal + shipping;
    const orderNumber = generateOrderNumber(db);
    const createdAt = new Date().toISOString();
    const customer: OrderCustomer = input.customer;

    const orderInfo = db
      .prepare(
        `INSERT INTO orders (
          order_number, customer_name, customer_email, customer_phone, address, city,
          postal_code, country, note, payment_method, status, subtotal, shipping, total, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?)`,
      )
      .run(
        orderNumber,
        customer.fullName,
        customer.email,
        customer.phone,
        customer.address,
        customer.city,
        customer.postalCode,
        customer.country,
        customer.note,
        input.paymentMethod,
        subtotal,
        shipping,
        total,
        createdAt,
      );

    const orderId = Number(orderInfo.lastInsertRowid);
    const insertItem = db.prepare(
      `INSERT INTO order_items (
        order_id, product_id, name, slug, price, quantity, size, color, image
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const decrementStock = db.prepare(
      "UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?",
    );

    for (const line of lines) {
      insertItem.run(
        orderId,
        line.product.id,
        line.product.name,
        line.product.slug,
        line.product.price,
        line.quantity,
        line.size,
        line.color,
        line.product.images[0] ?? "",
      );
      const stockUpdate = decrementStock.run(line.quantity, line.product.id, line.quantity);
      if (stockUpdate.changes !== 1) {
        throw new StoreError(
          `${line.product.name} just sold out. Please update your bag.`,
          409,
        );
      }
    }

    const created = getOrderById(orderId);
    if (!created) throw new StoreError("The order could not be loaded after saving.", 500);
    return created;
  });

  return placeOrder();
}

export function updateOrderStatus(orderId: number, status: OrderStatus): Order {
  const db = getDb();

  const applyStatus = db.transaction((): Order => {
    const existing = getOrderById(orderId);
    if (!existing) throw new StoreError("Order not found.", 404);
    if (existing.status === status) return existing;

    const restock = db.prepare("UPDATE products SET stock = stock + ? WHERE id = ?");
    const reserve = db.prepare(
      "UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?",
    );

    if (status === "cancelled") {
      for (const item of existing.items) {
        if (item.productId !== null) restock.run(item.quantity, item.productId);
      }
    } else if (existing.status === "cancelled") {
      for (const item of existing.items) {
        if (item.productId === null) continue;
        const row = db.prepare("SELECT * FROM products WHERE id = ?").get(item.productId) as
          | ProductRow
          | undefined;
        if (!row) {
          throw new StoreError(
            `Cannot reopen this order because ${item.name} was deleted from the store.`,
            409,
          );
        }
        if (row.stock < item.quantity) {
          throw new StoreError(
            `Cannot reopen this order. ${row.name} has only ${row.stock} left in stock.`,
            409,
          );
        }
        const result = reserve.run(item.quantity, item.productId, item.quantity);
        if (result.changes !== 1) {
          throw new StoreError(`Not enough stock to reopen this order for ${row.name}.`, 409);
        }
      }
    }

    db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, orderId);
    const updated = getOrderById(orderId);
    if (!updated) throw new StoreError("Order not found.", 404);
    return updated;
  });

  return applyStatus();
}

export function getDashboardData(): DashboardData {
  const db = getDb();
  const orderStats = db
    .prepare(
      "SELECT COALESCE(SUM(total), 0) AS revenue, COUNT(*) AS count FROM orders WHERE status != 'cancelled'",
    )
    .get() as { revenue: number; count: number };
  const productStats = db
    .prepare(
      "SELECT COUNT(*) AS total, COALESCE(SUM(CASE WHEN active = 1 THEN 1 ELSE 0 END), 0) AS active FROM products",
    )
    .get() as { total: number; active: number };
  const lowStockRows = db
    .prepare("SELECT * FROM products WHERE active = 1 AND stock <= 5 ORDER BY stock ASC, name ASC LIMIT 6")
    .all() as ProductRow[];

  return {
    revenue: orderStats.revenue,
    orderCount: orderStats.count,
    productCount: productStats.total,
    activeProductCount: productStats.active,
    lowStock: lowStockRows.map(productFromRow),
    recentOrders: listOrders().slice(0, 5),
  };
}

export const STORE_RULES = {
  freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  flatShippingRate: SHIPPING_FLAT_RATE,
};
