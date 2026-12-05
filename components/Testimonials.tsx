"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { TESTIMONIALS, spiceImg } from "@/data/spices";
import styles from "./Testimonials.module.css";

// Who said it and what they buy, one voice per buyer type.
const META = [
  { role: "Customer", product: "Turmeric Powder", spice: "m01" },
  { role: "Restaurant", product: "Kashmiri Chilli Powder", spice: "m09" },
  { role: "Retailer", product: "Retail Boxes", spice: "m05" },
  { role: "Wholesaler", product: "Master Cartons", spice: "m02" },
];

const REVIEWS = TESTIMONIALS.map((item, index) => ({ ...item, ...META[index % META.length] }));
type Review = (typeof REVIEWS)[number];

const TITLE = [
  { text: "Customer", accent: false },
  { text: "reviews", accent: true },
];

function Stars() {
  return (
    <span className={styles.stars} aria-label="Rated 5 out of 5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M9.05 2.93c.3-.92 1.6-.92 1.9 0l1.07 3.29a1 1 0 00.95.69h3.46c.97 0 1.37 1.24.59 1.81l-2.8 2.03a1 1 0 00-.36 1.12l1.07 3.29c.3.92-.76 1.69-1.54 1.12l-2.8-2.03a1 1 0 00-1.18 0l-2.8 2.03c-.78.57-1.84-.2-1.54-1.12l1.07-3.29a1 1 0 00-.36-1.12l-2.8-2.03c-.78-.57-.38-1.81.59-1.81h3.46a1 1 0 00.95-.69l1.07-3.29z" />
        </svg>
      ))}
    </span>
  );
}

function Card({ review, hidden }: { review: Review; hidden?: boolean }) {
  return (
    <figure className={styles.card} aria-hidden={hidden || undefined}>
      <div className={styles.cardTop}>
        <Stars />
        <span className={styles.tag}>{review.product}</span>
      </div>
      <blockquote className={styles.quote}>&ldquo;{review.quote}&rdquo;</blockquote>
      <figcaption className={styles.author}>
        <span className={styles.avatar}>
          <Image src={spiceImg.jar(review.spice)} alt="" fill sizes="36px" unoptimized />
        </span>
        <span>
          <b>{review.name}</b>
          <small>{review.role} · {review.place}</small>
        </span>
      </figcaption>
    </figure>
  );
}

/** One endless row. Two identical halves slide by exactly half their width, so the loop is seamless. */
function MarqueeRow({ reviews, reverse, duration }: { reviews: Review[]; reverse?: boolean; duration: number }) {
  // Repeat the set so each half is wider than the widest screens.
  const half = [...reviews, ...reviews];
  return (
    <div className={`${styles.track} ${reverse ? styles.reverse : ""}`} style={{ animationDuration: `${duration}s` }}>
      {[0, 1].map(copy => (
        <div key={copy} className={styles.group}>
          {half.map((review, index) => (
            <Card key={`${copy}-${index}`} review={review} hidden={reverse || copy === 1 || index >= reviews.length} />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Testimonials() {
  const headerRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  // Words blur in once the heading scrolls into view.
  useEffect(() => {
    const node = headerRef.current;
    if (!node) return;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="testimonials" className={styles.section} data-in={inView || undefined} aria-labelledby="testimonials-heading">
      <header ref={headerRef} className={`site-container ${styles.header}`}>
        <h2 id="testimonials-heading" className={`section-title ${styles.title}`}>
          {TITLE.map((word, index) => (
            <span key={word.text} className={styles.word} style={{ transitionDelay: `${index * 80}ms` }}>
              {word.accent ? <em>{word.text}</em> : word.text}
            </span>
          ))}
        </h2>
        <p className={`section-lead ${styles.lead}`}>
          100% pure, aromatic and natural, with no fillers and no artificial colours. Here is what home cooks, restaurants, retailers and distributors say.
        </p>
      </header>

      <div className={styles.rows}>
        <MarqueeRow reviews={REVIEWS} duration={46} />
        <MarqueeRow reviews={[...REVIEWS].reverse()} reverse duration={52} />
      </div>
    </section>
  );
}
