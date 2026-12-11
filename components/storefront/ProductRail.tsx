"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import ProductCard from "../shop/ProductCard";
import { SPICES, SPICE_CATEGORIES, type SpiceCategoryKey } from "@/data/spices";
import styles from "./ProductRail.module.css";

type Tab = "all" | SpiceCategoryKey;
const TABS: { key: Tab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "ground", label: "Ground" },
  { key: "whole", label: "Whole" },
  { key: "blends", label: "Blends" },
  { key: "organic", label: "Organic" },
];

/**
 * The collection as a tabbed, horizontally scrolling rail: arrows, scroll
 * snap, trackpad and mouse-drag friendly. Uses the storefront's shared
 * ProductCard, so prices, packs and the add stepper match the shop.
 */
export default function ProductRail() {
  const [tab, setTab] = useState<Tab>("all");
  const railRef = useRef<HTMLUListElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const drag = useRef({ active: false, moved: false, x: 0, left: 0 });

  const list = tab === "all" ? SPICES : SPICES.filter(spice => spice.category === tab);
  const sectionRef = useRef<HTMLElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const curveFrame = useRef(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const shelf = useRef({ frame: 0 });

  /* Shelf in space: the whole row starts tipped back and swings upright as
     the section scrolls in. Fully upright it drops the transform entirely,
     so the cards render as sharp, flat layers. */
  const tiltShelf = useCallback(() => {
    cancelAnimationFrame(shelf.current.frame);
    shelf.current.frame = requestAnimationFrame(() => {
      const wrap = wrapRef.current;
      if (!wrap) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const box = wrap.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.max(0, Math.min(1, (vh - box.top) / (vh * 0.75)));
      const rest = 1 - (1 - progress) ** 3;
      if (rest > 0.995) { wrap.dataset.settled = "true"; return; }
      delete wrap.dataset.settled;
      wrap.style.setProperty("--shelf-x", `${((1 - rest) * 30).toFixed(2)}deg`);
      wrap.style.setProperty("--shelf-lift", `${((1 - rest) * 70).toFixed(1)}px`);
      wrap.style.setProperty("--shelf-scale", (0.9 + rest * 0.1).toFixed(3));
    });
  }, []);

  useEffect(() => {
    const state = shelf.current;
    tiltShelf();
    window.addEventListener("scroll", tiltShelf, { passive: true });
    window.addEventListener("resize", tiltShelf);
    return () => {
      window.removeEventListener("scroll", tiltShelf);
      window.removeEventListener("resize", tiltShelf);
      cancelAnimationFrame(state.frame);
    };
  }, [tiltShelf]);

  /* 3D stage while the shelf moves: every card turns toward the centre of
     the rail and sinks back the further it is from it, so the row swings
     like a curved shelf. Once scrolling stops the cards settle flat, because
     text inside a 3D-turned card renders soft. */
  const settleTimer = useRef(0);
  const curve = useCallback(() => {
    cancelAnimationFrame(curveFrame.current);
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      railRef.current?.querySelectorAll<HTMLElement>("[data-curve]").forEach(el => {
        el.style.transform = "";
      });
    }, 160);
    curveFrame.current = requestAnimationFrame(() => {
      const rail = railRef.current;
      if (!rail) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const box = rail.getBoundingClientRect();
      const centre = box.left + box.width / 2;
      const half = Math.max(1, box.width / 2);
      const phone = box.width < 700;
      rail.querySelectorAll<HTMLElement>("[data-curve]").forEach(el => {
        const li = el.parentElement!;
        const slot = li.getBoundingClientRect();
        li.style.perspectiveOrigin = `${(centre - slot.left).toFixed(0)}px 40%`;
        const d = Math.max(-1.6, Math.min(1.6, (slot.left + slot.width / 2 - centre) / half));
        const turn = -d * (phone ? 9 : 13);
        const sink = Math.abs(d) ** 1.6 * (phone ? 40 : 90);
        el.style.transform = `translateZ(${(-sink).toFixed(1)}px) rotateY(${turn.toFixed(2)}deg)`;
        el.style.setProperty("--edge-shade", (Math.min(1, Math.abs(d)) * 0.1).toFixed(3));
      });
    });
  }, []);

  /* Sliding active pill under the tabs. */
  useEffect(() => {
    const tabs = tabsRef.current;
    const active = tabs?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!tabs || !active) return;
    tabs.style.setProperty("--pill-x", `${active.offsetLeft}px`);
    tabs.style.setProperty("--pill-w", `${active.offsetWidth}px`);
    tabs.dataset.ready = "true";
  }, [tab]);

  /* Cards deal in from depth the first time the rail comes into view. */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { section.dataset.inview = "true"; io.disconnect(); }
    }, { rootMargin: "0px 0px -15% 0px" });
    io.observe(section);
    return () => io.disconnect();
  }, []);

  const measure = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const max = rail.scrollWidth - rail.clientWidth;
    const ratio = max > 0 ? rail.scrollLeft / max : 1;
    const visible = rail.scrollWidth > 0 ? rail.clientWidth / rail.scrollWidth : 1;
    if (barRef.current) {
      barRef.current.style.setProperty("--size", String(Math.min(1, visible)));
      barRef.current.style.setProperty("--pos", String(ratio));
    }
    curve();
    const start = rail.scrollLeft <= 4;
    const end = rail.scrollLeft >= max - 4;
    setEdges(prev => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, [curve]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollTo({ left: 0 });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    return () => observer.disconnect();
  }, [tab, measure]);

  const page = (dir: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: dir * rail.clientWidth * 0.86, behavior: "smooth" });
  };

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = (index + (event.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    setTab(TABS[next].key);
    document.getElementById(`rail-tab-${TABS[next].key}`)?.focus();
  };

  return (
    <section ref={sectionRef} id="collection" aria-labelledby="collection-title" className={`section-space ${styles.section}`}>
      <div className={styles.wide}>
        <header className={styles.header}>
          <div>
            <h2 id="collection-title" className="section-title">
              Every spice, <em>packed your way</em>
            </h2>
            <p className={styles.lead}>Glass jars, refill pouches and boxes, priced for the way you buy.</p>
          </div>
          <Link href="/shop" className={styles.viewAll}>
            View all {SPICES.length} spices <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
          </Link>
        </header>

        <div className={styles.toolbar}>
          <div ref={tabsRef} role="tablist" aria-label="Filter the collection" className={styles.tabs}>
            <span className={styles.pill} aria-hidden="true" />
            {TABS.map((item, index) => {
              const count = item.key === "all" ? SPICES.length : SPICES.filter(spice => spice.category === item.key).length;
              const selected = tab === item.key;
              return (
                <button
                  key={item.key}
                  id={`rail-tab-${item.key}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="collection-rail"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setTab(item.key)}
                  onKeyDown={event => onTabKey(event, index)}
                  className={styles.tab}
                  title={item.key === "all" ? undefined : SPICE_CATEGORIES[item.key].navName}
                >
                  {item.label}
                  <span className={styles.tabCount}>{count}</span>
                </button>
              );
            })}
          </div>
          <div className={styles.arrows}>
            <button type="button" className={styles.arrow} onClick={() => page(-1)} disabled={edges.start} aria-label="Scroll the collection back">
              <ChevronLeft size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <button type="button" className={styles.arrow} onClick={() => page(1)} disabled={edges.end} aria-label="Scroll the collection forward">
              <ChevronRight size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div ref={wrapRef} className={styles.railWrap}>
        <ul
          id="collection-rail"
          role="tabpanel"
          aria-labelledby={`rail-tab-${tab}`}
          ref={railRef}
          key={tab}
          className={styles.rail}
          onScroll={measure}
          onPointerDown={event => {
            if (event.pointerType !== "mouse" || event.button !== 0) return;
            const rail = railRef.current;
            if (!rail) return;
            drag.current = { active: true, moved: false, x: event.clientX, left: rail.scrollLeft };
          }}
          onPointerMove={event => {
            const state = drag.current;
            const rail = railRef.current;
            if (!state.active || !rail) return;
            const dx = event.clientX - state.x;
            if (!state.moved && Math.abs(dx) > 6) {
              state.moved = true;
              rail.dataset.dragging = "true";
              rail.setPointerCapture(event.pointerId);
            }
            if (state.moved) rail.scrollLeft = state.left - dx;
          }}
          onPointerUp={event => {
            const rail = railRef.current;
            drag.current.active = false;
            if (rail?.hasPointerCapture(event.pointerId)) rail.releasePointerCapture(event.pointerId);
            if (rail) delete rail.dataset.dragging;
          }}
          onPointerCancel={() => {
            drag.current.active = false;
            if (railRef.current) delete railRef.current.dataset.dragging;
          }}
          onClickCapture={event => {
            // A drag should not also open the card it ended on.
            if (drag.current.moved) {
              event.preventDefault();
              event.stopPropagation();
              drag.current.moved = false;
            }
          }}
          onDragStart={event => event.preventDefault()}
        >
          {list.map((spice, index) => (
            <li key={spice.id} className={styles.slot} style={{ "--i": Math.min(index, 6) } as CSSProperties}>
              <div data-curve className={styles.curve}>
                <div className={styles.deal}>
                  <ProductCard spiceId={spice.id} />
                </div>
              </div>
            </li>
          ))}
        </ul>
        <span className={styles.floor} aria-hidden="true" />
        <div>
          <span ref={barRef} className={styles.progress} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
