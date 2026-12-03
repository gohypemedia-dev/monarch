"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { loadHeroMotion } from "./heroMotion";
import styles from "./FreshZoomReveal.module.css";

const LETTERS = ["O", "R", "G", "A", "N", "I", "C"];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export default function FreshZoomReveal() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLVideoElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const photo = photoRef.current;
    const mask = maskRef.current;
    const word = wordRef.current;
    const caption = captionRef.current;
    if (!section || !stage || !photo || !mask || !word || !caption) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) {
      stage.dataset.entered = "true";
      return;
    }

    photo.play().catch(() => { /* Autoplay muted video when permitted. */ });

    // Trigger fast bottom-up rise when the white stage enters view; reset when scrolled back above.
    const checkEntrance = () => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.top <= vh * 0.72 && rect.bottom > 0) {
        stage.dataset.entered = "true";
      } else if (rect.top > vh * 0.94) {
        delete stage.dataset.entered;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            stage.dataset.entered = "true";
          } else if (entry.boundingClientRect.top > window.innerHeight * 0.85) {
            delete stage.dataset.entered;
          }
        });
      },
      { threshold: [0, 0.25] },
    );
    observer.observe(section);

    const paintZoom = (progress: number) => {
      const p = clamp01(progress);
      const zoomRaw = clamp01((p - 0.14) / 0.7);
      const zoomEase = Math.pow(zoomRaw, 2.25);
      const scale = 1 + zoomEase * 32;
      word.style.transform = `scale(${scale.toFixed(3)})`;

      const photoScale = 1.08 - p * 0.08;
      photo.style.transform = `scale(${photoScale.toFixed(4)})`;

      const maskFade = clamp01((p - 0.74) / 0.14);
      mask.style.opacity = String(1 - maskFade);

      const capEase = clamp01((p - 0.76) / 0.15);
      caption.style.opacity = String(capEase);
      caption.style.transform = `translate3d(0, ${(1 - capEase) * 18}px, 0)`;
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
      const zoomProgress = (vh * 0.4 - rect.top) / (vh * 0.65 + rect.height * 0.35);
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
              start: "top top",
              end: () => `+=${Math.max(window.innerHeight * 1.35, 840)}`,
              scrub: 0.75,
              invalidateOnRefresh: true,
              onEnter: () => {
                stage.dataset.entered = "true";
              },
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
      observer.disconnect();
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
            src="/spices/fresh-hero.mp4"
            poster="/spices/ingredients/fresh_product_frame.png"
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

        <div ref={captionRef} className={styles.caption}>
          <p className={styles.captionEyebrow}>
            <span>03</span>
            <span aria-hidden="true" />
            <span>Freshness Sealed</span>
          </p>
          <p className={styles.captionTitle}>
            Milled fresh in small batches to lock in colour, oil and aroma.
          </p>
        </div>
      </div>
    </section>
  );
}
