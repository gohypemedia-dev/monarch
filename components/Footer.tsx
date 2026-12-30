"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Banknote, Landmark } from "lucide-react";
import { BRAND } from "@/data/spices";
import { PAY_METHODS } from "@/data/shop";
import FssaiMark from "@/components/FssaiMark";
import { homeLinkClick } from "./heroMotion";
import styles from "./Footer.module.css";

interface FooterProps {
  onOpenQuoteModal?: (topic?: string) => void;
}

const SHOP_LINKS = [
  { name: "All spices", href: "/shop" },
  { name: "Capsule", href: "/shop?category=capsule" },
  { name: "Regal Heritage", href: "/shop?category=regal-heritage" },
  { name: "Organic", href: "/shop?category=organic" },
  { name: "Blended", href: "/shop?category=blends" },
  { name: "Sprinkler", href: "/shop?category=sprinkler" },
];

const PACK_LINKS = [
  { name: "Glass jars", href: "/shop?pack=jar" },
  { name: "Refill pouches", href: "/shop?pack=pouch" },
  { name: "Boxes", href: "/shop?pack=box" },
];

const HELP_LINKS = [
  { name: "Customer support", href: "/customer-support" },
  { name: "Shipping and returns", href: "/shipping-returns" },
  { name: "Privacy policy", href: "/privacy-policy" },
  { name: "Contact us", href: "/contact" },
  { name: "My account", href: "/account" },
];

const COMPANY_LINKS = [
  { name: "About us", href: "/about-us" },
  { name: "Spice guide", href: "/#spice-atlas" },
  { name: "New arrivals", href: "/#ed-new" },
];

function UpiBadgeIcon() {
  return (
    <svg width="32" height="13" viewBox="0 0 64 24" fill="none" aria-hidden="true">
      <text x="2" y="18" fill="#5F5F5F" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="16" fontStyle="italic" letterSpacing="-0.5">UPI</text>
      <path d="M40 5L47 12L40 19L43 12L40 5Z" fill="#097939" />
      <path d="M46 5L53 12L46 19L49 12L46 5Z" fill="#ED752E" />
    </svg>
  );
}

function VisaBadgeIcon() {
  return (
    <svg width="30" height="13" viewBox="0 0 56 20" fill="none" aria-hidden="true">
      <text x="3" y="16" fill="#1A1F71" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="16" fontStyle="italic" letterSpacing="0.5">VISA</text>
      <path d="M2 4H10L7 8L2 4Z" fill="#F7B600" />
    </svg>
  );
}

function MastercardBadgeIcon() {
  return (
    <svg width="24" height="15" viewBox="0 0 36 22" fill="none" aria-hidden="true">
      <circle cx="13" cy="11" r="8.5" fill="#EB001B" />
      <circle cx="23" cy="11" r="8.5" fill="#F79E1B" />
      <path d="M18 4.35a8.5 8.5 0 0 1 0 13.3 8.5 8.5 0 0 1 0-13.3Z" fill="#FF5F00" />
    </svg>
  );
}

function RupayBadgeIcon() {
  return (
    <svg width="40" height="13" viewBox="0 0 74 22" fill="none" aria-hidden="true">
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
  { key: "netbanking", label: PAY_METHODS.netbanking.label, ariaLabel: PAY_METHODS.netbanking.label, icon: <Landmark size={13} strokeWidth={1.9} className="text-[#1B3F8B]" aria-hidden="true" /> },
  { key: "cod", label: PAY_METHODS.cod.label, ariaLabel: PAY_METHODS.cod.label, icon: <Banknote size={13} strokeWidth={1.9} className="text-[#2c6127]" aria-hidden="true" /> },
];

export default function Footer(_props: FooterProps) {
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [status, setStatus] = useState<"idle" | "error" | "subscribed">("idle");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !agreed) {
      setStatus("error");
      return;
    }
    setStatus("subscribed");
    setEmail("");
  };

  return (
    <footer id="contact" className={styles.footer}>
      <div className={styles.inner}>
        {/* Centered brand lockup + shiny animated shimmer tagline */}
        <div className={styles.heroBand}>
          <Link href="/" className={styles.logoLink} aria-label="Monarch Flavor home" onClick={homeLinkClick}>
            <Image
              src="/spices/brand/navbar-logo.png"
              alt="Monarch Flavor Everywhere, The Regal Taste of Bharat"
              width={820}
              height={540}
              className={styles.logoImage}
            />
          </Link>
          <p className={styles.shinyText} aria-label={BRAND.motto}>
            {BRAND.motto}
          </p>
        </div>

        {/* Balanced 5-column editorial layout */}
        <div className={styles.grid}>
          {/* Shop */}
          <nav className={`${styles.col} ${styles.shopCol}`} aria-label="Shop">
            <p className={styles.label}>Shop</p>
            <ul className={styles.list}>
              {SHOP_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={styles.link}>{link.name}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* By Pack */}
          <nav className={`${styles.col} ${styles.packCol}`} aria-label="By pack">
            <p className={styles.label}>By Pack</p>
            <ul className={styles.list}>
              {PACK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={styles.link}>{link.name}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Help */}
          <nav className={`${styles.col} ${styles.helpCol}`} aria-label="Customer service">
            <p className={styles.label}>Customer Service</p>
            <ul className={styles.list}>
              {HELP_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={styles.link}>{link.name}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Company + Contact */}
          <div className={`${styles.col} ${styles.companyCol}`}>
            <nav className={styles.companyNav} aria-label="Company">
              <p className={styles.label}>Company</p>
              <ul className={styles.list}>
                {COMPANY_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={styles.link}>{link.name}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className={styles.subBlock}>
              <p className={styles.label}>Contact</p>
              <p className={styles.address}>
                {BRAND.city}<br />
                <a href={`mailto:${BRAND.email}`} className={styles.inlineLink}>{BRAND.email}</a>
              </p>
            </div>
          </div>

          {/* Newsletter */}
          <div className={`${styles.col} ${styles.newsCol}`}>
            <p className={styles.label}>Join Our Newsletter</p>
            <p className={styles.newsSub}>
              New blends, travel capsules &amp; exclusive offers. No spam.
            </p>
            <form onSubmit={handleSubmit} className={styles.newsForm} noValidate>
              <div className={styles.newsRow}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (status !== "idle") setStatus("idle"); }}
                  placeholder="e.g. name@example.com"
                  aria-label="Email address"
                  className={styles.newsInput}
                  required
                />
                <button type="submit" className={styles.newsBtn}>
                  Subscribe
                </button>
              </div>
              <label className={styles.newsCheck}>
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => { setAgreed(e.target.checked); if (status !== "idle") setStatus("idle"); }}
                />
                <span>
                  I agree to receive marketing emails from {BRAND.name}. Read our{" "}
                  <Link href="/privacy-policy" className={styles.inlineLink}>Privacy Policy</Link>.
                </span>
              </label>
              {status === "error" && (
                <p className={styles.newsError}>Please enter your email and accept the privacy policy.</p>
              )}
              {status === "subscribed" && (
                <p className={styles.newsOk}>Thank you for subscribing to {BRAND.name}!</p>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Trust & Payment strip — single source, no duplicate info */}
      <div className={styles.trustBar}>
        <div className={styles.trustInner}>
          <div className={styles.trustLeft}>
            <FssaiMark height={26} />
            <div className={styles.trustText}>
              <p className={styles.trustTitle}>
                {BRAND.compliance}
                {BRAND.fssaiLicence ? ` · Lic. No. ${BRAND.fssaiLicence}` : ""}
              </p>
              <p className={styles.trustSub}>{BRAND.legalName} · {BRAND.city}</p>
            </div>
          </div>

          <div className={styles.trustRight}>
            <div className={styles.payments} aria-label="Accepted payment methods">
              {PAYMENT_BADGES.map((badge) => (
                <span key={badge.key} className={styles.payBadge} aria-label={badge.ariaLabel} title={badge.ariaLabel}>
                  {badge.icon}
                  {badge.label ? <span>{badge.label}</span> : null}
                </span>
              ))}
            </div>
            <p className={styles.pillars}>
              Governance · Compliance · Quality
            </p>
          </div>
        </div>
      </div>

      {/* Bottom copyright bar */}
      <div className={styles.bottomBar}>
        <div className={styles.bottomInner}>
          <p className={styles.copy}>
            &copy; {new Date().getFullYear()} {BRAND.tm}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
