"use client";

import { Fragment, useEffect, useRef } from "react";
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

    // Each track holds three identical groups; shifting by exactly one group
    // width and wrapping gives a seamless, endless loop.
    let topWidth = 0;
    let bottomWidth = 0;
    const measure = () => {
      topWidth = (topTrack.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
      bottomWidth = (bottomTrack.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(topTrack);
    document.fonts?.ready.then(measure).catch(() => undefined);

    const BASE_SPEED = 38; // px per second while idle
    let topX = 0;
    let bottomX = 0;
    let boost = 0; // eased extra speed from scrolling, px per second
    let lastScroll = window.scrollY;
    let lastTime = 0;
    let frame = 0;
    let visible = false;

    const tick = (time: number) => {
      frame = 0;
      if (!visible) return;
      const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0;
      lastTime = time;

      // Scroll speed (px/s) nudges the rows forward; reversing the scroll
      // reverses them. Easing toward it keeps the change velvet-smooth.
      const scrollY = window.scrollY;
      const scrollSpeed = dt > 0 ? (scrollY - lastScroll) / dt : 0;
      lastScroll = scrollY;
      const target = Math.max(-900, Math.min(900, scrollSpeed * 0.45));
      boost += (target - boost) * Math.min(1, dt * 4);

      const speed = BASE_SPEED + boost;
      if (topWidth > 0) topX = (((topX + speed * dt) % topWidth) + topWidth) % topWidth;
      if (bottomWidth > 0) bottomX = (((bottomX + speed * 0.8 * dt) % bottomWidth) + bottomWidth) % bottomWidth;

      topTrack.style.transform = `translate3d(${(-topX).toFixed(2)}px, 0, 0)`;
      bottomTrack.style.transform = `translate3d(${(bottomX - bottomWidth).toFixed(2)}px, 0, 0)`;
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame) return;
      lastTime = 0;
      lastScroll = window.scrollY;
      frame = requestAnimationFrame(tick);
    };

    // Only animate while the band is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    }, { rootMargin: "100px 0px" });
    observer.observe(section);

    const onMotionChange = () => {
      if (!motion.matches) return;
      visible = false;
      topTrack.style.removeProperty("transform");
      bottomTrack.style.removeProperty("transform");
    };
    motion.addEventListener("change", onMotionChange);

    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", onMotionChange);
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
