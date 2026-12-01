"use client";

import Link from "next/link";

import { spiceImg } from "@/data/spices";
import styles from "./AboutBrand.module.css";

export default function AboutBrand() {
  return (
    <section id="about-us" className={styles.section} aria-labelledby="about-heading">
      <div className={styles.container}>
        <div className={styles.visual}>
          <img
            className={styles.video}
            src={spiceImg.plate("dry")}
            alt="Whole spices being dried to the right moisture before milling"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className={styles.content}>
          <h2 id="about-heading" className={styles.title}>Our Purpose</h2>
          <div className={styles.copy}>
            <p>Rooted in Heritage. Defined by Excellence.</p>
            <p>Monarch Flavor was born with a simple vision: to make the timeless richness of Indian spices accessible in every kitchen, from everyday homes to professional kitchens and international markets.</p>
            <p>We offer pure, aromatic and natural Indian spices, carefully selected, freshly packed and delivered in premium glass jars, refill pouches and boxes.</p>
            <p>For customers, retailers, wholesalers and exporters, our promise stays the same: the authentic taste of Bharat in every pack.</p>
          </div>
          <Link href="/about-us" className={styles.cta}>Learn More</Link>
        </div>
      </div>
    </section>
  );
}
