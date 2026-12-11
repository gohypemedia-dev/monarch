"use client";

import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import styles from "./atlas/IndiaMap.module.css";

/*
 * Simplified outline of India, hand-traced from approximate coordinates and
 * drawn on the same box the spice knowledge pins use: x and y are 0–100 % of
 * a box spanning roughly 67.5°E–93°E and 37°N–6.5°N. The north-east and
 * Sri Lanka sit just outside that box, so the SVG overflows to the right and
 * bottom on purpose.
 */
const INDIA =
  "M27.7 0.2L31.6 1.0L35.5 3.3L40.2 5.2L44.9 4.9L50.0 5.5L49.2 8.1L46.1 9.4L44.1 12.4L46.5 14.7L44.1 16.9L44.5 19.5L48.4 21.2L52.3 22.5L49.6 25.7L49.2 27.0L53.5 28.7L58.2 31.3L62.1 31.6L65.2 31.9L69.1 33.6L73.4 34.2L77.7 34.9L80.5 34.5L80.5 31.6L81.2 29.3L83.6 31.9L83.6 33.2L87.1 33.7L91.0 33.4L95.7 33.2L94.9 30.9L97.3 30.1L102.0 27.7L106.3 25.7L109.8 25.4L112.1 25.1L113.7 26.7L116.8 28.7L115.6 30.6L112.5 31.6L108.6 33.9L107.8 36.2L105.9 38.4L105.1 41.7L102.3 42.7L100.8 45.3L100.4 47.9L98.4 49.2L97.3 46.3L96.9 43.3L95.7 41.4L94.5 43.3L93.8 45.9L92.6 44.0L93.4 42.0L96.1 40.7L97.3 39.4L93.8 38.9L89.5 38.9L87.5 38.1L87.3 36.2L85.2 36.2L82.4 34.9L80.9 36.2L82.0 38.1L80.5 40.4L82.8 42.0L83.2 45.0L83.6 47.9L84.4 50.2L81.2 50.5L78.5 50.5L75.8 52.1L75.4 54.4L73.8 56.0L69.1 57.3L66.8 59.3L62.9 61.9L58.6 64.8L57.4 66.8L54.3 67.8L52.3 69.4L49.6 71.3L49.2 75.6L50.0 78.2L48.8 81.4L48.0 84.0L48.2 87.3L46.1 87.6L44.5 90.2L41.8 91.9L39.3 94.5L37.5 93.8L35.5 91.9L34.2 88.3L32.4 84.0L30.1 80.8L28.5 77.9L27.0 73.3L24.6 69.7L23.0 66.1L21.5 61.6L20.9 59.0L20.5 55.0L20.7 52.1L19.9 49.5L19.1 48.2L18.2 49.8L16.0 51.8L13.3 53.3L10.5 52.4L8.2 50.5L5.9 48.2L8.2 47.6L11.3 46.3L9.4 46.1L6.6 46.6L4.3 45.6L2.7 44.0L4.7 41.7L8.2 41.9L12.1 41.4L14.1 40.7L12.9 38.1L10.9 36.5L10.2 34.2L7.8 32.9L8.2 31.6L10.9 29.6L13.7 29.8L17.2 28.0L19.1 25.7L22.7 23.3L25.2 22.1L27.3 20.0L27.7 17.6L30.1 15.6L28.1 14.0L25.4 13.7L23.8 12.7L23.8 10.1L22.7 8.1L20.7 5.9L19.9 3.6L23.0 1.6L25.4 0.7Z";
const LANKA = "M48.2 88.9L50.0 89.6L53.1 93.2L55.9 96.7L55.5 99.7L52.7 101.0L49.2 101.0L48.2 98.0L48.0 94.1Z";

/** Width/height of the 0–100 pin box once longitude is scaled for latitude. */
const BOX_ASPECT = 0.775;
/** How far the drawing extends past the pin box (map units). */
const EXTRA_X = 20;
const EXTRA_Y = 3;
/** Extruded slabs under the map surface (px below it). */
const SLABS = [2, 4, 6, 8, 10];

type IndiaMapProps = {
  /** Pin position in % of the pin box (spiceKnowledge(id).pin). */
  pin: { x: number; y: number };
  /** Pin colour (a spice accent). */
  color?: string;
  /** Light colour of the beacon's beam (a lighter spice accent). */
  glow?: string;
  /** Changes whenever the pin should rise again (e.g. the spice id). */
  pinKey?: string;
  className?: string;
  /** Accessible description, e.g. "Map of India marking Kerala". */
  label: string;
};

/**
 * India drawn as a raised slab lying back in perspective, with a light
 * beacon standing up from the pin.
 */
export default function IndiaMap({ pin, color = "#9c6d26", glow = "#e3bd78", pinKey = "", className = "", label }: IndiaMapProps) {
  const outer = ((100 + EXTRA_X) * BOX_ASPECT) / (100 + EXTRA_Y);
  const shape = (cls: string, z?: number) => (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={`${styles.svg} ${cls}`}
      style={z ? ({ "--z": `${-z}px` } as CSSProperties) : undefined}
      aria-hidden="true"
      focusable="false"
    >
      <path d={INDIA} />
      <path d={LANKA} />
    </svg>
  );

  return (
    <figure className={`${styles.map} ${className}`} role="img" aria-label={label}>
      <div className={styles.plane} style={{ aspectRatio: outer, "--pin": color, "--glow": glow } as CSSProperties}>
        <span className={styles.ground} aria-hidden="true" />
        <div className={styles.box} style={{ width: `${(100 / (100 + EXTRA_X)) * 100}%`, height: `${(100 / (100 + EXTRA_Y)) * 100}%` }}>
          {SLABS.map(z => (
            <span key={z} className={styles.slabWrap}>{shape(styles.slab, z)}</span>
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`${styles.svg} ${styles.top}`} aria-hidden="true" focusable="false">
            <defs>
              <pattern id="mf-india-dots" width="2.2" height="1.7" patternUnits="userSpaceOnUse">
                <ellipse cx="1.1" cy="0.85" rx="0.36" ry="0.28" fill="currentColor" />
              </pattern>
              <linearGradient id="mf-india-land" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fffaf0" />
                <stop offset="100%" stopColor="#efe1c6" />
              </linearGradient>
            </defs>
            <path d={INDIA} className={styles.land} vectorEffect="non-scaling-stroke" />
            <path d={INDIA} fill="url(#mf-india-dots)" className={styles.dots} />
            <path d={LANKA} className={styles.land} vectorEffect="non-scaling-stroke" />
          </svg>

          <span className={styles.pinLayer} style={{ transform: `translate(${pin.x}%, ${pin.y}%)` }} aria-hidden="true">
            <span className={styles.pin}>
              <span className={styles.pulse} />
              <span className={styles.pulse} data-late />
              <span className={styles.base} />
              <span className={styles.beamStand}>
                <motion.span
                  key={pinKey}
                  className={styles.beam}
                  initial={{ scaleY: 0, opacity: 0 }}
                  animate={{ scaleY: 1, opacity: 1 }}
                  transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className={styles.orb} />
                </motion.span>
              </span>
            </span>
          </span>
        </div>
      </div>
    </figure>
  );
}
