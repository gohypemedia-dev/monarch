"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { BRAND } from "@/data/spices";
import styles from "./CompanyPhilosophy.module.css";

/* Short promises, each taken from the founders' letter (full letter lives on
   the About page). Nothing here is new copy. */
const POINTS = ["No added fillers", "Every batch checked", "Packed fresh"];

export default function CompanyPhilosophy() {
  const root = useRef<HTMLElement>(null);

  // Calm reveal: each marked block fades up once, then rests fully opaque
  // with no transform. Without JS or with reduced motion, everything shows.
  useEffect(() => {
    const section = root.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(section.querySelectorAll<HTMLElement>("[data-reveal]"));
    const pending = items.filter(item => item.getBoundingClientRect().top > window.innerHeight * 0.92);
    if (!pending.length) return;
    section.dataset.armed = "";
    let frame = 0;
    // Reveal every pending block whose top has entered the lower viewport,
    // including ones skipped past by a fast jump or anchor link.
    const check = () => {
      frame = 0;
      const line = window.innerHeight * 0.92;
      for (let i = pending.length - 1; i >= 0; i--) {
        if (pending[i].getBoundingClientRect().top < line) {
          pending[i].dataset.shown = "";
          pending.splice(i, 1);
        }
      }
      if (!pending.length) window.removeEventListener("scroll", schedule);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(check); };
    items.forEach(item => { if (!pending.includes(item)) item.dataset.shown = ""; });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      delete section.dataset.armed;
      items.forEach(item => { delete item.dataset.shown; });
    };
  }, []);

  return (
    <section ref={root} id="philosophy" className={styles.section} aria-labelledby="philosophy-heading">
      <div className="site-container">
        <div className={styles.banner}>
          <div className={styles.copy}>
            <svg className={styles.quoteMark} viewBox="0 0 48 36" aria-hidden="true" focusable="false" data-reveal>
              <path d="M0 36V22.6C0 9.9 6.6 2.3 19.8 0l1.9 4.6C14.4 6.4 10.6 10.4 10.4 16.6H20V36H0Zm27.6 0V22.6C27.6 9.9 34.2 2.3 47.4 0l1.9 4.6c-7.3 1.8-11.1 5.8-11.3 12h9.6V36H27.6Z" />
            </svg>
            <h2 id="philosophy-heading" className={styles.quote} data-reveal>
              Food should be pure, flavourful and <em>nourishing.</em>
            </h2>
            <p className={styles.sub} data-reveal>
              India’s spice tradition deserves to reach every kitchen exactly as it should taste.
            </p>
            <ul className={styles.points} aria-label="Our approach" data-reveal>
              {POINTS.map(point => (
                <li key={point}>
                  <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
            <div className={styles.foot} data-reveal>
              <div className={styles.sign}>
                <Image src={BRAND.crest} alt="" width={420} height={243} className={styles.crest} />
                <span>
                  <span className={styles.signName}>The Founders</span>
                  <span className={styles.signBrand}>Monarch Flavor</span>
                </span>
              </div>
              <div className={styles.ctas}>
                <Link href="/shop" className={styles.primary}>
                  Shop the range <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/about-us" className={styles.secondary}>Read our story</Link>
              </div>
            </div>
          </div>
          <figure className={styles.photo}>
            <Image
              src="/spices/plates/journey-pack.webp"
              alt="Monarch Flavor turmeric, red chilli, coriander, cumin and black pepper in glass jars"
              width={960}
              height={720}
              sizes="(min-width: 1024px) 620px, 92vw"
              className={styles.photoImage}
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
