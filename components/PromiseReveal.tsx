"use client";

import { Fragment, useEffect, useRef } from "react";
import { ClipboardCheck, Leaf, Recycle } from "lucide-react";
import { loadHeroMotion } from "./heroMotion";
import FssaiMark from "./FssaiMark";
import styles from "./PromiseReveal.module.css";

type Token =
  | { type: "word"; text: string; accent?: boolean }
  | { type: "pill"; src: string; alt: string; bg: string };

interface PhraseChunk {
  text: string;
  accent?: boolean;
  pillAfter?: { src: string; alt: string; bg: string };
}

// Every claim here comes from the brand's process and promise (data/spices.ts).
const CHUNKS: PhraseChunk[] = [
  { text: "Every batch of whole seeds and pods" },
  {
    text: "is sorted, cleaned of impurities, dried to the right moisture and, for our powders, milled for aroma and colour. Then it is sealed in",
    pillAfter: {
      src: "/spices/ingredients/pill_milled_spices.webp",
      alt: "Monarch Flavor milled spices and glass jar",
      bg: "#f7e3de",
    },
  },
  { text: "glass jars, refill pouches and boxes to keep its fragrance. Nothing here is" },
  { text: "artificial,", accent: true },
  { text: "nothing is" },
  { text: "diluted,", accent: true },
  { text: "and no filler is ever added." },
  { text: "Bharat’s heritage, only purer.", accent: true },
];

const PROOF = [
  "FSSAI registered",
  "Checked batch by batch before packing",
  "No added fillers or artificial colours",
  "Refill pouches, less plastic",
];

const TOKENS: Token[] = (() => {
  const out: Token[] = [];
  CHUNKS.forEach((chunk, chunkIndex) => {
    const words = chunk.text.split(" ");
    words.forEach((word) => {
      out.push({ type: "word", text: word, accent: chunk.accent });
    });
    if (chunkIndex === 0) {
      out.push({
        type: "pill",
        src: "/spices/ingredients/pill_whole_spices.webp",
        alt: "Whole Indian spices flatlay",
        bg: "#e5e1dc",
      });
    }
    if (chunk.pillAfter) {
      out.push({ type: "pill", ...chunk.pillAfter });
    }
  });
  return out;
})();

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function PromiseReveal() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    const items = Array.from(stage.querySelectorAll<HTMLElement>("[data-token]"));
    const count = items.length;
    if (count === 0) return;

    const paint = (progress: number) => {
      const p = clamp01(progress);
      const head = p * (count + 5);
      items.forEach((el, i) => {
        if (el.dataset.pill === "true") {
          const raw = clamp01((head - i) / 5.5);
          const eased = easeInOutCubic(raw);
          const fade = clamp01((raw - 0.08) / 0.92);
          el.style.width = `${(eased * 2.4).toFixed(4)}em`;
          el.style.marginRight = `${(eased * 0.24).toFixed(4)}em`;
          el.style.borderWidth = eased > 0.03 ? "1px" : "0px";
          el.style.opacity = String(fade);
          el.style.transform = `scale(${0.86 + eased * 0.14})`;
        } else {
          const local = clamp01((head - i) / 4.2);
          const smooth = local * local * (3 - 2 * local);
          const base = el.dataset.accent === "true" ? 0.2 : 0.16;
          el.style.opacity = String(base + smooth * (1 - base));
        }
      });
    };

    let cancelled = false;
    let cleanupGsap: (() => void) | undefined;
    let gsapActive = false;
    let rafId = 0;

    const updateFallback = () => {
      rafId = 0;
      if (gsapActive || cancelled) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = (vh * 0.78 - rect.top) / (vh * 0.55 + rect.height * 0.5);
      paint(progress);
    };

    const onScroll = () => {
      if (!rafId && !gsapActive) {
        rafId = requestAnimationFrame(updateFallback);
      }
    };

    updateFallback();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    loadHeroMotion()
      .then(({ gsap, ScrollTrigger }) => {
        if (cancelled || motion.matches) return;
        gsap.registerPlugin(ScrollTrigger);
        const media = gsap.matchMedia();

        media.add("(min-width: 768px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)", () => {
          gsapActive = true;
          const driver = { progress: 0.05 };
          paint(driver.progress);

          const tween = gsap.to(driver, {
            progress: 1,
            ease: "none",
            onUpdate: () => paint(driver.progress),
            scrollTrigger: {
              trigger: section,
              pin: stage,
              pinSpacing: true,
              anticipatePin: 1,
              // Pin just below the sticky navigation bar.
              start: () => `top ${document.querySelector(".monarch-nav")?.getBoundingClientRect().height ?? 0}px`,
              end: () => `+=${Math.max(window.innerHeight * 1.45, 900)}`,
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          });

          ScrollTrigger.refresh();
          return () => {
            tween.kill();
            gsapActive = false;
            updateFallback();
          };
        });

        cleanupGsap = () => media.revert();
      })
      .catch(() => {
        /* Fallback scroll listener keeps revealing text without GSAP. */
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
    <section ref={sectionRef} className={styles.section} aria-labelledby="promise-heading">
      <div ref={stageRef} className={styles.stage}>
        <div className={styles.inner}>
          <h2 id="promise-heading" className={`section-title ${styles.heading}`}>The promise</h2>

          <p className={styles.copy}>
            {TOKENS.map((token, idx) => {
              const needsSpaceAfter = token.type === "word" && idx < TOKENS.length - 1;
              return (
                <Fragment key={idx}>
                  {token.type === "word" ? (
                    <span
                      data-token
                      data-accent={token.accent ? "true" : undefined}
                      className={`${styles.word} ${token.accent ? styles.accent : ""}`}
                    >
                      {token.text}
                    </span>
                  ) : (
                    <span
                      data-token
                      data-pill="true"
                      className={styles.pill}
                      style={{ backgroundColor: token.bg }}
                    >
                      <img
                        src={token.src}
                        alt={token.alt}
                        className={styles.pillImage}
                        loading="eager"
                        decoding="async"
                      />
                    </span>
                  )}
                  {needsSpaceAfter ? " " : null}
                </Fragment>
              );
            })}
          </p>
        </div>

        {/* Proof points close the stage, so the pinned frame ends on substance
            rather than an empty band before the next section. */}
        <ul className={styles.proof} aria-label="What the promise means">
          {PROOF.map((point, index) => (
            <li key={point}>
              {index === 0 ? (
                <>
                  <FssaiMark height={17} chip />
                  <span>Registered</span>
                </>
              ) : (
                <>
                  {index === 1 && <ClipboardCheck size={16} strokeWidth={1.9} className="shrink-0 text-[#812b44]" aria-hidden="true" />}
                  {index === 2 && <Leaf size={16} strokeWidth={1.9} className="shrink-0 text-[#2c6127]" aria-hidden="true" />}
                  {index === 3 && <Recycle size={16} strokeWidth={1.9} className="shrink-0 text-[#2c6127]" aria-hidden="true" />}
                  <span>{point}</span>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
