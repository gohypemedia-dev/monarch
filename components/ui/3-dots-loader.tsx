import type { CSSProperties } from "react";
import styles from "./3-dots-loader.module.css";

/**
 * Gooey three-dot loader in the Monarch maroons. `size` is the box in px;
 * `label` is announced to screen readers.
 */
export function DotsLoader({
  size = 120,
  label = "Loading",
  className = "",
}: {
  size?: number;
  label?: string;
  className?: string;
}) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={`${styles.loader} ${className}`}
      style={{ "--size": `${size}px`, "--k": size / 200 } as CSSProperties}
    >
      <span className={styles.scaler} aria-hidden="true">
        <span className={styles.stage}>
          <span className={`${styles.dot} ${styles.dot1}`} />
          <span className={`${styles.dot} ${styles.dot2}`} />
          <span className={`${styles.dot} ${styles.dot3}`} />
        </span>
      </span>
      <svg className={styles.filter} aria-hidden="true" focusable="false">
        <defs>
          <filter id="mf-goo-loader">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -7" />
          </filter>
        </defs>
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** Same name as the original snippet, for drop-in use. */
export const Component = DotsLoader;
