"use client";

import React, { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { Banknote, CreditCard, Landmark, Smartphone, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { BRAND, CATEGORY_ORDER, SPICE_CATEGORIES, categoryHref } from "@/data/spices";
import { PAY_METHODS } from "@/data/shop";
import styles from "./Footer.module.css";
import FssaiMark from "@/components/FssaiMark";
import { homeLinkClick } from "./heroMotion";
import Sparkles from "@/components/motion/Sparkles";

/** Category names read in sentence case ("Ground spices"). */
const sentenceCase = (text: string) => text.charAt(0) + text.slice(1).toLowerCase();

interface FooterProps {
  onOpenQuoteModal?: (topic?: string) => void;
}

const WORDMARK_LETTERS = Array.from("MONARCH FLAVOR");

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { name: "All spices", href: "/shop" },
      ...CATEGORY_ORDER.map(key => ({ name: sentenceCase(SPICE_CATEGORIES[key].navName), href: categoryHref(key) })),
      { name: "Glass jars", href: "/shop?pack=jar" },
      { name: "Refill pouches", href: "/shop?pack=pouch" },
      { name: "Boxes", href: "/shop?pack=box" },
    ],
  },
  {
    title: "Help",
    links: [
      { name: "Customer support", href: "/customer-support" },
      { name: "Shipping and returns", href: "/shipping-returns" },
      { name: "Contact us", href: "/contact" },
      { name: "My account", href: "/account" },
    ],
  },
  {
    title: "Discover",
    links: [
      { name: "About us", href: "/about-us" },
      { name: "Our story", href: "/#our-story" },
      { name: "Spice guide", href: "/#spice-atlas" },
      { name: "New in", href: "/#ed-new" },
      { name: "Bestsellers", href: "/#ed-best" },
      { name: "Shop by flavour", href: "/#ed-flavour" },
      { name: "Reviews", href: "/#ed-loved" },
    ],
  },
];

const PAY_ICONS: Record<"upi" | "card" | "netbanking" | "cod", LucideIcon> = {
  upi: Smartphone,
  card: CreditCard,
  netbanking: Landmark,
  cod: Banknote,
};
const PAYMENTS = (["upi", "card", "netbanking", "cod"] as const).map(key => ({ label: PAY_METHODS[key].label, Icon: PAY_ICONS[key] }));

export default function Footer(_props: FooterProps) {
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
      <Sparkles tone="dark" density={0.25} />
      <div className={styles.inner}>
        <div className={styles.grid}>
          {/* Brand */}
          <div className={`${styles.col} ${styles.brandCol}`}>
            <Link href="/" className={styles.logoLink} aria-label="Monarch Flavor home" onClick={homeLinkClick}>
              <Image
                src={BRAND.lockup}
                alt="Monarch Flavor Everywhere, The Regal Taste of Bharat"
                width={820}
                height={676}
                className={styles.logoImage}
              />
            </Link>
            <p className={styles.motto}>{BRAND.motto}</p>
            <hr className={styles.goldDivider} aria-hidden="true" />
            <p className={styles.value}>{BRAND.legalName}</p>
            <p className={styles.muted}>{BRAND.city}</p>
            <p className={styles.muted}><a href={`mailto:${BRAND.email}`} className={styles.inlineLink}>{BRAND.email}</a></p>
            <p className={`${styles.muted} ${styles.fssai}`}>
              <FssaiMark height={22} chip showLicence />
              <span>Registered</span>
            </p>
          </div>

          {COLUMNS.map(column => (
            <nav key={column.title} className={styles.col} aria-label={column.title}>
              <p className={styles.label}>{column.title}</p>
              <ul className={styles.list}>
                {column.links.map(link => (
                  <li key={link.href}>
                    <Link href={link.href} className={styles.link}>{link.name}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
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
          <ul className={styles.pay} aria-label="Ways to pay">
            {PAYMENTS.map(({ label, Icon }) => (
              <li key={label}>
                <Icon size={14} strokeWidth={1.8} aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
          <span className={styles.legal}>
            <Link href="/privacy-policy">Privacy policy</Link>
            <Link href="/shipping-returns">Shipping and returns</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
