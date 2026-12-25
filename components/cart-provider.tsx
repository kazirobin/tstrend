"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { calculateShipping, MAX_ITEM_QUANTITY } from "@/lib/catalog";
import type { CartItem } from "@/lib/types";

const STORAGE_KEY = "lunelle_cart_v1";

interface CartContextValue {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  addItem: (item: CartItem) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function itemKey(item: Pick<CartItem, "productId" | "size" | "color">): string {
  return `${item.productId}|${item.size}|${item.color}`;
}

function sanitize(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((entry) => {
    if (typeof entry !== "object" || entry === null) return [];
    const item = entry as Partial<CartItem>;
    if (
      typeof item.productId !== "number" ||
      typeof item.slug !== "string" ||
      typeof item.name !== "string" ||
      typeof item.price !== "number" ||
      typeof item.size !== "string" ||
      typeof item.color !== "string"
    ) {
      return [];
    }
    const quantity =
      typeof item.quantity === "number" && Number.isFinite(item.quantity)
        ? Math.min(Math.max(1, Math.floor(item.quantity)), MAX_ITEM_QUANTITY)
        : 1;
    const stock =
      typeof item.stock === "number" && Number.isFinite(item.stock)
        ? Math.max(0, Math.floor(item.stock))
        : quantity;
    return [
      {
        productId: item.productId,
        slug: item.slug,
        name: item.name,
        price: item.price,
        image: typeof item.image === "string" ? item.image : "",
        size: item.size,
        color: item.color,
        quantity,
        stock,
      },
    ];
  });
}

// The bag lives in a small module store. It reads localStorage on the client
// and stays in sync across browser tabs.
const EMPTY: CartItem[] = [];
let memoryItems: CartItem[] = [];
let loaded = false;
let storageBound = false;
const listeners = new Set<() => void>();

function ensureLoaded(): void {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) memoryItems = sanitize(JSON.parse(stored));
  } catch {
    // Ignore broken local data.
  }
}

function publish(): void {
  for (const listener of listeners) listener();
}

function commit(next: CartItem[]): void {
  memoryItems = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage may be full or blocked.
  }
  publish();
}

function handleStorage(event: StorageEvent): void {
  if (event.key !== STORAGE_KEY || !event.newValue) return;
  try {
    memoryItems = sanitize(JSON.parse(event.newValue));
    publish();
  } catch {
    // Ignore broken local data.
  }
}

function subscribe(listener: () => void): () => void {
  ensureLoaded();
  listeners.add(listener);
  if (!storageBound && typeof window !== "undefined") {
    storageBound = true;
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): CartItem[] {
  ensureLoaded();
  return memoryItems;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY;
}

function getReadySnapshot(): boolean {
  return true;
}

function getServerReadySnapshot(): boolean {
  return false;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ready = useSyncExternalStore(subscribe, getReadySnapshot, getServerReadySnapshot);

  const addItem = useCallback((incoming: CartItem) => {
    ensureLoaded();
    const limit = Math.min(Math.max(incoming.stock, 0), MAX_ITEM_QUANTITY);
    if (limit <= 0) return;
    const key = itemKey(incoming);
    const existing = memoryItems.find((item) => itemKey(item) === key);
    if (existing) {
      commit(
        memoryItems.map((item) =>
          itemKey(item) === key
            ? {
                ...item,
                ...incoming,
                stock: incoming.stock,
                quantity: Math.min(item.quantity + incoming.quantity, limit),
              }
            : item,
        ),
      );
      return;
    }
    commit([...memoryItems, { ...incoming, quantity: Math.min(incoming.quantity, limit) }]);
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    ensureLoaded();
    commit(
      memoryItems.map((item) => {
        if (itemKey(item) !== key) return item;
        const limit = Math.min(Math.max(item.stock, 0), MAX_ITEM_QUANTITY);
        if (limit <= 0) return item;
        return { ...item, quantity: Math.min(Math.max(1, Math.floor(quantity)), limit) };
      }),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    ensureLoaded();
    commit(memoryItems.filter((item) => itemKey(item) !== key));
  }, []);

  const clearCart = useCallback(() => {
    ensureLoaded();
    commit([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = items.length > 0 ? calculateShipping(subtotal) : 0;
    return {
      items,
      ready,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal,
      shipping,
      total: subtotal + shipping,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [items, ready, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider.");
  return context;
}
