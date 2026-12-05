"use client";

import { useEffect, useState } from "react";
import { DotsLoader } from "@/components/ui/3-dots-loader";
import { BRAND } from "@/data/spices";
import { markPageReady } from "./heroMotion";
import styles from "./Preloader.module.css";

// Shortest time the loader stays up, counted from the start of the page load,
// so it reads as an intro rather than a flash. The page still loads underneath.
const MIN_VISIBLE_MS = 900;
// Never hold the page longer than this, even if an image is slow.
const MAX_WAIT_MS = 5000;
const FADE_MS = 600;

/**
 * Loader shown on a full page load or reload. It lives in the root layout,
 * which persists across in-site navigation, so it runs once per load; page
 * to page navigation uses app/loading.tsx instead.
 */
export default function Preloader() {
  const [phase, setPhase] = useState<"show" | "leaving" | "gone">("show");

  useEffect(() => {
    let leaveTimer = 0;
    let goneTimer = 0;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      const wait = Math.max(0, MIN_VISIBLE_MS - performance.now());
      leaveTimer = window.setTimeout(() => {
        setPhase("leaving");
        markPageReady();
        goneTimer = window.setTimeout(() => setPhase("gone"), FADE_MS);
      }, wait);
    };
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
    const safety = window.setTimeout(finish, MAX_WAIT_MS);
    return () => {
      window.removeEventListener("load", finish);
      window.clearTimeout(safety);
      window.clearTimeout(leaveTimer);
      window.clearTimeout(goneTimer);
    };
  }, []);

  if (phase === "gone") return null;
  return (
    <div data-preloader className={styles.preloader} data-leaving={phase === "leaving" || undefined} aria-hidden={phase === "leaving" || undefined}>
      <div className={styles.inner}>
        <DotsLoader size={110} label={`Loading ${BRAND.name}`} />
        <p className={styles.name}>{BRAND.name}</p>
      </div>
    </div>
  );
}
