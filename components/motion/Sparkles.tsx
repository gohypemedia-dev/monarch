"use client";

import SpiceDust from "./SpiceDust";
import styles from "./Sparkles.module.css";

/**
 * The intro's gold sparkles as a background layer for a section. Put it as
 * the first child of a `relative` (and ideally `overflow-hidden`) section and
 * keep the section's content above it (e.g. `relative z-[1]`).
 */
export default function Sparkles({ tone = "dark", density = 0.35 }: { tone?: "dark" | "light"; density?: number }) {
  return <SpiceDust tone={tone} density={density} className={styles.layer} />;
}
