import type { CSSProperties } from "react";
import { BRAND } from "@/data/spices";
import styles from "./loading.module.css";

/** Letters that blur into focus in a scattered order (CSS only, no JavaScript). */
function Letters({ text, offset = 0 }: { text: string; offset?: number }) {
  const letters = Array.from(text);
  return (
    <>
      {letters.map((char, i) => (
        <span key={i} className={styles.char} style={{ "--i": ((i * 5 + offset) % letters.length) + offset * 0.5 } as CSSProperties}>
          {char}
        </span>
      ))}
    </>
  );
}

/**
 * Shown instantly while a page loads during in-site navigation. It matches the
 * first-load intro: burgundy screen, crest, the condensed brand name blurring
 * into focus, the script word and a pulsing load line.
 */
export default function Loading() {
  return (
    <main className={styles.screen} role="status" aria-label={`Loading ${BRAND.name}`}>
      <img src={BRAND.crest} alt="" className={styles.crest} />
      <div className={styles.title} aria-hidden="true">
        <span className={styles.lineTop}><Letters text="Monarch" /></span>
        <span className={styles.lineBottom}><Letters text="Flavor" offset={2} /></span>
        <span className={styles.script}>Bharat</span>
      </div>
      <span className={styles.progress} aria-hidden="true"><span className={styles.bar} /></span>
    </main>
  );
}
