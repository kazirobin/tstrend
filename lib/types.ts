import type { Category, OrderStatus, PaymentMethod } from "./catalog";

export interface Product {
  id: number;
  slug: string;
  name: string;
  category: Category;
  description: string;
  details: string[];
  price: number;
  compareAtPrice: number | null;
  images: string[];
  colors: string[];
  sizes: string[];
  badge: string | null;
  stock: number;
  featured: boolean;
  active: boolean;
  createdAt: string;
}

/** Fields the admin form and product API can change. The first image is the cover. */
export type ProductInput = Omit<Product, "id" | "createdAt">;

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  price: number;
  image: string;
  size: string;
  color: string;
  quantity: number;
  stock: number;
}

export interface OrderCustomer {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  note: string;
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number | null;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  image: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  customer: OrderCustomer;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  subtotal: number;
  shipping: number;
  total: number;
  createdAt: string;
  items: OrderItem[];
}

export interface DashboardData {
  revenue: number;
  orderCount: number;
  productCount: number;
  activeProductCount: number;
  lowStock: Product[];
  recentOrders: Order[];
}
