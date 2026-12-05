"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ROLE_ORDER,
  formatMoney,
  guessCurrency,
  isCurrency,
  isRole,
  lineKey,
  maxQty,
  priceCart,
  type CartLineInput,
  type Currency,
  type OrderTotals,
  type Role,
} from "@/data/shop";

const STORAGE_KEY = "mf-store-v2";

type Carts = Record<Role, CartLineInput[]>;
const emptyCarts = (): Carts => ({ customer: [], retailer: [], wholesaler: [], exporter: [] });

interface StoreContextValue extends OrderTotals {
  ready: boolean;
  role: Role;
  currency: Currency;
  setRole: (role: Role) => void;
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

function readSaved(raw: string | null): { role: Role; currency: Currency; carts: Carts } | null {
  if (!raw) return null;
  const saved = JSON.parse(raw) as Record<string, unknown>;
  const carts = emptyCarts();
  const savedCarts = (saved.carts ?? {}) as Record<string, unknown>;
  for (const role of ROLE_ORDER) carts[role] = clean(role, savedCarts[role]);
  return {
    role: isRole(saved.role) ? saved.role : "customer",
    currency: isCurrency(saved.currency) ? saved.currency : "INR",
    carts,
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [carts, setCarts] = useState<Carts>(emptyCarts);
  const [role, setRoleState] = useState<Role>("customer");
  const [currency, setCurrencyState] = useState<Currency>("INR");
  const [ready, setReady] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Restore after hydration so server and first client render match.
  useEffect(() => {
    try {
      const saved = readSaved(window.localStorage.getItem(STORAGE_KEY));
      if (saved) {
        setCarts(saved.carts);
        setRoleState(saved.role);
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
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ role, currency, carts }));
    } catch {
      /* Private mode or full storage: the store still works for this visit. */
    }
  }, [carts, role, currency, ready]);

  // Keep several open tabs in step.
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      try {
        const saved = readSaved(event.newValue);
        if (!saved) return;
        setCarts(saved.carts);
        setRoleState(saved.role);
        setCurrencyState(saved.currency);
      } catch {
        /* Ignore malformed updates. */
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const setRole = useCallback((next: Role) => {
    setRoleState(next);
    // Exporters usually think in dollars; others in rupees, unless they chose otherwise.
    setCurrencyState(current => (next === "exporter" && current === "INR" ? "USD" : current));
  }, []);
  const setCurrency = useCallback((next: Currency) => setCurrencyState(next), []);

  const add = useCallback<StoreContextValue["add"]>((spiceId, packId, qty = 1, options) => {
    setCarts(current => {
      const list = current[role];
      const key = lineKey(spiceId, packId);
      const index = list.findIndex(item => lineKey(item.spiceId, item.packId) === key);
      const next = [...list];
      if (index === -1) next.push({ spiceId, packId, qty: Math.min(maxQty(role), qty) });
      else next[index] = { ...next[index], qty: Math.min(maxQty(role), next[index].qty + qty) };
      return { ...current, [role]: clean(role, next) };
    });
    if (options?.openDrawer !== false) setIsOpen(true);
  }, [role]);

  const setQty = useCallback((key: string, qty: number) => {
    setCarts(current => ({
      ...current,
      [role]: current[role]
        .map(item => (lineKey(item.spiceId, item.packId) === key ? { ...item, qty: Math.max(0, Math.min(maxQty(role), Math.floor(qty))) } : item))
        .filter(item => item.qty > 0),
    }));
  }, [role]);

  const remove = useCallback((key: string) => {
    setCarts(current => ({ ...current, [role]: current[role].filter(item => lineKey(item.spiceId, item.packId) !== key) }));
  }, [role]);

  const clear = useCallback(() => setCarts(current => ({ ...current, [role]: [] })), [role]);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const money = useCallback((inr: number) => formatMoney(inr, currency), [currency]);

  const value = useMemo<StoreContextValue>(() => {
    const items = carts[role];
    return { ...priceCart(role, items), ready, role, currency, setRole, setCurrency, money, items, isOpen, open, close, add, setQty, remove, clear };
  }, [carts, role, currency, ready, isOpen, setRole, setCurrency, money, open, close, add, setQty, remove, clear]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

/** Cart, buyer type and currency for the whole storefront. */
export function useCart() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}

export const useStore = useCart;
