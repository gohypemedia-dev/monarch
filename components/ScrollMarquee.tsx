"use client";

import { Fragment, useEffect, useRef } from "react";
import { loadHeroMotion } from "./heroMotion";
import styles from "./ScrollMarquee.module.css";

interface MarqueeItem {
  text: string;
  variant: "solid" | "outline";
}

const TOP_ITEMS: MarqueeItem[] = [
  { text: "Pure. Aromatic.", variant: "solid" },
  { text: "The Regal Taste of Bharat", variant: "outline" },
  { text: "Freshly Milled", variant: "solid" },
  { text: "Zero Fillers. Zero Dyes.", variant: "outline" },
  { text: "Rooted in Heritage", variant: "solid" },
  { text: "FSSAI Registered", variant: "outline" },
];

const BOTTOM_ITEMS: MarqueeItem[] = [
  { text: "Haldi", variant: "solid" },
  { text: "Lal Mirch", variant: "outline" },
  { text: "Garam Masala", variant: "solid" },
  { text: "Kali Mirch", variant: "outline" },
  { text: "Elaichi", variant: "solid" },
  { text: "Jeera", variant: "outline" },
  { text: "Kashmiri Mirch", variant: "solid" },
  { text: "Dalchini", variant: "outline" },
  { text: "Dhania", variant: "solid" },
  { text: "Hing", variant: "outline" },
];

function FourPointStar() {
  return (
    <span className={styles.star} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M12 0C12.9 7.4 16.6 11.1 24 12C16.6 12.9 12.9 16.6 12 24C11.1 16.6 7.4 12.9 0 12C7.4 11.1 11.1 7.4 12 0Z" />
      </svg>
    </span>
  );
}

export default function ScrollMarquee() {
  const sectionRef = useRef<HTMLElement>(null);
  const topTrackRef = useRef<HTMLDivElement>(null);
  const bottomTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const topTrack = topTrackRef.current;
    const bottomTrack = bottomTrackRef.current;
    if (!section || !topTrack || !bottomTrack) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    let cancelled = false;
    let disposeGsap: (() => void) | undefined;

    const applyProgress = (p: number) => {
      const clamped = Math.max(0, Math.min(1, p));
      // Top row glides left as user scrolls down; bottom row glides right in opposite direction.
      const topShift = -6 - clamped * 22;
      const bottomShift = -26 + clamped * 22;
      topTrack.style.transform = `translate3d(${topShift}%, 0, 0)`;
      bottomTrack.style.transform = `translate3d(${bottomShift}%, 0, 0)`;
    };

    // Immediate native scroll listener before GSAP initializes (and fallback if offline).
    let gsapActive = false;
    let rafId = 0;
    const updateFromViewport = () => {
      rafId = 0;
      if (gsapActive || cancelled) return;
      const rect = section.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      const progress = total > 0 ? (window.innerHeight - rect.top) / total : 0.5;
      applyProgress(progress);
    };

    const onScroll = () => {
      if (!rafId && !gsapActive) {
        rafId = requestAnimationFrame(updateFromViewport);
      }
    };

    updateFromViewport();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    loadHeroMotion()
      .then(({ gsap, ScrollTrigger }) => {
        if (cancelled || motion.matches) return;
        gsap.registerPlugin(ScrollTrigger);
        gsapActive = true;
        const driver = { progress: 0 };
        const tween = gsap.to(driver, {
          progress: 1,
          ease: "none",
          onUpdate: () => applyProgress(driver.progress),
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        });
        ScrollTrigger.refresh();
        disposeGsap = () => {
          tween.kill();
          gsapActive = false;
        };
      })
      .catch(() => {
        /* Native scroll listener continues driving the marquee. */
      });

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      disposeGsap?.();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-label="Monarch Flavor spice highlights"
    >
      <div className={styles.rows}>
        <div ref={topTrackRef} className={`${styles.track} ${styles.rowTop}`}>
          {[0, 1, 2].map((copy) => (
            <div key={copy} className={styles.group} aria-hidden={copy > 0 || undefined}>
              {TOP_ITEMS.map((item, idx) => (
                <Fragment key={idx}>
                  <span className={item.variant === "solid" ? styles.topSolid : styles.topOutline}>
                    {item.text}
                  </span>
                  <FourPointStar />
                </Fragment>
              ))}
            </div>
          ))}
        </div>

        <div ref={bottomTrackRef} className={`${styles.track} ${styles.rowBottom}`}>
          {[0, 1, 2].map((copy) => (
            <div key={copy} className={styles.group} aria-hidden={copy > 0 || undefined}>
              {BOTTOM_ITEMS.map((item, idx) => (
                <Fragment key={idx}>
                  <span className={item.variant === "solid" ? styles.bottomSolid : styles.bottomOutline}>
                    {item.text}
                  </span>
                  <FourPointStar />
                </Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
