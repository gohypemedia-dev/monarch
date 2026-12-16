"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  formatMoney,
  guessCurrency,
  isCurrency,
  lineKey,
  maxQty,
  priceCart,
  type CartLineInput,
  type Currency,
  type OrderTotals,
  type Role,
} from "@/data/shop";

const STORAGE_KEY = "mf-store-v2";

/** The store sells to customers only: every price, pack and limit uses this. */
const ROLE: Role = "customer";

interface StoreContextValue extends OrderTotals {
  ready: boolean;
  /** Always "customer"; kept so pricing helpers can be called with it. */
  role: Role;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  money: (inr: number) => string;
  items: CartLineInput[];
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (spiceId: string, packId: string, qty?: number, options?: { openDrawer?: boolean }) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function clean(role: Role, lines: unknown): CartLineInput[] {
  return priceCart(role, lines).lines.map(({ spiceId, packId, qty }) => ({ spiceId, packId, qty }));
}

function readSaved(raw: string | null): { currency: Currency; items: CartLineInput[] } | null {
  if (!raw) return null;
  const saved = JSON.parse(raw) as Record<string, unknown>;
  const savedCarts = (saved.carts ?? {}) as Record<string, unknown>;
  return {
    currency: isCurrency(saved.currency) ? saved.currency : "INR",
    // Only the customer cart is kept; carts from the old business modes are dropped.
    items: clean(ROLE, savedCarts.customer),
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLineInput[]>([]);
  const [currency, setCurrencyState] = useState<Currency>("INR");
  const [ready, setReady] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Restore after hydration so server and first client render match.
  useEffect(() => {
    try {
      const saved = readSaved(window.localStorage.getItem(STORAGE_KEY));
      if (saved) {
        setItems(saved.items);
        setCurrencyState(saved.currency);
      } else {
        setCurrencyState(guessCurrency());
      }
    } catch {
      /* Start fresh if storage is unavailable or corrupt. */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ currency, carts: { customer: items } }));
    } catch {
      /* Private mode or full storage: the store still works for this visit. */
    }
  }, [items, currency, ready]);

  // Keep several open tabs in step.
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      try {
        const saved = readSaved(event.newValue);
        if (!saved) return;
        setItems(saved.items);
        setCurrencyState(saved.currency);
      } catch {
        /* Ignore malformed updates. */
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const setCurrency = useCallback((next: Currency) => setCurrencyState(next), []);

  const add = useCallback<StoreContextValue["add"]>((spiceId, packId, qty = 1, options) => {
    setItems(list => {
      const key = lineKey(spiceId, packId);
      const index = list.findIndex(item => lineKey(item.spiceId, item.packId) === key);
      const next = [...list];
      if (index === -1) next.push({ spiceId, packId, qty: Math.min(maxQty(ROLE), qty) });
      else next[index] = { ...next[index], qty: Math.min(maxQty(ROLE), next[index].qty + qty) };
      return clean(ROLE, next);
    });
    if (options?.openDrawer !== false) setIsOpen(true);
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems(list =>
      list
        .map(item => (lineKey(item.spiceId, item.packId) === key ? { ...item, qty: Math.max(0, Math.min(maxQty(ROLE), Math.floor(qty))) } : item))
        .filter(item => item.qty > 0),
    );
  }, []);

  const remove = useCallback((key: string) => {
    setItems(list => list.filter(item => lineKey(item.spiceId, item.packId) !== key));
  }, []);

  const clear = useCallback(() => setItems([]), []);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const money = useCallback((inr: number) => formatMoney(inr, currency), [currency]);

  const value = useMemo<StoreContextValue>(() => {
    return { ...priceCart(ROLE, items), ready, role: ROLE, currency, setCurrency, money, items, isOpen, open, close, add, setQty, remove, clear };
  }, [items, currency, ready, isOpen, setCurrency, money, open, close, add, setQty, remove, clear]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

/** Cart and currency for the whole storefront (customers only). */
export function useCart() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}

export const useStore = useCart;
