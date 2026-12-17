"use client";

import React, { createContext, useContext, useState, useSyncExternalStore } from "react";
import type { CatalogueItem } from "@/lib/catalogue";

export interface CartEntry {
  item: CatalogueItem;
  quantity: number;
}

interface CartContextValue {
  items: CartEntry[];
  isOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: CatalogueItem) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;
  totalCount: number;
  totalNgn: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "born_elite_bag_v1";
const EMPTY_CART: CartEntry[] = [];

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: CartEntry[] = EMPTY_CART;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => listeners.delete(listener);
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): CartEntry[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_CART;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed) ? (parsed as CartEntry[]) : EMPTY_CART;
    return cachedParsed;
  } catch {
    return EMPTY_CART;
  }
}

function getServerSnapshot(): CartEntry[] {
  return EMPTY_CART;
}

function writeCart(next: CartEntry[]) {
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedParsed = next;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, raw);
    }
  } catch {
    // ignore storage errors
  }
  listeners.forEach((fn) => fn());
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [isOpen, setIsOpen] = useState(false);

  const addItem = (item: CatalogueItem) => {
    const current = getSnapshot();
    const existing = current.find((e) => e.item.id === item.id);
    const next = existing
      ? current.map((e) =>
          e.item.id === item.id ? { ...e, quantity: e.quantity + 1 } : e
        )
      : [...current, { item, quantity: 1 }];
    writeCart(next);
    setIsOpen(true);
  };

  const removeItem = (id: string) => {
    writeCart(getSnapshot().filter((e) => e.item.id !== id));
  };

  const updateQty = (id: string, qty: number) => {
    if (qty <= 0) {
      removeItem(id);
      return;
    }
    writeCart(
      getSnapshot().map((e) =>
        e.item.id === id ? { ...e, quantity: qty } : e
      )
    );
  };

  const clearCart = () => writeCart([]);

  const totalCount = items.reduce((sum, e) => sum + e.quantity, 0);
  const totalNgn = items.reduce(
    (sum, e) => sum + e.item.priceNgn * e.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openDrawer: () => setIsOpen(true),
        closeDrawer: () => setIsOpen(false),
        addItem,
        removeItem,
        updateQty,
        clearCart,
        totalCount,
        totalNgn,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
