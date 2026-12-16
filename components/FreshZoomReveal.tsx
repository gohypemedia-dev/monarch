"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { Leaf } from "lucide-react";
import { loadHeroMotion } from "./heroMotion";
import styles from "./FreshZoomReveal.module.css";
import { SPICES, spiceImg } from "@/data/spices";

const LETTERS = ["O", "R", "G", "A", "N", "I", "C"];

const ORGANIC_COUNT = SPICES.filter(spice => spice.line === "Organic").length;

const VIDEO_SRC = "/spices/fresh-hero.mp4";
const VIDEO_POSTER = "/spices/ingredients/fresh_product_frame.png";

/** Whole spices that bob around the word, drifting outwards as the zoom starts. */
const FLOATERS = [
  { pos: "a", src: spiceImg.ingredient("w06", "left") },
  { pos: "b", src: spiceImg.ingredient("m06", "right") },
  { pos: "c", src: spiceImg.ingredient("m01", "left") },
  { pos: "d", src: spiceImg.ingredient("m02", "right") },
];

const CORNERS = ["tl", "tr", "bl", "br"];

const CHIPS = ["Naturally cultivated", "Glass jar · Pouch · Box", "Same regal standard"];

const SEAL_TEXT = "ORGANIC • NATURALLY CULTIVATED • FSSAI REGISTERED • ";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export default function FreshZoomReveal() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLVideoElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const decorRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLVideoElement>(null);

  // Both films loop silently like a GIF: playing whenever the section is on
  // screen, paused (to spare the CPU) once it scrolls away.
  useEffect(() => {
    const section = sectionRef.current;
    const videos = [photoRef.current, clipRef.current].filter((v): v is HTMLVideoElement => !!v);
    if (!section || !videos.length) return;

    const playAll = () => videos.forEach(v => {
      v.muted = true;
      if (v.paused) v.play().catch(() => { /* Autoplay refused: the poster stays. */ });
    });

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) playAll();
      else videos.forEach(v => v.pause());
    }, { rootMargin: "200px 0px" });
    observer.observe(section);

    // Some browsers refuse autoplay until the page has been touched once.
    const onFirstInput = () => playAll();
    window.addEventListener("pointerdown", onFirstInput, { once: true, passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("pointerdown", onFirstInput);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const photo = photoRef.current;
    const mask = maskRef.current;
    const word = wordRef.current;
    const caption = captionRef.current;
    const intro = introRef.current;
    const decor = decorRef.current;
    if (!section || !stage || !photo || !mask || !word || !caption || !intro || !decor) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) {
      stage.dataset.entered = "true";
      return;
    }

    // Letters rise in sequence as soon as the word's top edge comes on screen.
    // (Waiting until it was 80% up the screen left the whole stage, a full
    // viewport of plain cream veil, empty while it scrolled in.) Scrolling
    // back above resets it to replay.
    const checkEntrance = () => {
      const rect = word.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.top < vh * 0.98 && rect.bottom > 0) {
        stage.dataset.entered = "true";
      } else if (stage.getBoundingClientRect().top > vh) {
        delete stage.dataset.entered;
      }
    };

    const smooth = (t: number) => t * t * (3 - 2 * t);

    const paintZoom = (progress: number) => {
      const p = clamp01(progress);

      // Short hold so the word reads, then a zoom into the "A" that starts
      // gently and builds, never jumping.
      const zoomT = clamp01((p - 0.06) / 0.74);
      const scale = 1 + Math.pow(zoomT, 2.6) * 38;
      word.style.transform = `scale(${scale.toFixed(3)})`;

      // The cream veil dissolves gradually while the letters fill the screen,
      // handing over to the video instead of cutting to it.
      const reveal = smooth(clamp01((p - 0.5) / 0.32));
      mask.style.opacity = (1 - reveal).toFixed(3);

      // The video eases out of a slight push-in as it is revealed.
      const photoScale = 1.14 - smooth(clamp01(p / 0.9)) * 0.14;
      photo.style.transform = `scale(${photoScale.toFixed(4)})`;

      intro.style.opacity = (1 - smooth(clamp01((p - 0.04) / 0.16))).toFixed(3);

      // Floating spices, chips and the clip drift outwards and fade as the
      // letters grow, so the zoom has the screen to itself.
      const out = smooth(clamp01((p - 0.03) / 0.22));
      decor.style.opacity = (1 - out).toFixed(3);
      decor.style.setProperty("--out", out.toFixed(3));

      const capEase = smooth(clamp01((p - 0.82) / 0.14));
      caption.style.opacity = capEase.toFixed(3);
      caption.style.transform = `translate3d(0, ${((1 - capEase) * 18).toFixed(2)}px, 0)`;
    };

    let cancelled = false;
    let cleanupGsap: (() => void) | undefined;
    let gsapActive = false;
    let rafId = 0;

    const updateFallback = () => {
      rafId = 0;
      if (cancelled) return;
      checkEntrance();
      if (gsapActive) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      // Sticky stage (phones, short screens): progress runs from the moment the
      // stage docks under the bar until the section's extra length is used up.
      const travel = rect.height - stage.offsetHeight;
      const navHeight = document.querySelector(".monarch-nav")?.getBoundingClientRect().height ?? 0;
      const zoomProgress = travel > 80
        ? (navHeight - rect.top) / travel
        : (vh * 0.4 - rect.top) / (vh * 0.65 + rect.height * 0.35);
      paintZoom(zoomProgress);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateFallback);
      }
    };

    checkEntrance();
    if (!gsapActive) updateFallback();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    loadHeroMotion()
      .then(({ gsap, ScrollTrigger }) => {
        if (cancelled || motion.matches) return;
        gsap.registerPlugin(ScrollTrigger);
        const media = gsap.matchMedia();

        media.add("(min-width: 768px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)", () => {
          gsapActive = true;
          const zoomDriver = { progress: 0 };
          paintZoom(0);
          const zoomTween = gsap.to(zoomDriver, {
            progress: 1,
            ease: "none",
            onUpdate: () => paintZoom(zoomDriver.progress),
            scrollTrigger: {
              trigger: section,
              pin: stage,
              pinSpacing: true,
              anticipatePin: 1,
              // Pin just below the sticky navigation bar.
              start: () => `top ${document.querySelector(".monarch-nav")?.getBoundingClientRect().height ?? 0}px`,
              end: () => `+=${Math.max(window.innerHeight * 1.35, 840)}`,
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          });

          ScrollTrigger.refresh();
          return () => {
            zoomTween.kill();
            gsapActive = false;
            updateFallback();
          };
        });

        cleanupGsap = () => media.revert();
      })
      .catch(() => {
        /* Fallback scroll listener keeps driving the zoom. */
      });

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cleanupGsap?.();
    };
  }, []);

  return (
    <section ref={sectionRef} className={styles.section} aria-label="Organic Indian Spices">
      <div ref={stageRef} className={styles.stage}>
        <div className={styles.photoLayer}>
          <video
            ref={photoRef}
            src={VIDEO_SRC}
            poster={VIDEO_POSTER}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label="Monarch Flavor Turmeric Powder packaging surrounded by orbiting whole Indian spices"
            className={styles.photo}
          />
        </div>

        <div ref={maskRef} className={styles.maskLayer} aria-hidden="true">
          <span ref={wordRef} className={styles.word}>
            {LETTERS.map((char, idx) => (
              <span key={idx} className={styles.letterSlot}>
                <span
                  data-letter
                  className={styles.letter}
                  style={{ "--i": idx } as CSSProperties}
                >
                  {char}
                </span>
              </span>
            ))}
          </span>
        </div>

        {/* Frames the word while the stage scrolls in, so its top half never
            reads as an empty band; fades away once the zoom begins. */}
        <div ref={introRef} className={styles.intro}>
          <p className={styles.introTitle}>The organic collection</p>
          <p className={styles.introNote}>{ORGANIC_COUNT} naturally cultivated spices</p>
        </div>

        <div ref={decorRef} className={styles.decor}>
          {FLOATERS.map((item, idx) => (
            <span
              key={item.pos}
              className={styles.floater}
              data-pos={item.pos}
              style={{ "--d": `${idx * -1.6}s` } as CSSProperties}
              aria-hidden="true"
            >
              <Image src={item.src} alt="" width={560} height={560} className={styles.floaterImg} />
            </span>
          ))}

          <ul className={styles.chips} aria-label="About the organic collection">
            {CHIPS.map(chip => (
              <li key={chip} className={styles.chip}>
                <Leaf size={12} strokeWidth={2} aria-hidden="true" />
                {chip}
              </li>
            ))}
          </ul>

          <figure className={styles.clip}>
            <span className={styles.seal} aria-hidden="true">
              <svg viewBox="0 0 100 100" className={styles.sealText}>
                <defs>
                  <path id="fzr-seal-path" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                </defs>
                <text>
                  <textPath href="#fzr-seal-path" textLength="232">{SEAL_TEXT}</textPath>
                </text>
              </svg>
              <Leaf size={20} strokeWidth={1.75} className={styles.sealIcon} />
            </span>
            <span className={styles.clipMedia}>
              <video
                ref={clipRef}
                src={VIDEO_SRC}
                poster={VIDEO_POSTER}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-hidden="true"
                className={styles.clipVideo}
              />
              <span className={styles.clipLive} aria-hidden="true"><span className={styles.clipDot} />Fresh batch</span>
            </span>
            <figcaption className={styles.clipCaption}>Whole spices, sealed fresh</figcaption>
          </figure>
        </div>

        {/* Gilded corner brackets frame the stage, then the video once revealed. */}
        <div className={styles.frame} aria-hidden="true">
          {CORNERS.map(corner => (
            <span key={corner} className={styles.corner} data-corner={corner} />
          ))}
        </div>

        <div ref={captionRef} className={styles.caption}>
          <h2 className={styles.captionTitle}>Freshness sealed</h2>
          <p className={styles.captionCopy}>
            Milled for aroma and colour, then sealed in glass jars, refill pouches and boxes to keep their fragrance.
          </p>
        </div>
      </div>
    </section>
  );
}
