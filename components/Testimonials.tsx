"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { TESTIMONIALS, spiceImg } from "@/data/spices";
import styles from "./Testimonials.module.css";

// Who said it and what they buy, one voice per buyer type.
const META = [
  { role: "Customer", product: "Turmeric Powder", format: "200 g glass jar", img: spiceImg.jar("m01") },
  { role: "Restaurant", product: "Kashmiri Chilli Powder", format: "", img: spiceImg.jar("m09") },
  { role: "Retailer", product: "Retail boxes", format: "", img: spiceImg.box("m05", "200g") },
  { role: "Wholesaler", product: "Master cartons", format: "", img: spiceImg.flatPouch("m02", "1kg") },
  { role: "Customer", product: "Organic Green Cardamom", format: "", img: spiceImg.jar("w06") },
  { role: "Nutritionist", product: "Organic Turmeric", format: "", img: spiceImg.jar("w01") },
];

const VOICES = TESTIMONIALS.map((item, index) => ({ ...item, ...META[index % META.length] }));
type Voice = (typeof VOICES)[number];

function Attribution({ voice }: { voice: Voice }) {
  return (
    <figcaption className={styles.author}>
      <span className={styles.authorName}>{voice.name}</span>
      <span className={styles.authorMeta}>{voice.role} · {voice.place}</span>
    </figcaption>
  );
}

function Featured({ voice }: { voice: Voice }) {
  return (
    <figure className={`${styles.card} ${styles.featured}`} style={{ "--i": 0 } as CSSProperties}>
      <div className={styles.featuredMedia}>
        <div className={styles.featuredJar}>
          <Image src={voice.img} alt={`${voice.product} in a Monarch Flavor glass jar`} fill sizes="(max-width: 767px) 150px, 200px" unoptimized />
        </div>
        <p className={styles.featuredProduct}>
          <span>{voice.product}</span>
          {voice.format && <small>{voice.format}</small>}
        </p>
      </div>
      <div className={styles.featuredBody}>
        <span className={styles.mark} aria-hidden="true">&ldquo;</span>
        <blockquote className={styles.featuredQuote}>
          <p>{voice.quote}</p>
        </blockquote>
        <Attribution voice={voice} />
      </div>
    </figure>
  );
}

function Card({ voice, index }: { voice: Voice; index: number }) {
  return (
    <figure className={styles.card} style={{ "--i": index } as CSSProperties}>
      <div className={styles.product}>
        <span className={styles.thumb}>
          <Image src={voice.img} alt="" fill sizes="48px" unoptimized />
        </span>
        <span className={styles.productName}>{voice.product}</span>
      </div>
      <blockquote className={styles.quote}>
        <p>&ldquo;{voice.quote}&rdquo;</p>
      </blockquote>
      <Attribution voice={voice} />
    </figure>
  );
}

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  // Cards rise in once, when the section scrolls into view, and then stay put.
  useEffect(() => {
    const node = sectionRef.current;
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
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const [featured, ...rest] = VOICES;

  return (
    <section ref={sectionRef} id="testimonials" className={styles.section} data-in={inView || undefined} aria-labelledby="testimonials-heading">
      <div className="site-container">
        <header className={styles.header}>
          <h2 id="testimonials-heading" className={`section-title ${styles.title}`}>
            What our buyers <em>say</em>
          </h2>
          <p className={`section-lead ${styles.lead}`}>
            100% pure, aromatic and natural, with no fillers and no artificial colours. Here is what home cooks, restaurants, retailers and distributors say.
          </p>
        </header>

        <div className={styles.layout}>
          <Featured voice={featured} />
          <div className={styles.stack} role="list" aria-label="More from our buyers">
            {rest.map((voice, index) => (
              <div key={voice.name} role="listitem" className={styles.stackItem}>
                <Card voice={voice} index={index + 1} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
