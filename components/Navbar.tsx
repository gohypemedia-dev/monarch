"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import styles from "./Navbar.module.css";
import { useCart } from "./cart/CartProvider";
import { BRAND, CATEGORY_ORDER, SPICE_CATEGORIES, categoryHref } from "@/data/spices";
import { CURRENCY_ORDER, ROLES, ROLE_ORDER, isCurrency, isRole } from "@/data/shop";
import FssaiMark from "@/components/FssaiMark";
import { homeLinkClick } from "./heroMotion";
import Sparkles from "@/components/motion/Sparkles";
import SearchCommand from "./storefront/SearchCommand";

/** Category names read in sentence case ("Ground spices"). */
const sentenceCase = (text: string) => text.charAt(0) + text.slice(1).toLowerCase();

interface NavbarProps {
  onOpenQuoteModal: (productName?: string) => void;
  /** Kept for existing callers; the bar is now always solid. */
  immersiveHero?: boolean;
  glassEffect?: boolean;
}

const SPICE_LINKS = [
  { name: "All spices", href: "/shop" },
  ...CATEGORY_ORDER.map(key => ({ name: sentenceCase(SPICE_CATEGORIES[key].navName), href: categoryHref(key) })),
];

const PACK_LINKS = [
  { name: "Glass jars", note: "200 g, gold-finish lid", href: "/shop?pack=jar" },
  { name: "Refill pouches", note: "50 g to 1 kg", href: "/shop?pack=pouch" },
  { name: "Boxes", note: "50 g to 1 kg", href: "/shop?pack=box" },
];

/* Six top-level items: "Shop" opens the menu, the rest walk the homepage
   story. Packaging, quality and contact live in the footer and mobile menu. */
const NAV_LINKS = [
  { name: "Our story", href: "/#spice-route" },
  { name: "Spice guide", href: "/#spice-atlas" },
  { name: "Recipes", href: "/#recipes" },
  { name: "For business", href: "/#who-we-serve" },
  { name: "About", href: "/about-us" },
];

const MOBILE_EXTRA_LINKS = [
  { name: "Packaging", href: "/#packaging" },
  { name: "Quality", href: "/#quality" },
  { name: "Contact", href: "/contact" },
  { name: "My account", href: "/account" },
];

function Selectors({ compact = false }: { compact?: boolean }) {
  const { role, setRole, currency, setCurrency } = useCart();
  const select = compact
    ? "h-11 w-full rounded-[var(--radius-sm)] border border-[#2b0711]/15 bg-white px-3 text-sm text-[#2b0711]"
    : "h-7 rounded-full border border-white/15 bg-white/10 pl-3 pr-7 text-xs font-semibold text-[#fdfcfa] focus:outline-none focus:border-[#fdfcfa] cursor-pointer [&>option]:text-[#2b0711]";
  return (
    <>
      <label className={compact ? "block" : "inline-flex items-center gap-2"}>
        <span className={compact ? "block text-xs font-semibold text-[#2b0711] mb-1.5" : "text-xs text-[#fdfcfa]/75"}>Buying as</span>
        <select value={role} onChange={event => isRole(event.target.value) && setRole(event.target.value)} className={select} aria-label="Buying as">
          {ROLE_ORDER.map(option => <option key={option} value={option}>{ROLES[option].name}</option>)}
        </select>
      </label>
      <label className={compact ? "block" : "inline-flex items-center gap-2"}>
        <span className={compact ? "block text-xs font-semibold text-[#2b0711] mb-1.5" : "text-xs text-[#fdfcfa]/75"}>Currency</span>
        <select value={currency} onChange={event => isCurrency(event.target.value) && setCurrency(event.target.value)} className={select} aria-label="Currency">
          {CURRENCY_ORDER.map(option => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>
    </>
  );
}

export default function Navbar({ onOpenQuoteModal }: NavbarProps) {
  const cart = useCart();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [spicesOpen, setSpicesOpen] = useState(false);
  const [mobileSpicesOpen, setMobileSpicesOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onResize = () => { if (window.innerWidth >= 1280) setMenuOpen(false); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const onDown = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setSpicesOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  // Native modal keeps focus inside the menu and restores it on close.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!menuOpen) {
      if (dialog.open) dialog.close();
      return;
    }
    const previous = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      if (dialog.open) dialog.close();
    };
  }, [menuOpen]);

  const isActive = (href: string) => (href.startsWith("/#") ? false : pathname === href || pathname.startsWith(`${href}/`));
  const spicesActive = pathname.startsWith("/shop") || SPICE_LINKS.some(link => pathname === link.href);
  const linkClass = (active: boolean) =>
    `relative py-2 text-[15px] font-medium whitespace-nowrap transition-colors duration-200 after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-[#fdfcfa] after:transition-transform after:duration-300 ${
      active ? "text-white after:scale-x-100" : "text-[#fdfcfa]/85 hover:text-white after:scale-x-0 hover:after:scale-x-100"
    }`;

  return (
    <>
      {/* Top bar: scrolls away; the main bar below stays pinned. */}
      <div className="hidden md:block bg-black text-[#fdfcfa] text-xs">
        <div className="site-container h-9 flex items-center justify-between gap-6">
          <p className="flex items-center gap-3">
            <FssaiMark height={17} chip showLicence licenceClassName="text-[#fdfcfa]/80" />
            <span className="font-semibold text-[#fdfcfa]">Registered</span>
            <i aria-hidden="true" className="w-1 h-1 rounded-full bg-[#fdfcfa]/50" />
            <span className="text-[#fdfcfa]/80">{BRAND.legalName}, New Delhi</span>
          </p>
          <div className="flex items-center gap-5">
            <Selectors />
          </div>
        </div>
      </div>

      <header
        className={`monarch-nav sticky top-0 z-50 w-full text-white transition-shadow duration-300 ${scrolled ? "shadow-[0_10px_30px_-12px_rgba(20,0,5,0.55)]" : ""}`}
        style={{ background: "linear-gradient(100deg, #2b0711 0%, #3a0b19 55%, #2b0711 100%)" }}
      >
        {/* Gold sparkles like the footer, clipped to the bar so menus can still drop below it */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <Sparkles tone="dark" density={0.45} />
        </div>
        <div className="site-container relative z-[1] h-[var(--nav-h)] flex items-center gap-3 sm:gap-4 xl:gap-8">
          {/* Brand */}
          <Link href="/" aria-label={`${BRAND.name} home`} onClick={homeLinkClick} className="group flex items-center gap-2.5 sm:gap-3 shrink-0">
            <Image src={BRAND.crest} alt="" width={420} height={243} priority className="h-8 sm:h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.04]" />
            <span className="hidden min-[380px]:flex flex-col leading-none">
              <b className="font-serif font-semibold text-[13px] min-[420px]:text-[14px] sm:text-[17px] tracking-[0.05em] min-[420px]:tracking-[0.1em] sm:tracking-[0.12em] text-[#fdfcfa] whitespace-nowrap">MONARCH FLAVOR<sup className="text-[0.5em] ml-0.5">™</sup></b>
              <small className="hidden sm:block mt-1 text-[11px] italic tracking-wide text-[#fdfcfa]/80 whitespace-nowrap">{BRAND.tagline}</small>
            </span>
          </Link>

          {/* Desktop links */}
          <nav aria-label="Main" className="hidden xl:flex flex-1 items-center justify-center gap-5 min-[1440px]:gap-7">
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => setSpicesOpen(true)}
              onMouseLeave={() => setSpicesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setSpicesOpen(open => !open)}
                aria-expanded={spicesOpen}
                aria-controls="shop-menu"
                className={`${linkClass(spicesActive)} inline-flex items-center gap-1 cursor-pointer`}
              >
                Shop <ChevronDown size={15} className={`transition-transform duration-200 ${spicesOpen ? "rotate-180" : ""}`} />
              </button>
              <div
                id="shop-menu"
                onKeyDown={event => { if (event.key === "Escape") setSpicesOpen(false); }}
                className={`absolute left-0 top-full -ml-6 pt-3 transition-[opacity,transform,visibility] duration-200 ${spicesOpen ? "visible opacity-100 translate-y-0" : "invisible opacity-0 -translate-y-1"}`}
              >
                <div className="grid w-[520px] grid-cols-[1.1fr_1fr] gap-1 rounded-[var(--radius-lg)] bg-[#fdfcfa] p-2 shadow-[var(--shadow-float)] border border-[#2b0711]/10">
                  <div className="p-1.5">
                    <p className="px-3 pt-2 pb-1.5 text-[13px] font-medium text-[#75675d]">By category</p>
                    {SPICE_LINKS.map(link => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setSpicesOpen(false)}
                        className="flex items-center justify-between rounded-[var(--radius-sm)] px-3 py-2.5 text-sm font-semibold text-[#2b0711] hover:bg-[#2b0711]/6 transition-colors"
                      >
                        {link.name}
                        <ArrowUpRight size={14} className="opacity-50" />
                      </Link>
                    ))}
                  </div>
                  <div className="rounded-[var(--radius-sm)] bg-[#f1ebe3] p-1.5">
                    <p className="px-3 pt-2 pb-1.5 text-[13px] font-medium text-[#75675d]">By pack</p>
                    {PACK_LINKS.map(link => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setSpicesOpen(false)}
                        className="block rounded-[var(--radius-sm)] px-3 py-2 hover:bg-white/70 transition-colors"
                      >
                        <span className="block text-sm font-semibold text-[#2b0711]">{link.name}</span>
                        <span className="block text-xs text-[#75675d]">{link.note}</span>
                      </Link>
                    ))}
                    <Link
                      href="/#shop-by-category"
                      onClick={() => setSpicesOpen(false)}
                      className="mt-1 flex items-center gap-1.5 rounded-[var(--radius-sm)] px-3 py-2 text-[13px] font-semibold text-[#9c6d26] hover:text-[#2b0711] transition-colors"
                    >
                      See the collection <ArrowUpRight size={14} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => { setSpicesOpen(false); onOpenQuoteModal("Monarch Flavor Spices"); }}
                      className="mt-1 flex w-full items-center justify-between rounded-[var(--radius-sm)] bg-[#2b0711] px-3 py-2.5 text-[13px] font-semibold text-[#fdfcfa] hover:bg-[#1f050c] transition-colors cursor-pointer"
                    >
                      Bulk or trade enquiry <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
            {NAV_LINKS.map(link => (
              <Link key={link.href} href={link.href} className={linkClass(isActive(link.href))}>{link.name}</Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="ml-auto xl:ml-0 flex items-center gap-0.5 sm:gap-2 shrink-0">
            <SearchCommand />
            <Link href="/account" aria-label="My account" className={`hidden sm:grid place-items-center w-11 h-11 rounded-full transition-colors hover:bg-white/10 ${isActive("/account") ? "text-[#fdfcfa]" : "text-[#fdfcfa]"}`}>
              <UserRound size={21} strokeWidth={1.7} />
            </Link>
            <button
              type="button"
              onClick={cart.open}
              aria-label={`Open ${ROLES[cart.role].quote ? "quote" : "cart"}, ${cart.lines.length} ${cart.lines.length === 1 ? "item" : "items"}`}
              aria-haspopup="dialog"
              className="relative grid place-items-center w-10 h-10 sm:w-11 sm:h-11 rounded-full text-[#fdfcfa] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ShoppingBag size={21} strokeWidth={1.7} />
              {cart.ready && cart.lines.length > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-[#fdfcfa] text-[#2b0711] text-[10px] font-semibold tabular-nums leading-none">
                  {cart.lines.length > 99 ? "99+" : cart.lines.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onOpenQuoteModal("Monarch Flavor Spices")}
              className="hidden sm:inline-flex xl:hidden 2xl:inline-flex items-center h-11 px-5 ml-1 rounded-[var(--radius)] bg-[#fdfcfa] text-[#2b0711] text-sm font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Bulk order
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-controls="mobile-navigation"
              className="xl:hidden grid place-items-center w-10 h-10 sm:w-11 sm:h-11 rounded-full text-[#fdfcfa] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={dialogRef}
        id="mobile-navigation"
        aria-label="Main navigation"
        className={styles.drawer}
        onCancel={() => setMenuOpen(false)}
        onClose={() => { setMenuOpen(false); setMobileSpicesOpen(false); }}
        onClick={event => { if (event.target === event.currentTarget) setMenuOpen(false); }}
      >
        <div className={styles.panel}>
          <div className={styles.drawerHeader}>
            <Link href="/" aria-label={`${BRAND.name} home`} onClick={event => { setMenuOpen(false); homeLinkClick(event); }}>
              <Image src={BRAND.lockup} alt={`${BRAND.packLine}, ${BRAND.tagline}`} width={820} height={676} className={styles.drawerLogo} />
            </Link>
            <button type="button" autoFocus className={styles.close} aria-label="Close menu" onClick={() => setMenuOpen(false)}><X size={22} /></button>
          </div>
          <nav className={styles.mobileNav} aria-label="Mobile navigation">
            <div>
              <button type="button" className={styles.navLink} aria-expanded={mobileSpicesOpen} aria-controls="mobile-spices" onClick={() => setMobileSpicesOpen(value => !value)}>
                Shop <ChevronDown size={20} className={styles.chevron} data-expanded={mobileSpicesOpen} />
              </button>
              <div id="mobile-spices" className={styles.accordion} data-expanded={mobileSpicesOpen} inert={!mobileSpicesOpen}>
                <div className={styles.accordionInner}>
                  <div className={styles.categoryLinks}>
                    {[...SPICE_LINKS, ...PACK_LINKS].map(link => <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>{link.name}<ArrowUpRight size={16} aria-hidden="true" /></Link>)}
                  </div>
                </div>
              </div>
            </div>
            {[...NAV_LINKS, ...MOBILE_EXTRA_LINKS].map(link => (
              <Link key={link.href} href={link.href} className={styles.navLink} onClick={() => setMenuOpen(false)}>{link.name}<ArrowUpRight size={19} aria-hidden="true" /></Link>
            ))}
          </nav>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Selectors compact />
          </div>
          <button type="button" className={styles.quote} onClick={() => { setMenuOpen(false); onOpenQuoteModal("Monarch Flavor Spices"); }}>
            Bulk or trade enquiry <ArrowUpRight size={19} aria-hidden="true" />
          </button>
        </div>
      </dialog>
    </>
  );
}
