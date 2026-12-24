"use client";

import React, { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { Banknote, Landmark } from "lucide-react";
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
      { name: "Spice guide", href: "/#spice-atlas" },
      { name: "New in", href: "/#ed-new" },
      { name: "Shop by flavour", href: "/#ed-flavour" },
    ],
  },
];

function UpiBadgeIcon() {
  return (
    <svg width="36" height="14" viewBox="0 0 64 24" fill="none" aria-hidden="true">
      <text x="2" y="18" fill="#5F5F5F" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="16" fontStyle="italic" letterSpacing="-0.5">UPI</text>
      <path d="M40 5L47 12L40 19L43 12L40 5Z" fill="#097939" />
      <path d="M46 5L53 12L46 19L49 12L46 5Z" fill="#ED752E" />
    </svg>
  );
}

function VisaBadgeIcon() {
  return (
    <svg width="34" height="14" viewBox="0 0 56 20" fill="none" aria-hidden="true">
      <text x="3" y="16" fill="#1A1F71" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="16" fontStyle="italic" letterSpacing="0.5">VISA</text>
      <path d="M2 4H10L7 8L2 4Z" fill="#F7B600" />
    </svg>
  );
}

function MastercardBadgeIcon() {
  return (
    <svg width="26" height="16" viewBox="0 0 36 22" fill="none" aria-hidden="true">
      <circle cx="13" cy="11" r="8.5" fill="#EB001B" />
      <circle cx="23" cy="11" r="8.5" fill="#F79E1B" />
      <path d="M18 4.35a8.5 8.5 0 0 1 0 13.3 8.5 8.5 0 0 1 0-13.3Z" fill="#FF5F00" />
    </svg>
  );
}

function RupayBadgeIcon() {
  return (
    <svg width="46" height="14" viewBox="0 0 74 22" fill="none" aria-hidden="true">
      <text x="1" y="16" fill="#1B3F8B" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="14" fontStyle="italic">Ru</text>
      <text x="20" y="16" fill="#F37021" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="14" fontStyle="italic">Pay</text>
      <path d="M52 5L58 11L52 17L54.5 11L52 5Z" fill="#097939" />
      <path d="M57 5L63 11L57 17L59.5 11L57 5Z" fill="#F37021" />
    </svg>
  );
}

const PAYMENT_BADGES: { key: string; label: string; ariaLabel: string; icon: React.ReactNode }[] = [
  { key: "upi", label: "", ariaLabel: "UPI", icon: <UpiBadgeIcon /> },
  { key: "visa", label: "", ariaLabel: "Visa", icon: <VisaBadgeIcon /> },
  { key: "mastercard", label: "", ariaLabel: "Mastercard", icon: <MastercardBadgeIcon /> },
  { key: "rupay", label: "", ariaLabel: "RuPay", icon: <RupayBadgeIcon /> },
  { key: "netbanking", label: PAY_METHODS.netbanking.label, ariaLabel: PAY_METHODS.netbanking.label, icon: <Landmark size={14} strokeWidth={1.9} className="text-[#1B3F8B]" aria-hidden="true" /> },
  { key: "cod", label: PAY_METHODS.cod.label, ariaLabel: PAY_METHODS.cod.label, icon: <Banknote size={14} strokeWidth={1.9} className="text-[#2c6127]" aria-hidden="true" /> },
];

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
      <div className={styles.inner}>
        <div className={styles.grid}>
          {/* Brand */}
          <div className={`${styles.col} ${styles.brandCol}`}>
            <Link href="/" className={styles.logoLink} aria-label="Monarch Flavor home" onClick={homeLinkClick}>
              <Image
                src="/spices/brand/navbar-logo.png?v=2"
                alt="Monarch Flavor Everywhere, The Regal Taste of Bharat"
                width={961}
                height={646}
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
            <p className={styles.muted}>{BRAND.tm} · Governance · Compliance · Quality</p>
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
            {PAYMENT_BADGES.map(({ key, label, ariaLabel, icon }) => (
              <li key={key} aria-label={ariaLabel} title={ariaLabel}>
                {icon}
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
