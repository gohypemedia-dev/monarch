"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  BRAND,
  CATEGORY_ORDER,
  SPICE_CATEGORIES,
  categoryHref,
  spiceImg,
  spicesInCategory,
  type SpiceCategoryKey,
} from "@/data/spices";
import styles from "./CategorySection.module.css";
import Sparkles from "@/components/motion/Sparkles";

interface CategorySectionProps {
  onSelectCategory?: (categoryId: string) => void;
  onOpenQuoteModal?: (categoryName: string) => void;
}

const CATEGORY_HINDI: Record<SpiceCategoryKey, string> = {
  capsule: "कैप्सूल मसाले",
  ground: "पिसे मसाले",
  whole: "साबुत मसाले",
  blends: "शाही मसाले",
  organic: "जैविक मसाले",
  sprinkler: "स्प्रिंकलर मसाले",
};

const COLLECTIONS = CATEGORY_ORDER.map((key) => {
  const category = SPICE_CATEGORIES[key];
  const spices = spicesInCategory(key);
  // Pick 3 representative spices from each collection (center = heroSpice, flanked by two siblings)
  const heroIdx = Math.max(0, spices.findIndex((s) => s.id === category.heroSpice));
  const center = spices[heroIdx] ?? spices[0];
  const others = spices.filter((s) => s.id !== center.id);
  const left = others[0] ?? center;
  const right = others[1] ?? others[0] ?? center;

  return {
    id: key,
    name: category.navName,
    hi: CATEGORY_HINDI[key],
    href: categoryHref(key),
    description: category.subtitle,
    count: spices.length,
    packs: [
      { id: left.id, name: left.name, src: spiceImg.jar(left.id) },
      { id: center.id, name: center.name, src: spiceImg.jar(center.id) },
      { id: right.id, name: right.name, src: spiceImg.jar(right.id) },
    ],
    cornerTopLeft: spiceImg.ingredient(center.id, "left"),
    // Ingredient cut-outs exist for each collection's hero spice only.
    cornerBottomRight: spiceImg.ingredient(center.id, "right"),
  };
});

export default function CategorySection({
  onSelectCategory,
}: CategorySectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [isPaused, setIsPaused] = useState(false);

  const total = COLLECTIONS.length;
  const current = COLLECTIONS[activeIndex];

  const handlePrev = useCallback(() => {
    setDirection("prev");
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleNext = useCallback(() => {
    setDirection("next");
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setDirection("next");
      setActiveIndex((prev) => (prev + 1) % total);
    }, 6500);
    return () => clearInterval(timer);
  }, [isPaused, total]);

  return (
    <section
      id="categories"
      className={styles.section}
      aria-labelledby="collection-title"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className={styles.stage}>
        <Sparkles tone="dark" density={0.3} />
        {/* Decorative Corner Spice Accents */}
        <div className={`${styles.cornerTopLeft} spice-sway`} aria-hidden="true">
          <Image
            key={`tl-${current.id}`}
            src={current.cornerTopLeft}
            alt=""
            fill
            unoptimized
            sizes="220px"
            className={styles.cornerImg}
          />
        </div>
        <div className={`${styles.cornerBottomRight} spice-drift`} aria-hidden="true">
          <Image
            key={`br-${current.id}`}
            src={current.cornerBottomRight}
            alt=""
            fill
            unoptimized
            sizes="240px"
            className={styles.cornerImg}
          />
        </div>

        {/* Main Catch-Style Split Showcase */}
        <div className={styles.showcase}>
          {/* Left Arrow */}
          <button
            type="button"
            onClick={handlePrev}
            className={`${styles.navArrow} ${styles.navPrev}`}
            aria-label="Previous spice collection"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Animated Slide Content */}
          <div
            key={current.id}
            data-dir={direction}
            className={styles.slideGrid}
          >
            {/* Left Column: Title, Description, Dual CTAs */}
            <div className={styles.copyCol}>
              <h2 id="collection-title" className={styles.title}>
                {current.name}
              </h2>
              <p className={styles.description}>{current.description}</p>

              <div className={styles.actions}>
                <Link href={`/shop?category=${current.id}`} className={styles.primaryBtn}>
                  <span>Shop {current.name}</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
                <Link
                  href={current.href}
                  onClick={() => onSelectCategory?.(current.id)}
                  className={styles.secondaryBtn}
                >
                  <span>Explore Collection</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right Column: 3 Overlapping Monarch Flavor Packs */}
            <div className={styles.packsCol}>
              <div className={styles.packsStage}>
                <div className={`${styles.packItem} ${styles.packLeft}`}>
                  <Image
                    src={current.packs[0].src}
                    alt={`${BRAND.name} ${current.packs[0].name}`}
                    fill
                    unoptimized
                    sizes="(max-width: 767px) 34vw, 18vw"
                    className={styles.packImg}
                  />
                </div>
                <div className={`${styles.packItem} ${styles.packCenter}`}>
                  <Image
                    src={current.packs[1].src}
                    alt={`${BRAND.name} ${current.packs[1].name}`}
                    fill
                    unoptimized
                    priority
                    sizes="(max-width: 767px) 42vw, 22vw"
                    className={styles.packImg}
                  />
                </div>
                <div className={`${styles.packItem} ${styles.packRight}`}>
                  <Image
                    src={current.packs[2].src}
                    alt={`${BRAND.name} ${current.packs[2].name}`}
                    fill
                    unoptimized
                    sizes="(max-width: 767px) 34vw, 18vw"
                    className={styles.packImg}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Arrow */}
          <button
            type="button"
            onClick={handleNext}
            className={`${styles.navArrow} ${styles.navNext}`}
            aria-label="Next spice collection"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
