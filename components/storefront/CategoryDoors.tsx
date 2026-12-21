"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Tilt from "../depth/Tilt";
import Parallax from "../depth/Parallax";
import {
  CATEGORY_ORDER,
  SPICE_BY_ID,
  SPICE_CATEGORIES,
  categoryHref,
  spiceImg,
  spicesInCategory,
  type SpiceCategoryKey,
} from "@/data/spices";
import styles from "./CategoryDoors.module.css";

/** Category names read in sentence case ("Ground spices"). */
const sentenceCase = (text: string) => text.charAt(0) + text.slice(1).toLowerCase();

/** Ingredient artwork that frames each category's hero jar. */
const ART: Record<SpiceCategoryKey, { back: string; front: string; caption: string }> = {
  capsule: { back: spiceImg.ingredient("m05", "right"), front: spiceImg.ingredient("m05", "left"), caption: "Travel capsules" },
  ground: { back: spiceImg.ingredient("m02", "right"), front: spiceImg.ingredient("m01", "left"), caption: "Powders" },
  whole: { back: spiceImg.ingredient("m06", "right"), front: spiceImg.ingredient("m06", "left"), caption: "Seeds & pods" },
  blends: { back: spiceImg.ingredient("m05", "right"), front: spiceImg.ingredient("m05", "left"), caption: "Masalas" },
  organic: { back: spiceImg.ingredient("w06", "right"), front: spiceImg.ingredient("w06", "left"), caption: "Organic line" },
  sprinkler: { back: spiceImg.ingredient("m02", "right"), front: spiceImg.ingredient("m02", "left"), caption: "Sprinklers" },
};

/** Everyday kitchen spices for the quick-pick row. */
const ESSENTIALS = ["m01", "m02", "m09", "m03", "m04", "m08", "m05", "m06", "m07", "m10", "m11", "w06"];

const depth = (px: number) => ({ "--depth": `${px}px` }) as CSSProperties;

/**
 * "Shop by category": four large 3D doors (pointer tilt with the jar popping
 * forward and ingredient art at other depths), followed by a row of
 * everyday spices as circular quick links.
 */
export default function CategoryDoors() {
  return (
    <section id="shop-by-category" aria-labelledby="shop-by-category-title" className={`section-space ${styles.section}`}>
      <div className={styles.wide}>
        <header className={styles.header}>
          <div>
            <h2 id="shop-by-category-title" className="section-title">
              Four ways into <em>the spice shelf</em>
            </h2>
          </div>
          <p className={styles.lead}>
            Milled powders, whole seeds for tempering, finishing masalas and an organic line. Every spice comes in a glass jar, a refill pouch or a box.
          </p>
        </header>

        <ul className={styles.doors}>
          {CATEGORY_ORDER.map((key, index) => {
            const cat = SPICE_CATEGORIES[key];
            const hero = SPICE_BY_ID[cat.heroSpice];
            const count = spicesInCategory(key).length;
            const art = ART[key];
            return (
              <li key={key} className={styles.doorItem}>
                <Parallax speed={index % 2 ? 46 : 18} className={styles.parallax}>
                  <Tilt max={7} className={styles.tilt}>
                    <Link
                      href={categoryHref(key)}
                      className={styles.door}
                      style={{ "--accent": cat.accent, "--glow": cat.glow, "--backdrop": cat.backdrop } as CSSProperties}
                    >
                      <span aria-hidden="true" className={styles.backdrop} />

                      <span aria-hidden="true" className={styles.stage}>
                        <span className={styles.halo} data-depth style={depth(-10)} />
                        <span className={styles.artBack} data-depth style={depth(20)}>
                          <Image src={art.back} alt="" width={280} height={280} sizes="(max-width: 768px) 40vw, 180px" />
                        </span>
                        <span className={styles.jar} data-depth style={depth(70)}>
                          <Image src={spiceImg.jar(hero.id)} alt="" width={428} height={720} unoptimized sizes="(max-width: 768px) 40vw, 200px" />
                        </span>
                        <span className={styles.artFront} data-depth style={depth(110)}>
                          <Image src={art.front} alt="" width={280} height={280} sizes="(max-width: 768px) 40vw, 160px" />
                        </span>
                      </span>

                      <span className={styles.copy} data-depth style={depth(45)}>
                        <span className={styles.caption}>{art.caption} · {count} spices</span>
                        <span className={styles.name}>{sentenceCase(cat.navName)}</span>
                        <span className={styles.cta}>
                          Shop {cat.navName.toLowerCase()} <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
                        </span>
                      </span>
                    </Link>
                  </Tilt>
                </Parallax>
              </li>
            );
          })}
        </ul>

        <div className={styles.essentials}>
          <div className={styles.essentialsHead}>
            <h3 className={styles.essentialsTitle}>Everyday essentials</h3>
            <span className={styles.rule} aria-hidden="true" />
            <Link href="/shop" className={styles.essentialsAll}>See all</Link>
          </div>
          <ul className={styles.chips}>
            {ESSENTIALS.map(id => SPICE_BY_ID[id]).filter(Boolean).map(spice => (
              <li key={spice.id}>
                <Link
                  href={`/shop/${spice.slug}`}
                  className={styles.chip}
                  title={spice.name}
                  style={{ "--tint": spice.colors[0], "--deep": spice.colors[1] } as CSSProperties}
                >
                  <span className={styles.disc} aria-hidden="true">
                    <Image src={spiceImg.jar(spice.id)} alt="" width={214} height={360} unoptimized sizes="96px" />
                  </span>
                  <span className={styles.chipName}>{spice.name.replace(/ – .*$/, "")}</span>
                  <span className={styles.chipHi} lang="hi">{spice.hi}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
