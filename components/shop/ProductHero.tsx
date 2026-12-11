"use client";

/*
 * Product hero for one spice, adapted from a sneaker product-detail hero.
 * Copy and photos on the left, the pack floating in the middle, the buy
 * column on the right.
 *
 * - A format tile (pouch, jar, box, or carton/sack/bag for trade buyers)
 *   swaps the pack: the one on show lifts out through the top while the new
 *   one rises in from below, and a band of light sweeps across it.
 * - A size re-prices the pack; the price and per-kg price roll to new values.
 * - The pack floats, leans towards the pointer over a soft reflection, and
 *   holding the pointer on it opens a magnifying loupe.
 * - Thumbnails and the "+N" chip open a gallery of every view, with zoom.
 * - The heart saves the spice to favourites with a small burst.
 * - Add to cart spins, ticks "Added" and shows a toast with View cart.
 *
 * Motion uses the Web Animations API and CSS. With reduced motion everything
 * changes in place and nothing floats, tilts or sweeps.
 */

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Minus, Plus, Truck, X } from "lucide-react";
import { useCart } from "../cart/CartProvider";
import { useFavourites } from "./useFavourites";
import {
  PACK_GROUP_LABEL,
  ROLES,
  ROLE_ORDER,
  SHIPPING,
  defaultPack,
  discountFor,
  lineTotal,
  maxQty,
  minQty,
  packPrice,
  packWord,
  packsFor,
  pricePerKg,
  type Pack,
  type PackKind,
} from "@/data/shop";
import { getProductById } from "@/data/commodityData";
import { BRAND, SPICE_BY_ID, SPICE_CATEGORIES, featuredBoxSize, spiceImg } from "@/data/spices";
import styles from "./ProductHero.module.css";
import FssaiMark from "@/components/FssaiMark";

const HEART = "M12 20.3l-1.4-1.3C5.4 14.3 2 11.2 2 7.4 2 4.4 4.4 2 7.4 2c1.7 0 3.4.8 4.6 2.1C13.2 2.8 14.9 2 16.6 2 19.6 2 22 4.4 22 7.4c0 3.8-3.4 6.9-8.6 11.6z";
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
const BACK_OUT = "cubic-bezier(0.34, 1.45, 0.64, 1)";

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type View = { src: string; label: string; focus?: [number, number]; zoom?: number };
type Variant = { kind: PackKind; label: string; packs: Pack[] };

/** Background position that puts image point f (0–1) mid-box at zoom z. */
function focusPosition(f: number, z: number) {
  if (z <= 1) return 50;
  const p = (f * z - 0.5) / (z - 1);
  return Math.round(Math.min(1, Math.max(0, p)) * 1000) / 10;
}

function viewStyle(view: View): CSSProperties {
  const z = view.zoom ?? 1;
  const [fx, fy] = view.focus ?? [0.5, 0.5];
  return {
    backgroundImage: `url("${view.src}")`,
    backgroundSize: z <= 1 ? "contain" : `${z * 100}% auto`,
    backgroundPosition: `${focusPosition(fx, z)}% ${focusPosition(fy, z)}%`,
  };
}

/** A number that rolls to its new value instead of jumping. */
function useRolling(value: number, format: (n: number) => string, resetKey: string) {
  const ref = useRef<HTMLSpanElement>(null);
  const last = useRef(value);
  const formatRef = useRef(format);
  useLayoutEffect(() => {
    formatRef.current = format;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = last.current;
    last.current = value;
    if (reducedMotion() || from === value) {
      el.textContent = formatRef.current(value);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 600);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = formatRef.current(Math.round(from + (value - from) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    el.animate(
      [{ transform: `translateY(${value > from ? 8 : -8}px)`, opacity: 0.45 }, { transform: "none", opacity: 1 }],
      { duration: 450, easing: EASE_OUT },
    );
    return () => cancelAnimationFrame(frame);
  }, [value, resetKey]);

  return ref;
}

export default function ProductHero({ spiceId }: { spiceId: string }) {
  const spice = SPICE_BY_ID[spiceId];
  const product = getProductById(spiceId);
  const category = SPICE_CATEGORIES[spice.category];
  const cart = useCart();
  const { role, money, setRole, currency } = cart;
  const buyer = ROLES[role];
  const router = useRouter();
  const favourites = useFavourites();
  const liked = favourites.has(spice.id);
  // Neutral stage glow: the palette is off-white and maroon only.
  const tint = "#d6cfc6";

  /* ---------- Variants (pack formats) and sizes, per buyer type ---------- */

  const variants = useMemo<Variant[]>(() => {
    const groups = new Map<PackKind, Pack[]>();
    for (const pack of packsFor(role, spice)) groups.set(pack.fmt, [...(groups.get(pack.fmt) ?? []), pack]);
    const baseOrder: PackKind[] = role === "customer" ? ["pouch", "jar", "box"] : ["jar", "pouch", "box", "bulk"];
    // A spice with a new box design shows the box first.
    const order: PackKind[] = featuredBoxSize(spice.id) ? ["box", ...baseOrder.filter(kind => kind !== "box")] : baseOrder;
    return order.filter(kind => groups.has(kind)).map(kind => ({ kind, label: PACK_GROUP_LABEL[role][kind] ?? kind, packs: groups.get(kind)! }));
  }, [role, spice]);

  const startFor = useCallback(() => {
    const pack = featuredBoxSize(spice.id) ? defaultPack(role, spice, "box") : defaultPack(role, spice);
    const index = Math.max(0, variants.findIndex(variant => variant.packs.some(p => p.id === pack.id)));
    return { index, packId: pack.id, qty: minQty(role, pack) };
  }, [role, spice, variants]);

  const [active, setActive] = useState(() => startFor().index);
  const [packId, setPackId] = useState(() => startFor().packId);
  const [qty, setQty] = useState(() => startFor().qty);
  const [thumbSet, setThumbSet] = useState(active);

  // A new buyer type brings its own packs: start again at its default and minimum.
  const roleSeen = useRef(role);
  useEffect(() => {
    if (roleSeen.current === role) return;
    roleSeen.current = role;
    const next = startFor();
    setActive(next.index);
    shown.current = next.index;
    setThumbSet(next.index);
    setPackId(next.packId);
    setQty(next.qty);
  }, [role, startFor]);

  const variant = variants[active] ?? variants[0];
  const pack = variant.packs.find(p => p.id === packId) ?? variant.packs[0];
  const min = minQty(role, pack);
  const max = maxQty(role);
  const unit = packPrice(role, spice, pack);
  const total = lineTotal(role, spice, pack, Math.max(qty, min));
  const discount = discountFor(role, pack, Math.max(qty, min));
  const perKg = pricePerKg(role, spice, pack);

  const priceRef = useRolling(total, n => money(n), currency);
  const perKgRef = useRolling(perKg, n => money(n), currency);

  /* ---------- Refs ---------- */

  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const floorRef = useRef<HTMLSpanElement>(null);
  const packRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const sheenRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const thumbsRef = useRef<HTMLSpanElement>(null);
  const loupeRef = useRef<HTMLSpanElement>(null);
  const loupeImgRef = useRef<HTMLSpanElement>(null);
  const likeRef = useRef<HTMLButtonElement>(null);
  const burstRef = useRef<HTMLSpanElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const shown = useRef(active);
  const holding = useRef(false);
  const lastPointer = useRef("mouse");

  /* ---------- Light sweep ---------- */

  const sweep = useCallback((index: number, delay: number) => {
    const sheen = sheenRefs.current[index];
    if (!sheen || reducedMotion()) return;
    sheen.animate([{ backgroundPosition: "130% 0" }, { backgroundPosition: "-30% 0" }], { duration: 1200, delay, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "backwards" });
  }, []);
  useEffect(() => sweep(shown.current, 600), [sweep]);

  /* ---------- Tilt towards a fine pointer, glow follows ---------- */

  useEffect(() => {
    const root = rootRef.current;
    const tilt = tiltRef.current;
    const floor = floorRef.current;
    if (!root || !tilt || !floor || reducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    const target = { ry: 0, rx: 0, fx: 0, mx: 0, my: 0 };
    const now = { ...target };
    let frame = 0;
    const step = () => {
      frame = 0;
      let moving = false;
      for (const key of Object.keys(target) as (keyof typeof target)[]) {
        now[key] += (target[key] - now[key]) * 0.09;
        if (Math.abs(target[key] - now[key]) > 0.01) moving = true;
      }
      tilt.style.transform = `rotateY(${now.ry.toFixed(2)}deg) rotateX(${now.rx.toFixed(2)}deg)`;
      floor.style.translate = `calc(-50% + ${now.fx.toFixed(1)}px) 0`;
      root.style.setProperty("--mx", `${now.mx.toFixed(2)}%`);
      root.style.setProperty("--my", `${now.my.toFixed(2)}%`);
      if (moving) frame = requestAnimationFrame(step);
    };
    const kick = () => { if (!frame) frame = requestAnimationFrame(step); };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const box = (stageRef.current ?? root).getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height) * 2 - 1));
      const k = holding.current ? 0 : 1;
      target.ry = nx * 12 * k;
      target.rx = -ny * 7 * k;
      target.fx = -nx * 14 * k;
      target.mx = nx * 8;
      target.my = ny * 6;
      kick();
    };
    const onLeave = () => {
      Object.assign(target, { ry: 0, rx: 0, fx: 0, mx: 0, my: 0 });
      kick();
    };
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  /* ---------- Swap the pack format ---------- */

  const pick = (next: number) => {
    const prev = shown.current;
    if (next === prev) return;
    const nextVariant = variants[next];
    const nextPack = nextVariant.packs.find(p => p.id === defaultPack(role, spice, nextVariant.kind).id) ?? nextVariant.packs[0];
    shown.current = next;
    setActive(next);
    setPackId(nextPack.id);
    setQty(value => Math.max(minQty(role, nextPack), role === "customer" ? value : minQty(role, nextPack)));

    const outgoing = packRefs.current[prev];
    const incoming = packRefs.current[next];
    const thumbs = thumbsRef.current;
    if (reducedMotion()) {
      setThumbSet(next);
      return;
    }
    // The pack on show lifts out through the top as the new one rises from below.
    outgoing?.animate(
      [{ transform: "translateY(0) rotate(0)", opacity: 1 }, { transform: "translateY(-130%) rotate(-7deg)", opacity: 0 }],
      { duration: 450, easing: "cubic-bezier(0.55, 0, 1, 0.45)" },
    );
    incoming?.animate(
      [{ transform: "translateY(130%) rotate(9deg)", opacity: 0 }, { transform: "translateY(0) rotate(0)", opacity: 1 }],
      { duration: 720, delay: 60, easing: BACK_OUT, fill: "backwards" },
    );
    sweep(next, 550);
    if (thumbs) {
      thumbs.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(-8px)" }], { duration: 160, easing: "ease-in" }).onfinish = () => {
        setThumbSet(next);
        thumbs.animate([{ opacity: 0, transform: "translateX(8px)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: EASE_OUT });
      };
    } else {
      setThumbSet(next);
    }
  };

  // Showcase: shortly after load the pack changes by itself, one format a second,
  // through every format and back to the first, so it is clear the packs animate.
  // Any tap, click or key press stops it; it waits while the stage is off screen.
  const pickRef = useRef(pick);
  const variantCount = useRef(variants.length);
  useLayoutEffect(() => {
    pickRef.current = pick;
    variantCount.current = variants.length;
  });
  useEffect(() => {
    const root = rootRef.current;
    const count = variantCount.current;
    if (!root || count < 2 || reducedMotion()) return;
    const start = shown.current;
    const order = Array.from({ length: count }, (_, k) => (start + 1 + k) % count);
    let step = 0;
    let timer = 0;
    let stopped = false;
    const stop = () => { stopped = true; window.clearTimeout(timer); };
    const run = () => {
      if (stopped || variantCount.current !== count) return;
      const stage = stageRef.current?.getBoundingClientRect();
      if (document.hidden || (stage && (stage.bottom < 0 || stage.top > window.innerHeight))) {
        timer = window.setTimeout(run, 500);
        return;
      }
      pickRef.current(order[step]);
      step += 1;
      if (step < order.length) timer = window.setTimeout(run, 950);
    };
    timer = window.setTimeout(run, 800);
    root.addEventListener("pointerdown", stop);
    window.addEventListener("keydown", stop);
    return () => {
      stop();
      root.removeEventListener("pointerdown", stop);
      window.removeEventListener("keydown", stop);
    };
  }, []);

  const pickSize = (id: string) => {
    if (id === packId) return;
    const next = variant.packs.find(p => p.id === id);
    if (!next) return;
    setPackId(id);
    setQty(value => Math.max(minQty(role, next), value));
    // A softer pop for a size change within the same format.
    const el = packRefs.current[shown.current];
    if (el && !reducedMotion()) {
      el.animate([{ transform: "scale(0.93)", opacity: 0.55 }, { transform: "scale(1)", opacity: 1 }], { duration: 420, easing: BACK_OUT });
    }
  };

  /* ---------- Favourite ---------- */

  const [likeMsg, setLikeMsg] = useState("");
  // The toast and gallery render at page level so they sit above the sticky navbar.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Phones: a sticky buy bar appears once the main Add to cart scrolls away.
  const actionsRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    const node = actionsRef.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const like = () => {
    const now = favourites.toggle(spice.id);
    setLikeMsg(now ? "Saved to favourites" : "Removed from favourites");
    const pill = pillRef.current;
    if (pill) {
      pill.getAnimations().forEach(animation => animation.cancel());
      pill.animate(
        reducedMotion()
          ? [{ opacity: 1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }]
          : [
              { opacity: 0, transform: "translateY(6px) scale(0.9)" },
              { opacity: 1, transform: "none", offset: 0.15 },
              { opacity: 1, transform: "none", offset: 0.75 },
              { opacity: 0, transform: "translateY(-10px)" },
            ],
        { duration: 1900, easing: "ease-out" },
      );
    }
    if (reducedMotion()) return;
    likeRef.current?.firstElementChild?.animate([{ transform: `scale(${now ? 0.5 : 1.2})` }, { transform: "scale(1)" }], { duration: 550, easing: "cubic-bezier(0.34, 2.2, 0.64, 1)" });
    const burst = burstRef.current;
    if (!now || !burst) return;
    Array.from(burst.children).forEach((heart, i) => {
      const angle = (-90 + (i - 3) * 26 + (Math.random() * 16 - 8)) * (Math.PI / 180);
      const distance = 26 + Math.random() * 20;
      heart.animate(
        [
          { transform: "translate(0, 0) scale(0.4) rotate(0deg)", opacity: 1 },
          { transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) scale(${0.6 + Math.random() * 0.4}) rotate(${Math.random() * 60 - 30}deg)`, opacity: 0 },
        ],
        { duration: 600 + Math.random() * 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    });
  };

  /* ---------- Add to cart ---------- */

  const [cartState, setCartState] = useState<"idle" | "busy" | "done">("idle");
  const [toast, setToast] = useState<{ title: string; note: string } | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };

  const addToCart = (goToCheckout = false) => {
    if (cartState !== "idle") return;
    const count = Math.max(min, qty);
    cart.add(spice.id, pack.id, count, { openDrawer: false });
    if (goToCheckout) {
      router.push("/checkout");
      return;
    }
    const fast = reducedMotion();
    setCartState(fast ? "done" : "busy");
    later(fast ? 0 : 650, () => {
      setCartState("done");
      setToast({ title: buyer.quote ? "Added to your quote" : "Cart updated", note: `${count} × ${spice.name} · ${pack.label} ${pack.size}` });
      later(3600, () => setToast(null));
    });
    later(fast ? 1600 : 2100, () => setCartState("idle"));
  };

  /* ---------- Loupe: hold a mouse or pen on the pack; tap on touch opens photos ---------- */

  const placeLoupe = (event: ReactPointerEvent) => {
    const stage = stageRef.current;
    const img = packRefs.current[shown.current]?.querySelector("img");
    const loupe = loupeRef.current;
    const lens = loupeImgRef.current;
    if (!stage || !img || !loupe || !lens) return;
    const st = stage.getBoundingClientRect();
    const r = img.getBoundingClientRect();
    const size = loupe.offsetWidth;
    const zoom = 2.2;
    loupe.style.transform = `translate(${event.clientX - st.left - size / 2}px, ${event.clientY - st.top - size / 2}px)`;
    lens.style.backgroundSize = `${r.width * zoom}px ${r.height * zoom}px`;
    lens.style.backgroundPosition = `${-((event.clientX - r.left) * zoom - size / 2)}px ${-((event.clientY - r.top) * zoom - size / 2)}px`;
  };
  const [hintSeen, setHintSeen] = useState(false);
  const onStageDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    lastPointer.current = event.pointerType;
    if (event.pointerType === "touch" || event.button !== 0) return;
    const loupe = loupeRef.current;
    const lens = loupeImgRef.current;
    if (!loupe || !lens) return;
    holding.current = true;
    setHintSeen(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    lens.style.backgroundImage = `url("${pack.img}")`;
    placeLoupe(event);
    loupe.dataset.on = "true";
  };
  const onStageMove = (event: ReactPointerEvent) => { if (holding.current) placeLoupe(event); };
  const onStageUp = () => {
    if (!holding.current) return;
    holding.current = false;
    if (loupeRef.current) delete loupeRef.current.dataset.on;
  };

  /* ---------- Gallery ---------- */

  const thumbVariant = variants[thumbSet] ?? variant;
  const thumbPack = thumbSet === active ? pack : thumbVariant.packs[0];
  const views = useMemo<View[]>(() => {
    const list: View[] = [
      { src: thumbPack.img, label: `${thumbPack.label} · ${thumbPack.size}` },
      { src: thumbPack.img, label: "Label close-up", focus: [0.5, 0.6], zoom: 1.9 },
      { src: spiceImg.jar(spice.id), label: "Glass jar" },
      { src: spiceImg.jar(spice.id), label: "Gold-finish lid", focus: [0.5, 0.1], zoom: 2.2 },
      { src: spiceImg.pouch(spice.id, "200g"), label: "Refill pouch" },
      { src: spiceImg.boxShowcase(spice.id), label: "Retail box" },
      ...(spiceImg.boxBack(spice.id) ? [{ src: spiceImg.boxBack(spice.id)!, label: "Box · back label" }] : []),
      { src: spiceImg.flatPouch(spice.id, "1kg"), label: "1 kg stand-up pouch" },
    ];
    const seen = new Set<string>();
    return list.filter(view => {
      const key = `${view.src}|${view.zoom ?? 1}|${view.focus?.join(",") ?? ""}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [thumbPack, spice.id]);
  const more = Math.max(0, views.length - 3);

  const [viewer, setViewer] = useState<number | null>(null);
  const [viewerZoom, setViewerZoom] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const openViewer = (index: number) => {
    opener.current = document.activeElement as HTMLElement | null;
    setViewerZoom(false);
    setViewer(index);
  };
  const viewCount = views.length;
  const closeViewer = () => {
    setViewer(null);
    setViewerZoom(false);
    opener.current?.focus();
  };
  const stepViewer = (delta: number) => {
    setViewerZoom(false);
    setViewer(index => (index === null ? index : (index + delta + viewCount) % viewCount));
  };
  const isOpen = viewer !== null;
  // Touch: a horizontal swipe on the photo moves to the next or previous one.
  const swipe = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const railRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    railRef.current?.querySelector<HTMLElement>('[aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [viewer]);
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setViewer(null);
        setViewerZoom(false);
        opener.current?.focus();
      } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        const delta = event.key === "ArrowRight" ? 1 : -1;
        setViewerZoom(false);
        setViewer(index => (index === null ? index : (index + delta + viewCount) % viewCount));
      }
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, viewCount]);
  useLayoutEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    if (!reducedMotion()) boxRef.current?.animate([{ opacity: 0, transform: "translateY(16px) scale(0.94)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: EASE_OUT });
  }, [isOpen]);
  useLayoutEffect(() => {
    if (viewer === null || reducedMotion()) return;
    frameRef.current?.animate([{ opacity: 0.2, transform: "scale(0.985)" }, { opacity: 1, transform: "none" }], { duration: 350, easing: EASE_OUT });
  }, [viewer]);

  const word = spice.hiLatin.split(" ")[0];
  const deliveryNote =
    role === "customer"
      ? `Free delivery over ${money(SHIPPING.standard.freeOver ?? 0)} · ${SHIPPING.standard.eta}`
      : buyer.quote
        ? "Indicative export price, confirmed by quotation"
        : `${buyer.delivery} · GST invoice`;

  return (
    <section ref={rootRef} className={styles.root} style={{ ["--tint" as string]: tint }} aria-label={`${spice.name} product`}>
      <span className={styles.bg} aria-hidden="true" />

      {/* ---------- Left: copy and photos ---------- */}
      <div className={styles.info}>
        <nav aria-label="Breadcrumb" className={styles.crumbs}>
          <Link href="/shop">Shop</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/shop?category=${spice.category}`}>{category.navName.charAt(0) + category.navName.slice(1).toLowerCase()}</Link>
        </nav>
        <h1 className={styles.title}>
          {spice.name} <em>{spice.hi}</em>
        </h1>
        <p className={styles.desc}>{product?.description ?? spice.note}</p>
        <div className={styles.thumbs}>
          <span className={styles.thumbSet} ref={thumbsRef}>
            {views.slice(0, 3).map((view, i) => (
              <button key={`${view.label}-${i}`} type="button" className={styles.thumb} aria-label={`View ${view.label}`} onClick={() => openViewer(i)}>
                <span className={styles.view} style={viewStyle(view)} />
              </button>
            ))}
          </span>
          {more > 0 && (
            <button type="button" className={styles.more} aria-label={`View all ${views.length} photos`} onClick={() => openViewer(3)}>
              +{more}
            </button>
          )}
        </div>
      </div>

      {/* ---------- Middle: the pack ---------- */}
      <div
        ref={stageRef}
        className={styles.stage}
        onPointerDown={onStageDown}
        onPointerMove={onStageMove}
        onPointerUp={onStageUp}
        onPointerCancel={onStageUp}
        onClick={() => { if (lastPointer.current === "touch") openViewer(0); }}
      >
        <span className={styles.word} aria-hidden="true">{word}</span>
        <span ref={floorRef} className={styles.floor} aria-hidden="true" />
        <div className={styles.reflectFloat} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={pack.img} className={styles.reflect} src={pack.img} alt="" draggable={false} />
        </div>
        <div className={styles.float}>
          <div ref={tiltRef} className={styles.tilt}>
            {variants.map((item, i) => {
              const src = i === active ? pack.img : item.packs.find(p => p.id === defaultPack(role, spice, item.kind).id)?.img ?? item.packs[0].img;
              return (
                <span
                  key={`${role}-${item.kind}`}
                  ref={el => { packRefs.current[i] = el; }}
                  className={styles.pack}
                  data-on={i === active || undefined}
                  aria-hidden={i === active ? undefined : true}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={i === active ? `${spice.name}, ${pack.label} ${pack.size}` : ""} draggable={false} />
                  <span
                    ref={el => { sheenRefs.current[i] = el; }}
                    className={styles.sheen}
                    style={{ WebkitMaskImage: `url("${src}")`, maskImage: `url("${src}")` }}
                  />
                </span>
              );
            })}
          </div>
        </div>
        <span ref={loupeRef} className={styles.loupe} aria-hidden="true"><span ref={loupeImgRef} /></span>
        <span className={styles.hint} data-seen={hintSeen || undefined} aria-hidden="true">
          <span className={styles.hintFine}>Hold to zoom</span>
          <span className={styles.hintTouch}>Tap to view photos</span>
        </span>
        {spice.line === "Organic" && <span className={styles.badge}>Organic</span>}

        {/* Phones and tablets: pack formats as circles over the photo, so the swap is seen. */}
        {variants.length > 1 && (
          <div
            className={styles.packDots}
            role="group"
            aria-label="Pack format"
            onPointerDown={event => event.stopPropagation()}
            onPointerUp={event => event.stopPropagation()}
            onClick={event => event.stopPropagation()}
          >
            {variants.map((item, i) => {
              const preview = item.packs.find(p => p.id === defaultPack(role, spice, item.kind).id) ?? item.packs[0];
              return (
                <button key={item.kind} type="button" className={styles.packDot} aria-pressed={i === active} onClick={() => pick(i)}>
                  <span className={styles.packDotCircle}>
                    <img src={preview.img} alt="" draggable={false} />
                  </span>
                  <span className={styles.packDotLabel}>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ---------- Right: buy column ---------- */}
      <div className={styles.buy}>
        <span className={styles.label}>Buying as</span>
        <div className={styles.roles} role="radiogroup" aria-label="Buying as">
          {ROLE_ORDER.map(option => (
            <button key={option} type="button" role="radio" aria-checked={role === option} onClick={() => setRole(option)}>
              {ROLES[option].name}
            </button>
          ))}
        </div>

        <span className={`${styles.label} ${styles.gap} ${styles.packPicker}`}>Pack</span>
        <div className={`${styles.formats} ${styles.packPicker}`} role="group" aria-label="Pack format">
          {variants.map((item, i) => {
            const preview = item.packs.find(p => p.id === defaultPack(role, spice, item.kind).id) ?? item.packs[0];
            return (
              <button key={item.kind} type="button" className={styles.format} aria-pressed={i === active} onClick={() => pick(i)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview.img} alt="" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <span className={`${styles.label} ${styles.gap}`}>Size</span>
        <div className={styles.sizes} role="group" aria-label="Size">
          {variant.packs.map(option => (
            <button key={option.id} type="button" className={styles.size} aria-pressed={option.id === pack.id} onClick={() => pickSize(option.id)}>
              {option.size}
            </button>
          ))}
        </div>
        <span className={styles.note}>{pack.label}{min > 1 ? ` · minimum ${min} ${packWord(pack, min)}` : ""}</span>

        <div className={styles.row}>
          <span className={styles.label}>Per kg</span>
          <span className={styles.small} ref={perKgRef}>{money(perKg)}</span>
        </div>
        <div className={styles.row} aria-live="polite">
          <span className={styles.label}>{buyer.quote ? "Indicative" : "Price"}</span>
          <span className={styles.priceWrap}>
            <span className={styles.price} ref={priceRef}>{money(total)}</span>
            {Math.max(qty, min) > 1 && (
              <small>{Math.max(qty, min)} × {money(unit)}{discount > 0 ? ` − ${Math.round(discount * 100)}%` : ""}</small>
            )}
          </span>
        </div>

        {/* Quantity and favourite */}
        <div className={styles.qtyRow}>
          <div className={styles.qty}>
            <button type="button" aria-label="Decrease quantity" disabled={qty <= min} onClick={() => setQty(value => Math.max(min, value - 1))}><Minus size={15} /></button>
            <input
              type="number"
              inputMode="numeric"
              aria-label="Quantity"
              min={min}
              max={max}
              value={qty}
              onChange={event => setQty(Math.max(1, Math.min(max, Math.floor(Number(event.target.value) || 1))))}
              onBlur={() => setQty(value => Math.max(min, value))}
            />
            <button type="button" aria-label="Increase quantity" disabled={qty >= max} onClick={() => setQty(value => Math.min(max, value + 1))}><Plus size={15} /></button>
          </div>
          <span className={styles.qtyHint}>{min > 1 ? `Min. ${min} ${packWord(pack, min)}` : ""}</span>
          <button ref={likeRef} type="button" className={styles.like} aria-pressed={liked} aria-label={liked ? "Remove from favourites" : "Save to favourites"} onClick={like}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={HEART} /></svg>
            <span ref={burstRef} className={styles.burst} aria-hidden="true">
              {[0, 1, 2, 3, 4, 5, 6].map(i => (
                <svg key={i} viewBox="0 0 24 24"><path d={HEART} fill="currentColor" /></svg>
              ))}
            </span>
          </button>
          <span ref={pillRef} className={styles.pill} role="status" aria-live="polite">
            {liked ? <b>♥ </b> : null}{likeMsg}
          </span>
        </div>

        {/* Add to cart and Buy now, side by side */}
        <div className={styles.actions} ref={actionsRef}>
          <button type="button" className={styles.cta} data-state={cartState} onClick={() => addToCart(false)} aria-live="polite">
            <span className={styles.ctaIdle}>{buyer.quote ? "Add to quote" : "Add to cart"}</span>
            <span className={styles.ctaBusy} aria-hidden="true"><i /></span>
            <span className={styles.ctaDone}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
              Added
            </span>
          </button>
          <button type="button" className={styles.buyNow} onClick={() => addToCart(true)}>
            {buyer.quote ? "Request quote" : "Buy now"}
          </button>
        </div>

        <ul className={styles.assure}>
          <li><Truck size={16} aria-hidden="true" />{deliveryNote}</li>
          <li><FssaiMark height={18} />Registered{BRAND.fssaiLicence ? ` · Lic. No. ${BRAND.fssaiLicence}` : ""} · no fillers or artificial colours</li>
        </ul>
      </div>

      {/* ---------- Sticky buy bar (phones) ---------- */}
      {mounted && createPortal(
        <div className={`${styles.stickyBar} safe-bottom`} data-on={(showBar && viewer === null) || undefined} aria-hidden={!showBar || undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pack.img} alt="" />
          <span className={styles.stickyInfo}>
            <b>{money(total)}</b>
            <small>{Math.max(qty, min)} × {pack.label} · {pack.size}</small>
          </span>
          <button type="button" className={styles.cta} data-state={cartState} onClick={() => addToCart(false)} tabIndex={showBar ? 0 : -1}>
            <span className={styles.ctaIdle}>{buyer.quote ? "Add to quote" : "Add to cart"}</span>
            <span className={styles.ctaBusy} aria-hidden="true"><i /></span>
            <span className={styles.ctaDone}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
              Added
            </span>
          </button>
        </div>,
        document.body,
      )}

      {/* ---------- Toast ---------- */}
      {mounted && createPortal(
      <div className={styles.toast} data-on={toast ? "true" : undefined} role="status" aria-live="polite">
        <i aria-hidden="true" />
        <span><b>{toast?.title}</b>{toast && <small>{toast.note}</small>}</span>
        <button type="button" onClick={() => { setToast(null); cart.open(); }}>View {buyer.quote ? "quote" : "cart"}</button>
      </div>,
      document.body,
      )}

      {/* ---------- Gallery ---------- */}
      {mounted && viewer !== null && views[viewer] && createPortal(
        <div className={styles.viewer} style={{ ["--tint" as string]: tint }} role="dialog" aria-modal="true" aria-label={`${spice.name} photos`} data-lenis-prevent data-scroll-modal>
          <button type="button" className={styles.scrim} aria-label="Close photos" tabIndex={-1} onClick={closeViewer} />
          <div className={styles.box} ref={boxRef}>
            <div className={styles.vbar}>
              <strong>{views[viewer].label}</strong>
              <span>{viewer + 1} / {views.length}</span>
              <button ref={closeRef} type="button" className={`${styles.vbtn} ${styles.close}`} aria-label="Close photos" onClick={closeViewer}><X size={18} /></button>
            </div>
            <div
              ref={frameRef}
              className={styles.frame}
              data-zoom={viewerZoom || undefined}
              onClick={event => {
                const gesture = swipe.current;
                swipe.current = null;
                if (gesture?.moved) return;
                if (!(event.target as HTMLElement).closest("button")) setViewerZoom(z => !z);
              }}
              onPointerDown={event => {
                if (event.pointerType !== "mouse") swipe.current = { x: event.clientX, y: event.clientY, moved: false };
              }}
              onPointerUp={event => {
                const start = swipe.current;
                if (!start || viewerZoom) return;
                const dx = event.clientX - start.x;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(event.clientY - start.y)) {
                  start.moved = true;
                  stepViewer(dx < 0 ? 1 : -1);
                }
              }}
              onPointerMove={event => {
                if (!viewerZoom) return;
                const box = event.currentTarget.getBoundingClientRect();
                const el = event.currentTarget.firstElementChild as HTMLElement | null;
                if (el) el.style.transformOrigin = `${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`;
              }}
            >
              <span className={styles.view} style={{ ...viewStyle(views[viewer]), transform: `scale(${viewerZoom ? 2.2 : 1})` }} role="img" aria-label={`${spice.name}, ${views[viewer].label}`} />
              <button type="button" className={`${styles.vbtn} ${styles.navL}`} aria-label="Previous photo" onClick={() => stepViewer(-1)}><ChevronLeft size={18} /></button>
              <button type="button" className={`${styles.vbtn} ${styles.navR}`} aria-label="Next photo" onClick={() => stepViewer(1)}><ChevronRight size={18} /></button>
            </div>
            <div ref={railRef} className={styles.rail}>
              {views.map((view, i) => (
                <button key={`${view.label}-${i}`} type="button" aria-label={`Show ${view.label}`} aria-current={i === viewer} onClick={() => { setViewerZoom(false); setViewer(i); }}>
                  <span className={styles.view} style={viewStyle(view)} />
                </button>
              ))}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
}
