"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { loadHeroMotion } from "./heroMotion";
import styles from "./CompanyPhilosophy.module.css";
import SplitReveal from "@/components/motion/SplitReveal";

export default function CompanyPhilosophy() {
  const founderNote = useRef<HTMLElement>(null);
  const spoonRef = useRef<HTMLImageElement>(null);
  // The spoon illustration is optional; if the asset is missing, hide it
  // instead of showing a broken-image box.
  const [spoonFailed, setSpoonFailed] = useState(false);

  useEffect(() => {
    const root = founderNote.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const letter = root.querySelector<HTMLElement>("blockquote");
    if (!letter) return;
    const words = Array.from(letter.querySelectorAll<HTMLElement>("[data-note-word]"));
    let frame = 0;
    let disposed = false;
    let spoonTween: { kill: () => void } | undefined;
    const update = () => {
      frame = 0;
      if (disposed) return;
      const bounds = letter.getBoundingClientRect();
      const scrollProgress = Math.max(0, Math.min(1,
        (window.innerHeight * .85 - bounds.top) / (bounds.height + window.innerHeight * .3)));
      const revealedWords = scrollProgress * (words.length + 3);
      words.forEach((word, index) => {
        const progress = reduced.matches ? 1 : Math.max(0, Math.min(1, (revealedWords - index) / 3));
        word.style.opacity = String(.18 + progress * .82);
      });
    };
    const schedule = () => { if (!frame && !disposed) frame = requestAnimationFrame(update); };
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    schedule();
    document.fonts.ready.then(schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);

    loadHeroMotion()
      .then(({ gsap, ScrollTrigger }) => {
        if (disposed || reduced.matches || !spoonRef.current) return;
        gsap.registerPlugin(ScrollTrigger);
        spoonTween = gsap.to(spoonRef.current, {
          x: "25%",
          ease: "power1.out",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
          },
        });
        ScrollTrigger.refresh();
      })
      .catch(() => {
        /* Content remains visible if GSAP fails to load. */
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      spoonTween?.kill();
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
      root.querySelectorAll<HTMLElement>("[data-note-word]").forEach(word => {
        word.style.removeProperty("opacity");
      });
    };
  }, []);
  return (
    <section id="philosophy" className={styles.section} aria-labelledby="origin-heading">
      <div className="site-container">
        <header ref={founderNote} className={styles.founderIntro}>
          <div className={styles.founderTop}>
            <div>
              <SplitReveal as="h2" id="origin-heading" className="section-title">A note from our founders</SplitReveal>
            </div>
            {!spoonFailed && (
              <div className={styles.spoonWrap} aria-hidden="true" data-section-reveal>
                <Image
                  ref={spoonRef}
                  src="/spices/ingredients/Gemini_Generated_Image_spoon.png"
                  alt=""
                  width={3759}
                  height={1048}
                  className={styles.spoonImage}
                  onError={() => setSpoonFailed(true)}
                />
              </div>
            )}
          </div>
          <figure className={styles.founderCard}>
            <span className={styles.quoteMark} aria-hidden="true">&ldquo;</span>
            <blockquote className={styles.founderLetter}>
              <p data-note-text className={styles.revealParagraph}>{"We started Monarch Flavor because we believe food should be pure, flavourful and nourishing. India’s spice tradition is one of the world’s oldest and richest culinary heritages, and it deserves to reach every kitchen exactly as it should taste.".split(" ").map((word, index) => <span key={index}><span data-note-word className={styles.revealWord}>{word}</span>{" "}</span>)}</p>
              <p data-note-text className={styles.revealParagraph}>{"So we combine that centuries-old heritage with modern standards of quality, hygiene and packaging. We select spices for their aroma, colour, texture and flavour, with no added fillers or artificial colours.".split(" ").map((word, index) => <span key={index}><span data-note-word className={styles.revealWord}>{word}</span>{" "}</span>)}</p>
              <p data-note-text className={styles.revealParagraph}>{"Whether it is a Regal Heritage masala or an Organic whole spice, our approach stays the same: preserve the essential oils, check every batch, and pack it fresh in a glass jar, refill pouch or box.".split(" ").map((word, index) => <span key={index}><span data-note-word className={styles.revealWord}>{word}</span>{" "}</span>)}</p>
              <p data-note-text className={styles.revealParagraph}>{"From home cooks to retailers, wholesalers and export partners, thank you for bringing Monarch Flavor into your kitchen and onto your shelves. We look forward to sharing the taste of Bharat with you.".split(" ").map((word, index) => <span key={index}><span data-note-word className={styles.revealWord}>{word}</span>{" "}</span>)}</p>
            </blockquote>
            <figcaption className={styles.founderFooter}>
              <div className={styles.founderSignature}><strong>With gratitude,</strong><span>The Founders, Monarch Flavor</span></div>
              <span className={styles.founderPromise}><span aria-hidden="true" />Rooted in Heritage. Defined by Excellence.</span>
            </figcaption>
          </figure>
        </header>
      </div>
    </section>
  );
}
