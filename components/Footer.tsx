"use client";

import React, { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/data/spices";
import styles from "./Footer.module.css";

interface FooterProps {
  onOpenQuoteModal?: (topic?: string) => void;
}

const WORDMARK_LETTERS = Array.from("MONARCH FLAVOR");

export default function Footer({ onOpenQuoteModal }: FooterProps) {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) {
      footer.dataset.entered = "true";
      return;
    }

    const checkInView = () => {
      const rect = footer.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.top <= vh * 0.85 && rect.bottom > 0) {
        footer.dataset.entered = "true";
      } else if (rect.top > vh * 1.02) {
        delete footer.dataset.entered;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            footer.dataset.entered = "true";
          } else if (entry.boundingClientRect.top > window.innerHeight) {
            delete footer.dataset.entered;
          }
        });
      },
      { threshold: [0, 0.25] },
    );

    observer.observe(footer);
    checkInView();
    window.addEventListener("scroll", checkInView, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", checkInView);
    };
  }, []);

  return (
    <footer ref={footerRef} id="contact" className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          {/* Column 1: Brand Logo & Details */}
          <div className={styles.col}>
            <Link href="/" className={styles.logoLink} aria-label="Monarch Flavor home">
              <Image
                src={BRAND.lockup}
                alt="Monarch Flavor Everywhere, The Regal Taste of Bharat"
                width={820}
                height={676}
                className={styles.logoImage}
              />
            </Link>
            <hr className={styles.goldDivider} aria-hidden="true" />
            <p className={styles.value}>{BRAND.city}</p>
            <p className={styles.muted}>{BRAND.legalName}</p>
            <p className={styles.muted}>{BRAND.compliance}</p>
          </div>

          {/* Column 2: Navigation */}
          <div className={styles.col}>
            <p className={styles.label}>Navigation</p>
            <ul className={styles.list}>
              <li>
                <Link href="/" className={styles.link}>
                  Home <span aria-hidden="true">↗</span>
                </Link>
              </li>
              <li>
                <Link href="/about-us" className={styles.link}>
                  About Us <span aria-hidden="true">↗</span>
                </Link>
              </li>
              <li>
                <Link href="/categories" className={styles.link}>
                  All Spices <span aria-hidden="true">↗</span>
                </Link>
              </li>
              <li>
                <Link href="/organic-spices" className={styles.link}>
                  Organic Collection <span aria-hidden="true">↗</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div className={styles.col}>
            <p className={styles.label}>Contact</p>
            <ul className={styles.list}>
              <li>
                <a href={`mailto:${BRAND.email}`} className={styles.link}>
                  {BRAND.email} <span aria-hidden="true">↗</span>
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenQuoteModal?.("Monarch Flavor Spices")}
                  className={styles.linkButton}
                >
                  Request Trade Quote <span aria-hidden="true">↗</span>
                </button>
              </li>
              <li>
                <Link href="/contact" className={styles.link}>
                  Contact Page <span aria-hidden="true">↗</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Elsewhere / Support */}
          <div className={styles.col}>
            <p className={styles.label}>Elsewhere</p>
            <ul className={styles.list}>
              <li>
                <Link href="/shipping-returns" className={styles.link}>
                  Shipping &amp; Returns <span aria-hidden="true">↗</span>
                </Link>
              </li>
              <li>
                <Link href="/customer-support" className={styles.link}>
                  Customer Support <span aria-hidden="true">↗</span>
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className={styles.link}>
                  Privacy Policy <span aria-hidden="true">↗</span>
                </Link>
              </li>
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.link}
                >
                  Instagram <span aria-hidden="true">↗</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Giant Editorial Wordmark — staggered bottom-up letter reveal */}
        <div className={styles.wordmarkStage}>
          <p aria-label={BRAND.name} className={styles.wordmark}>
            {WORDMARK_LETTERS.map((char, idx) =>
              char === " " ? (
                <span key={idx} className={styles.wordSpace} aria-hidden="true">
                  &nbsp;
                </span>
              ) : (
                <span key={idx} className={styles.letterSlot} aria-hidden="true">
                  <span
                    className={styles.letter}
                    style={{ "--i": idx } as CSSProperties}
                  >
                    {char}
                  </span>
                </span>
              ),
            )}
          </p>
        </div>

        <div className={styles.bottomBar}>
          <span>&copy; 2026 {BRAND.legalName}. All rights reserved.</span>
          <span>{BRAND.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
