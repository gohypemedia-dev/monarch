"use client";

import { useCallback, useEffect, useState } from "react";
import type { OrderTotals, PayMethod, Role, ShippingMethod } from "@/data/shop";

export interface AccountUser {
  id: string;
  channel: "phone" | "email";
}

export interface AccountState {
  loading: boolean;
  user: AccountUser | null;
  available: boolean;
  channels: { phone: boolean; email: boolean };
}

/** Signed-in user, read from the httpOnly session cookie via /api/auth/me. */
export function useAccount() {
  const [state, setState] = useState<AccountState>({ loading: true, user: null, available: false, channels: { phone: false, email: false } });

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await response.json();
      setState({ loading: false, user: data.user ?? null, available: Boolean(data.available), channels: data.channels ?? { phone: false, email: false } });
    } catch {
      setState(current => ({ ...current, loading: false }));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const signOut = useCallback(async () => {
    await fetch("/api/auth/signout", { method: "POST" }).catch(() => undefined);
    await refresh();
  }, [refresh]);

  return { ...state, refresh, signOut };
}

/* Orders placed on this device, shown in My account. */

export const ORDERS_KEY = "mf-orders-v1";

export interface SavedOrder {
  receipt: string;
  date: string;
  role: Role;
  status: "paid" | "placed" | "quote";
  payment: PayMethod | "quote";
  paymentId?: string;
  method: ShippingMethod;
  totals: OrderTotals;
  next?: string;
  customer: { name: string; email: string; city: string };
}

export function readOrders(): SavedOrder[] {
  try {
    const list = JSON.parse(window.localStorage.getItem(ORDERS_KEY) ?? "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveOrder(order: SavedOrder) {
  try {
    const list = [order, ...readOrders().filter(item => item.receipt !== order.receipt)].slice(0, 25);
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
  } catch {
    /* History is a convenience; ignore storage errors. */
  }
}
