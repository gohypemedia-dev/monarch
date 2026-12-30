"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ABOUT, BRAND, spiceImg } from "@/data/spices";
import { split, textOf } from "@/components/motion/SplitReveal";
import styles from "./SpiceStory.module.css";
import Sparkles from "@/components/motion/Sparkles";

gsap.registerPlugin(ScrollTrigger, useGSAP);
// Phones: don't re-measure when the address bar shows or hides mid-scroll.
ScrollTrigger.config({ ignoreMobileResize: true });

/** Text whose letters the story reveals; screen readers get the plain text. */
function Letters({ as: Tag = "span", className, children }: { as?: "h2" | "h3" | "p" | "span"; className?: string; children: ReactNode }) {
  return (
    <Tag className={className} data-letters>
      <span className="sr-only">{textOf(children)}</span>
      <span aria-hidden="true">{split(children)}</span>
    </Tag>
  );
}

/**
 * "Our story", told sideways. On every screen size the section pins and
 * vertical scrolling glides the panels horizontally (GSAP ScrollTrigger,
 * smoothed by Lenis): letters blur into place, words drift in at different
 * speeds, cut-out spices float past in parallax, and the photo opens up. Phones get a portrait layout of the
 * same panels. With reduced motion it is a plain vertical story.
 */
export default function SpiceStory() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const track = section.querySelector<HTMLElement>("[data-track]")!;
      const media = gsap.matchMedia();

      media.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 767px)",
        },
        context => {
          const { motion, mobile } = context.conditions as { motion: boolean; mobile: boolean };
          // Hidden on mobile, and plain vertical layout for reduced motion.
          if (!motion || mobile) return;
          const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", section);
          const letterGroups = gsap.utils.toArray<HTMLElement>("[data-letters]", section);
          const hidden = { opacity: 0, filter: "blur(14px)", yPercent: 30, scaleY: 1.4, transformOrigin: "50% 100%" };
          const shown = { opacity: 1, filter: "blur(0px)", yPercent: 0, scaleY: 1, duration: 1.6, ease: "expo.out", clearProps: "filter,transform" };
          letterGroups.forEach(group => gsap.set(group.querySelectorAll("[data-char]"), hidden));
          const revealLetters = (group: HTMLElement, delay = 0) => {
            const chars = group.querySelectorAll("[data-char]");
            gsap.to(chars, { ...shown, delay, stagger: { amount: Math.min(1.2, chars.length * 0.03), from: "random" } });
          };

          /* ---- Every screen size: pin and travel sideways ---- */
          section.dataset.horizontal = "";
          const distance = () =>
            Math.max(
              0,
              panels.reduce((sum, p) => sum + p.getBoundingClientRect().width, 0) -
                document.documentElement.clientWidth,
            );
          const travel = gsap.to(track, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              pin: true,
              start: "top top",
              end: () => `+=${distance()}`,
              scrub: mobile ? 0.5 : 1.2,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              // Declaring a priority makes ScrollTrigger refresh every trigger
              // in page order, so pins created earlier or later stay in sync.
              refreshPriority: 0,
            },
          });
          const inside = (trigger: Element, vars: ScrollTrigger.Vars = {}) => ({
            trigger,
            containerAnimation: travel,
            start: "left right",
            end: "right left",
            invalidateOnRefresh: true, // re-measure viewport-based values after a resize
            ...vars,
          });

          // First panel: its letters gather as the section arrives.
          const [first] = panels;
          const firstPieces = first.querySelectorAll("[data-fade]");
          gsap.set(firstPieces, { opacity: 0, y: 30 });
          ScrollTrigger.create({
            trigger: section,
            start: "top 65%",
            once: true,
            onEnter: () => {
              first.querySelectorAll<HTMLElement>("[data-letters]").forEach((group, i) => revealLetters(group, i * 0.25));
              gsap.to(firstPieces, { opacity: 1, y: 0, duration: 1.5, ease: "expo.out", stagger: 0.15, delay: 0.5 });
            },
          });
          // Later panels: letters gather as each panel slides into view.
          panels.slice(1).forEach(panel => {
            const groups = panel.querySelectorAll<HTMLElement>("[data-letters]");
            const pieces = panel.querySelectorAll("[data-fade]");
            gsap.set(pieces, { opacity: 0, y: 30 });
            ScrollTrigger.create({
              ...inside(panel, { start: "left 72%" }),
              once: true,
              onEnter: () => {
                groups.forEach((group, i) => revealLetters(group, i * 0.2));
                gsap.to(pieces, { opacity: 1, y: 0, duration: 1.5, ease: "expo.out", stagger: 0.15, delay: 0.3 });
              },
            });
          });

          // Cut-out spices drift past at their own depth (parallax).
          gsap.utils.toArray<HTMLElement>("[data-depth]", section).forEach(item => {
            const depth = Number(item.dataset.depth);
            const panel = item.closest("[data-panel]")!;
            const drift = mobile ? 0.05 : 0.22;
            gsap.fromTo(item,
              { x: () => window.innerWidth * drift * depth, rotation: -6 * depth },
              { x: () => -window.innerWidth * drift * depth, rotation: 6 * depth, ease: "none", scrollTrigger: inside(panel, { scrub: true }) },
            );
          });

          // Words glide in together and settle cleanly centered.
          gsap.utils.toArray<HTMLElement>("[data-word]", section).forEach(word => {
            gsap.fromTo(word, { x: () => window.innerWidth * 0.08 }, {
              x: 0, ease: "none",
              scrollTrigger: inside(word.closest("[data-panel]")!, { end: "left 25%", scrub: true }),
            });
          });

          // The photo opens from its right edge while the image inside drifts.
          const frame = section.querySelector<HTMLElement>("[data-photo]");
          if (frame) {
            const panel = frame.closest("[data-panel]")!;
            gsap.fromTo(frame, { clipPath: "inset(0% 0% 0% 100%)" }, {
              clipPath: "inset(0% 0% 0% 0%)", ease: "none",
              scrollTrigger: inside(panel, { end: "left 25%", scrub: true }),
            });
            gsap.fromTo(frame.querySelector("img"), { scale: 1.14, xPercent: -5 }, {
              scale: 1.02, xPercent: 5, ease: "none", scrollTrigger: inside(panel, { scrub: true }),
            });
          }

          return () => {
            delete section.dataset.horizontal;
          };
        },
      );
      return () => media.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="our-story" className={styles.story} aria-label={`The ${BRAND.name} story`}>
      <Sparkles tone="light" density={0.22} />
      <div data-track className={styles.track}>
        {/* 1 · Concept */}
        <div data-panel className={`${styles.panel} ${styles.concept}`}>
          <Image data-depth="0.6" src={spiceImg.ingredient("m02", "left")} alt="" width={520} height={520} sizes="(min-width: 1024px) 20vw, 28vw" className={`${styles.decor} ${styles.decorTopLeft} spice-sway`} />
          <Image data-depth="0.8" src={spiceImg.ingredient("w06", "left")} alt="" width={520} height={520} sizes="(min-width: 1024px) 18vw, 26vw" className={`${styles.decor} ${styles.decorTopRight} spice-sway`} style={{ animationDelay: "-2s", animationDuration: "6.5s" }} />
          <Image data-depth="0.7" src={spiceImg.ingredient("m01", "left")} alt="" width={520} height={520} sizes="(min-width: 1024px) 18vw, 28vw" className={`${styles.decor} ${styles.decorBottomLeft} spice-bob`} style={{ animationDelay: "-1s", animationDuration: "7s" }} />
          <Image data-depth="1" src={spiceImg.ingredient("m05", "left")} alt="" width={520} height={520} sizes="(min-width: 1024px) 20vw, 30vw" className={`${styles.decor} ${styles.decorBottomRight} spice-drift`} style={{ animationDelay: "-3s" }} />
          <Letters as="h2" className={styles.statement}>{ABOUT.headline}</Letters>
          <p data-fade className={styles.body}>{ABOUT.story[0]}</p>
        </div>

        {/* 2 · Giant words */}
        <div data-panel className={`${styles.panel} ${styles.words}`}>
          <div className={styles.wordsGroup}>
            <h2 className={styles.bigWords} aria-label="Regal Heritage & Organic">
              <Letters className={styles.word}>Regal Heritage</Letters>
              <Letters className={`${styles.word} ${styles.wordIndentMore}`}>&amp; Organic</Letters>
            </h2>
            <p data-fade className={styles.typingLine}>Pure, authentic &amp; naturally grown.</p>
          </div>
        </div>

        {/* 3 · Photo */}
        <div data-panel className={`${styles.panel} ${styles.photoPanel}`}>
          <div className={styles.photoGroup}>
            <div data-photo className={styles.photo}>
              <Image src="/spices/plates/journey-source.webp" alt="Freshly sourced whole Indian spices ready to be sealed" fill unoptimized sizes="(min-width: 1024px) 34vw, (min-width: 640px) 560px, 100vw" className={styles.photoImage} />
            </div>
            <div className={styles.caption}>
              <Letters as="h3" className={styles.captionTitle}>Sourced whole, packed fresh</Letters>
              <p data-fade className={styles.body}>
                Whole cardamom, turmeric, red chillies, cinnamon, star anise and cloves—carefully selected and cleaned for peak aroma before packing.
              </p>
            </div>
          </div>
        </div>

        {/* 4 · The spice route */}
        <div data-panel className={`${styles.panel} ${styles.routePanel}`}>
          <span className={styles.routeRing} aria-hidden="true" />
          <Image data-depth="0.8" src={spiceImg.ingredient("w06", "left")} alt="" width={520} height={520} sizes="(min-width: 1024px) 20vw, 32vw" className={`${styles.decor} ${styles.decorTopRight} spice-sway`} style={{ animationDelay: "-2s", animationDuration: "6.5s" }} />
          <Image data-depth="0.7" src={spiceImg.ingredient("m05", "left")} alt="" width={520} height={520} sizes="(min-width: 1024px) 18vw, 30vw" className={`${styles.decor} ${styles.routeDecorTopLeft} spice-drift`} style={{ animationDelay: "-2.5s", animationDuration: "7.5s" }} />
          <Image data-depth="0.6" src={spiceImg.ingredient("m01", "left")} alt="" width={520} height={520} sizes="(min-width: 1024px) 18vw, 30vw" className={`${styles.decor} ${styles.routeDecorLeft} spice-bob`} style={{ animationDelay: "-1s", animationDuration: "7s" }} />
          <Image data-depth="0.9" src={spiceImg.ingredient("m02", "left")} alt="" width={520} height={520} sizes="(min-width: 1024px) 16vw, 28vw" className={`${styles.decor} ${styles.routeDecorRight} spice-drift`} style={{ animationDelay: "-3.5s", animationDuration: "8s" }} />
          <h3 className={styles.routeTitle}>
            <Letters className={styles.routeLine}>The Taste of Bharat</Letters>
            <Letters className={styles.routeAccent}>In Every Kitchen.</Letters>
          </h3>
          <p data-fade className={styles.routeSub}>
            Pure, aromatic Indian spices — from everyday meals to life on the move.
          </p>
          <Link href="/shop" className={styles.routeCta} data-fade>
            Shop All Spices
          </Link>
        </div>
      </div>
    </section>
  );
}
