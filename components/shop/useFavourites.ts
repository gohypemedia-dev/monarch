"use client";

import { useCallback, useEffect, useState } from "react";
import { SPICE_BY_ID } from "@/data/spices";

const KEY = "mf-favourites-v1";
const EVENT = "mf-favourites-change";

function read(): string[] {
  try {
    const list = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((id): id is string => typeof id === "string" && id in SPICE_BY_ID) : [];
  } catch {
    return [];
  }
}

/** Spices saved with the heart, kept on this device and shared across tabs and components. */
export function useFavourites() {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setIds(read());
    sync();
    const onStorage = (event: StorageEvent) => { if (event.key === KEY) sync(); };
    window.addEventListener("storage", onStorage);
    window.addEventListener(EVENT, sync);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(EVENT, sync);
    };
  }, []);

  const toggle = useCallback((spiceId: string) => {
    const current = read();
    const next = current.includes(spiceId) ? current.filter(id => id !== spiceId) : [spiceId, ...current];
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* Favourites are a convenience; ignore storage errors. */
    }
    setIds(next);
    window.dispatchEvent(new Event(EVENT));
    return next.includes(spiceId);
  }, []);

  return { ids, has: (spiceId: string) => ids.includes(spiceId), toggle };
}
