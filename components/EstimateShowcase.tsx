"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { BRAND, CATEGORY_ORDER, SPICE_BY_ID, SPICE_CATEGORIES, spiceImg } from "@/data/spices";
import styles from "./WholesaleCalculator.module.css";

const collection = CATEGORY_ORDER.map(key => {
  const category = SPICE_CATEGORIES[key];
  const lead = SPICE_BY_ID[category.heroSpice];
  return { key, name: category.navName, note: lead.note, image: spiceImg.pouch(lead.id, "500g"), alt: `${BRAND.name} ${lead.name} refill pouch` };
});

export default function EstimateShowcase({ selectedProduct }: { selectedProduct: string | null }) {
  const [rotatingIndex, setActive] = useState(0);
  const productKeys: string[] = CATEGORY_ORDER;
  const active = selectedProduct === null ? rotatingIndex : productKeys.indexOf(selectedProduct);
  const root = useRef<HTMLElement>(null);
  const paused = useRef(false);

  useEffect(() => {
    if (selectedProduct !== null) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    if (root.current) observer.observe(root.current);
    const timer = window.setInterval(() => {
      if (visible && !paused.current && !document.hidden && !media.matches) {
        setActive(value => (value + 1) % collection.length);
      }
    }, 5000);
    return () => { observer.disconnect(); window.clearInterval(timer); };
  }, [selectedProduct]);

  return (
    <aside ref={root} className={styles.showcase} aria-label="Our spice collections"
      onMouseEnter={() => { paused.current = true; }} onMouseLeave={() => { paused.current = false; }}
      onFocus={() => { paused.current = true; }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) paused.current = false; }}>
      <header className={styles.showcaseHeading}>
        <h2 id="estimate-heading" className="section-title">Bulk and trade orders</h2>
        <p>Choose your collection. Plan the details.<br />From a few cartons to private-label export.</p>
      </header>
      <div className={styles.productStage}>
        {collection.map((product, index) => (
          <div key={product.name} className={styles.productSlide} data-active={index === active} aria-hidden={index !== active}>
            <div className={styles.packImage}><Image src={product.image} alt={product.alt} fill sizes="(max-width: 767px) 65vw, 32vw" /></div>
            <div className={styles.productCaption}><h3>{product.name}</h3><p>{product.note}</p></div>
          </div>
        ))}
      </div>
    </aside>
  );
}
