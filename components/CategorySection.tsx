"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BRAND, CATEGORY_ORDER, SPICE_BY_ID, SPICE_CATEGORIES, categoryHref, spiceImg, spicesInCategory, type SpiceCategoryKey } from "@/data/spices";
import { loadHeroMotion } from "./heroMotion";
import styles from "./CategorySection.module.css";

interface CategorySectionProps {
  onSelectCategory?: (categoryId: string) => void;
  onOpenQuoteModal?: (categoryName: string) => void;
}

const CATEGORY_HINDI: Record<SpiceCategoryKey, string> = {
  ground: "पिसे मसाले",
  whole: "साबुत मसाले",
  blends: "शाही मसाले",
  organic: "जैविक मसाले",
};

// The four Monarch Flavor collections, each led by its signature spice.
const PRODUCTS = CATEGORY_ORDER.map(key => {
  const category = SPICE_CATEGORIES[key];
  const lead = SPICE_BY_ID[category.heroSpice];
  const spices = spicesInCategory(key);
  return {
    id: key,
    name: category.navName,
    hi: CATEGORY_HINDI[key],
    href: categoryHref(key),
    lead,
    count: spices.length,
    description: category.subtitle,
  };
});

export default function CategorySection({ onSelectCategory }: CategorySectionProps) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    loadHeroMotion().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !root.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add("(min-width: 768px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)", () => {
        const section = root.current!;
        const viewport = stage.current!;
        const rail = track.current!;
        const cards = Array.from(rail.querySelectorAll<HTMLElement>("[data-product-card]"));
        const bowls = cards.map(card => card.querySelector<HTMLElement>("[data-card-bowl]"));
        section.dataset.animated = "true";
        const driver = { progress: 0 };
        const distance = () => Math.max(0, rail.scrollWidth - viewport.clientWidth + viewport.clientWidth * 0.04);
        const paint = () => {
          const x = driver.progress * distance();
          rail.style.transform = `translate3d(${-x}px, -46%, 0)`;
          section.style.setProperty("--collection-progress", String(Math.max(0.06, driver.progress)));
          cards.forEach((card, i) => {
            const bowl = bowls[i];
            if (bowl) {
              const relative = (card.offsetLeft + card.offsetWidth / 2 - x - viewport.clientWidth / 2) / viewport.clientWidth;
              bowl.style.transform = `rotate(${relative * 8}deg)`;
            }
          });
        };
        const tween = gsap.to(driver, {
          progress: 1,
          ease: "none",
          onUpdate: paint,
          scrollTrigger: {
            trigger: section,
            pin: viewport,
            pinSpacing: true,
            anticipatePin: 1,
            start: "top top",
            end: () => `+=${Math.max(distance() * 1.25, window.innerHeight * 2)}`,
            scrub: 0.9,
            invalidateOnRefresh: true,
            onRefresh: paint,
          },
        });
        const onFocus = (event: FocusEvent) => {
          if (!(event.target instanceof HTMLElement) || !event.target.matches(":focus-visible")) return;
          const index = cards.findIndex(card => card.contains(event.target as Node));
          const trigger = tween.scrollTrigger;
          if (index < 0 || !trigger) return;
          const target = Math.max(0, Math.min(1, (cards[index].offsetLeft - viewport.clientWidth * 0.36) / distance()));
          window.scrollTo({ top: trigger.start + target * (trigger.end - trigger.start), behavior: "instant" });
        };
        rail.addEventListener("focusin", onFocus);
        paint();
        ScrollTrigger.refresh();
        return () => {
          rail.removeEventListener("focusin", onFocus);
          tween.kill();
          delete section.dataset.animated;
          section.style.removeProperty("--collection-progress");
          rail.style.removeProperty("transform");
          bowls.forEach(bowl => bowl?.style.removeProperty("transform"));
        };
      });
      cleanup = () => media.revert();
    }).catch(() => { /* All product cards remain visible without animation. */ });
    return () => { cancelled = true; cleanup?.(); };
  }, []);

  return (
    <section id="categories" ref={root} className={styles.section} aria-labelledby="collection-title">
      <div ref={stage} className={styles.stage}>
        <div className={styles.topBar}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowIndex}>02</span>
            <span className={styles.eyebrowLine} aria-hidden="true" />
            <span>Four Collections · One Regal Taste</span>
          </p>
          <div className={styles.progress} aria-hidden="true"><span /></div>
        </div>

        <div className={styles.leftPanel}>
          <header className={styles.heading}>
            <h2 id="collection-title">
              Four collections,<br />
              crafted for <em>pure</em><br />
              flavour.
            </h2>
          </header>
          <div className={styles.intro}>
            <p>
              Pure, aromatic and natural Indian spices. Every collection moves through careful cleaning, slow drying and fresh milling — sealed in glass jars, refill pouches and boxes.
            </p>
          </div>
        </div>

        <div className={styles.railWindow}>
          <div ref={track} className={styles.track}>
            {PRODUCTS.map((product, index) => (
              <article key={product.id} data-product-card className={styles.card}>
                <Link
                  href={product.href}
                  onClick={() => onSelectCategory?.(product.id)}
                  className={styles.mediaBox}
                  aria-label={`Explore ${product.name}`}
                >
                  <div className={styles.ingredientPeek} aria-hidden="true">
                    <Image
                      src={spiceImg.ingredient(product.lead.id, "left")}
                      alt=""
                      fill
                      unoptimized
                      sizes="(max-width: 767px) 45vw, 18vw"
                      className={styles.image}
                    />
                  </div>
                  <div data-card-bowl className={styles.bowl}>
                    <Image
                      src={spiceImg.jar(product.lead.id)}
                      alt={`${BRAND.name} ${product.lead.name} glass jar`}
                      fill
                      unoptimized
                      sizes="(max-width: 767px) 70vw, 24vw"
                      className={styles.image}
                    />
                  </div>
                  <div className={styles.pack}>
                    <Image
                      src={spiceImg.pouch(product.lead.id, "200g")}
                      alt={`${BRAND.name} ${product.lead.name} refill pouch`}
                      fill
                      sizes="(max-width: 767px) 30vw, 12vw"
                      className={styles.image}
                    />
                  </div>
                </Link>

                <div className={styles.cardBody}>
                  <div className={styles.titleRow}>
                    <span className={styles.number}>0{index + 1}</span>
                    <div className={styles.titleMeta}>
                      <h3>{product.name}</h3>
                      <span className={styles.hiLabel}>{product.hi}</span>
                    </div>
                  </div>
                  <p className={styles.description}>{product.description}</p>
                  <div className={styles.actionRow}>
                    <span className={styles.metaTag}>{product.count} spices · 50 g – 1 kg</span>
                    <Link
                      href={product.href}
                      onClick={() => onSelectCategory?.(product.id)}
                      className={styles.exploreLink}
                    >
                      Explore collection <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
