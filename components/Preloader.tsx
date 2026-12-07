"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { BRAND } from "@/data/spices";
import { Button } from "@/components/ui/button";
import SpiceDust from "@/components/motion/SpiceDust";
import { markIntroOpen, markPageReady } from "./heroMotion";
import styles from "./Preloader.module.css";

// Never hold the page longer than this for slow images; the intro then exits.
const MAX_WAIT_MS = 5000;
// After the first full intro in a tab, reloads play the same intro faster.
const SEEN_KEY = "mf:intro-seen";

/** Letters as separate spans so GSAP can move each one. */
function Chars({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((char, i) =>
        char === " " ? <span key={i}> </span> : <span key={i} data-char className={styles.char}>{char}</span>,
      )}
    </>
  );
}

/**
 * First-load intro. The brand name blurs in letter by letter over gold spice
 * dust (three.js); once the page has loaded, the text clears, an arch window
 * rises from the bottom and opens out to full screen to reveal the page.
 *
 * It lives in the root layout, which persists across in-site navigation, so
 * it runs once per full load; page-to-page navigation uses app/loading.tsx.
 * The burgundy screen is server-rendered so it paints immediately; a CSS
 * failsafe hides it if JavaScript never runs.
 */
export default function Preloader() {
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const skip = useRef<() => void>(() => {});

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    element.style.animation = "none"; // JavaScript is in charge; drop the failsafe.
    // While the intro plays, absorb start-up stalls (a slow frame counts as one
    // normal frame) instead of jumping ahead. Smooth scrolling switches this off
    // again once the intro opens (see SmoothScroll).
    gsap.ticker.lagSmoothing(120, 16);

    let cancelled = false;
    const body = document.body;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden"; // Also pauses Lenis (see SmoothScroll).
    const release = () => {
      if (body.style.overflow === "hidden") body.style.overflow = previousOverflow;
    };

    const pick = (selector: string) => Array.from(element.querySelectorAll<HTMLElement>(selector));
    const titleChars = pick("[data-group='title'] [data-char]");
    const sideChars = pick("[data-group='side'] [data-char]");
    const [arch] = pick("[data-arch]");
    const [crest] = pick("[data-crest]");
    const [script] = pick("[data-script]");
    const [watermark] = pick("[data-watermark]");
    const [frame] = pick("[data-frame]");
    const [bar] = pick("[data-bar]");
    const [progress] = pick("[data-progress]");
    const [caption] = pick("[data-caption]");
    const [dust] = pick("[data-dust]");
    const [skipButton] = pick("[data-skip]");

    const loaded = new Promise<void>(resolve => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", () => resolve(), { once: true });
      window.setTimeout(resolve, MAX_WAIT_MS);
    });

    const finish = () => {
      try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* storage blocked */ }
      release();
      setGone(true);
    };

    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        // Reduced motion: show the name, then simply fade once loaded.
        gsap.set([...titleChars, ...sideChars, crest, watermark, frame, caption], { opacity: 1 });
        gsap.set(script, { clipPath: "inset(0 0% 0 0)" });
        gsap.set(arch, { opacity: 0 });
        element.style.background = "#2b0711";
        loaded.then(() => {
          if (cancelled) return;
          markPageReady();
          markIntroOpen();
          gsap.to(element, { opacity: 0, duration: 0.4, onComplete: finish });
        });
        return;
      }

      let fast = false;
      try { fast = sessionStorage.getItem(SEEN_KEY) === "1"; } catch { /* storage blocked */ }

      // Arch window, parked below the screen. Its huge box-shadow is the
      // burgundy backdrop, so the inside of the arch shows the real page.
      const mobile = window.innerWidth < 768;
      const archWidth = mobile ? window.innerWidth * 0.64 : Math.min(window.innerWidth * 0.27, window.innerHeight * 0.52);
      const archHeight = window.innerHeight * (mobile ? 0.6 : 0.7);
      gsap.set(arch, {
        width: archWidth,
        height: archHeight,
        xPercent: -50,
        x: 0,
        y: archHeight + 40,
        borderTopLeftRadius: archWidth / 2,
        borderTopRightRadius: archWidth / 2,
      });

      /* ---- Intro: the name assembles ---- */
      // Long, soft eases throughout: letters drift into focus rather than snap.
      const letterIn = { opacity: 1, filter: "blur(0px)", yPercent: 0, scaleY: 1, duration: 1.7, ease: "expo.out" };
      // A lighter blur than before: large blurs are costly to redraw each frame on phones.
      gsap.set([...titleChars, ...sideChars], { opacity: 0, filter: "blur(10px)", yPercent: 30, scaleY: 1.5, transformOrigin: "50% 100%", force3D: true });
      const intro = gsap.timeline({ paused: true })
        .fromTo(frame, { opacity: 0 }, { opacity: 1, duration: 1.8, ease: "sine.out" }, 0.2)
        .fromTo(watermark, { opacity: 0, scale: 1.14 }, { opacity: 1, scale: 1, duration: 3.6, ease: "power2.out" }, 0.1)
        .fromTo(crest, { opacity: 0, scale: 0.8, filter: "blur(10px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1.6, ease: "expo.out" }, 0.2)
        .to(titleChars, { ...letterIn, stagger: { amount: 1.3, from: "random" } }, 0.5)
        .to(sideChars, { ...letterIn, stagger: { amount: 1, from: "random" } }, 1)
        .fromTo(script, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.9, ease: "power2.inOut" }, 1.5)
        .fromTo(caption, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.3, ease: "expo.out" }, 1.8)
        .fromTo(bar, { scaleY: 0 }, { scaleY: 0.7, duration: 3, ease: "sine.inOut" }, 0.5)
        .to({}, { duration: 0.5 }); // a short hold on the finished name
      intro.timeScale(fast ? 1.35 : 1);
      // Start only once the page has settled, so the first frames are smooth:
      // wait for the display font (otherwise the letters jump when it swaps in)
      // and for two quiet frames after hydration. Never wait more than 1.2 s.
      const fontsReady = (document.fonts?.ready ?? Promise.resolve()).then(() => undefined);
      Promise.race([fontsReady, new Promise<void>(resolve => window.setTimeout(resolve, 1200))]).then(() => {
        requestAnimationFrame(() => requestAnimationFrame(() => { if (!cancelled) intro.play(); }));
      });
      const introDone = new Promise<void>(resolve => intro.eventCallback("onComplete", () => resolve()));

      // Navigation bar items drop in once the page is revealed.
      const navItems = Array.from(document.querySelectorAll<HTMLElement>(".monarch-nav .site-container > *"));

      /* ---- Exit: the text clears, the arch rises and opens ---- */
      let exiting = false;
      const exit = (skipped: boolean) => ctx.add(() => {
        if (exiting || cancelled) return;
        exiting = true;
        intro.pause();
        gsap.set(navItems, { opacity: 0, y: -18 });
        const tl = gsap.timeline({ defaults: { ease: "power4.inOut" }, onComplete: finish })
          .to(bar, { scaleY: 1, duration: 0.6, ease: "power2.out" })
          .addLabel("out")
          .to(titleChars, { opacity: 0, filter: "blur(14px)", yPercent: -25, duration: 0.9, ease: "power2.in", stagger: { amount: 0.55, from: "random" } }, "out")
          .to(script, { opacity: 0, filter: "blur(12px)", duration: 0.8, ease: "power2.in" }, "out+=0.15")
          .to([progress, caption, skipButton], { opacity: 0, duration: 0.6, ease: "sine.out" }, "out")
          .add(() => markPageReady(), "out+=0.55")
          .to(arch, { y: 0, duration: 1.7 }, "out+=0.55")
          .to([watermark, dust], { opacity: 0, duration: 1.4, ease: "sine.out" }, "out+=0.55")
          .addLabel("open", ">-0.15")
          .to(arch, {
            width: window.innerWidth + 4,
            height: window.innerHeight + 4,
            borderTopLeftRadius: 0,
            borderTopRightRadius: 0,
            outlineOffset: 0,
            outlineColor: "rgba(227, 189, 120, 0)",
            duration: 2,
            ease: "expo.inOut",
          }, "open")
          .add(() => markIntroOpen(), "open+=0.9")
          .to(sideChars, { opacity: 0, filter: "blur(12px)", duration: 0.8, ease: "power2.in", stagger: { amount: 0.45, from: "random" } }, "open")
          .to(crest, { opacity: 0, rotationY: 90, duration: 0.8, ease: "power2.in" }, "open")
          .to(frame, { opacity: 0, duration: 0.8, ease: "sine.out" }, "open")
          .to(navItems, { opacity: 1, y: 0, duration: 1.3, ease: "expo.out", stagger: 0.12, clearProps: "opacity,transform" }, "open+=1.1");
        element.dataset.leaving = "";
        tl.timeScale(skipped ? 1.8 : fast ? 1.3 : 1);
      });
      skip.current = () => exit(true);

      Promise.all([loaded, introDone]).then(() => exit(false));
    }, element);

    return () => {
      cancelled = true;
      skip.current = () => {};
      ctx.revert();
      release();
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} data-preloader className={styles.preloader}>
      <div data-arch className={styles.arch} />
      {/* Starts a moment after the letters, so creating it doesn't stall their first frames */}
      <SpiceDust className={styles.dust} data-dust waitForIntro={false} startDelay={1100} />
      <div className={styles.watermarkWrap} aria-hidden="true">
        <span data-watermark className={styles.watermark}>Monarch</span>
      </div>
      <div data-frame className={styles.frame} aria-hidden="true" />

      <div className={styles.crestWrap} aria-hidden="true">
        <img data-crest src="/spices/brand/crest.webp" alt="" className={styles.crest} />
      </div>

      <p data-group="side" className={`${styles.side} ${styles.sideLeft}`} aria-hidden="true"><Chars text="The Regal" /></p>
      <p data-group="side" className={`${styles.side} ${styles.sideRight}`} aria-hidden="true"><Chars text="Taste of" /></p>

      <div className={styles.center} aria-hidden="true">
        <div data-group="title" className={styles.title}>
          <span className={styles.lineTop}><Chars text="Monarch" /></span>
          <span className={styles.lineBottom}><Chars text="Flavor" /></span>
          <span data-script className={styles.script}>Bharat</span>
        </div>
        <span data-progress className={styles.progress}><span data-bar className={styles.bar} /></span>
      </div>

      <p data-caption className={styles.caption} aria-hidden="true">
        {BRAND.tm}<br />{BRAND.tagline}.
      </p>

      <Button
        data-skip
        type="button"
        variant="ghost"
        size="sm"
        className={styles.skip}
        onClick={() => skip.current()}
      >
        Skip intro
      </Button>
      <span className="sr-only" role="status">Loading {BRAND.name}</span>
    </div>
  );
}
