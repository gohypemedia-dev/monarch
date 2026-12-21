"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import styles from "./Navbar.module.css";
import { useCart } from "./cart/CartProvider";
import { BRAND, CATEGORY_ORDER, SPICE_CATEGORIES, categoryHref } from "@/data/spices";
import { CURRENCY_ORDER, isCurrency } from "@/data/shop";
import FssaiMark from "@/components/FssaiMark";
import { homeLinkClick } from "./heroMotion";
import Sparkles from "@/components/motion/Sparkles";
import SearchCommand from "./storefront/SearchCommand";

/** Category names read in sentence case ("Ground spices"). */
const sentenceCase = (text: string) => text.charAt(0) + text.slice(1).toLowerCase();

interface NavbarProps {
  /** Kept for existing callers; the store is customer-only, so there is no trade enquiry button. */
  onOpenQuoteModal?: (productName?: string) => void;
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

/* Two top-level items: "Shop" (links to all spices), then New in.
   About, packaging, quality and contact live in the footer and mobile menu. */
const NAV_LINKS = [
  { name: "New in", href: "/#ed-new" },
];

const MOBILE_EXTRA_LINKS = [
  { name: "Contact", href: "/contact" },
  { name: "My account", href: "/account" },
];

function Selectors({ compact = false }: { compact?: boolean }) {
  const { currency, setCurrency } = useCart();
  const select = compact
    ? "h-11 w-full rounded-[var(--radius-sm)] border border-[#2b0711]/15 bg-white px-3 text-sm text-[#2b0711]"
    : "h-7 rounded-full border border-white/15 bg-white/10 pl-3 pr-7 text-xs font-semibold text-[#fdfcfa] focus:outline-none focus:border-[#fdfcfa] cursor-pointer [&>option]:text-[#2b0711]";
  return (
    <>
      <label className={compact ? "block" : "inline-flex items-center gap-2"}>
        <span className={compact ? "block text-xs font-semibold text-[#2b0711] mb-1.5" : "text-xs text-[#fdfcfa]/75"}>Currency</span>
        <select value={currency} onChange={event => isCurrency(event.target.value) && setCurrency(event.target.value)} className={select} aria-label="Currency">
          {CURRENCY_ORDER.map(option => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>
    </>
  );
}

export default function Navbar(_props: NavbarProps) {
  const cart = useCart();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSpicesOpen, setMobileSpicesOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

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

  const overHero = pathname === "/" && !scrolled;

  return (
    <>
      {/* Top bar: scrolls away; the main bar below stays pinned. */}
      <div className="hidden md:block bg-black text-[#fdfcfa] text-xs">
        <div className="site-container h-9 flex items-center justify-between gap-6">
          <p className="flex items-center gap-3">
            <FssaiMark height={17} chip showLicence licenceClassName="text-[#fdfcfa]/80" />
            <span className="font-semibold text-[#fdfcfa]">Registered</span>
            <i aria-hidden="true" className="w-1 h-1 rounded-full bg-[#fdfcfa]/50" />
            <span className="text-[#fdfcfa]/85">{BRAND.tm}</span>
            <i aria-hidden="true" className="w-1 h-1 rounded-full bg-[#fdfcfa]/50" />
            <span className="text-[#fdfcfa]/75">Governance · Compliance · Quality</span>
          </p>
          <div className="flex items-center gap-5">
            <Selectors />
          </div>
        </div>
      </div>

      <header
        className={`monarch-nav sticky top-0 z-50 w-full text-white transition-shadow duration-300 ${scrolled ? "shadow-[0_10px_30px_-12px_rgba(20,0,5,0.55)]" : ""}`}
        style={{ background: overHero ? "transparent" : "linear-gradient(100deg, #2b0711 0%, #3a0b19 55%, #2b0711 100%)", transition: "background .3s" }}
      >
        {/* Gold sparkles like the footer, clipped to the bar so menus can still drop below it */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {!overHero && <Sparkles tone="dark" density={0.45} />}
        </div>
        <div className="site-container relative z-[1] h-[var(--nav-h)] flex items-center gap-3 sm:gap-4 xl:grid xl:grid-cols-[1fr_auto_1fr] xl:gap-8">
          {/* Brand: left on small screens, centred between links and icons on desktop */}
          <Link href="/" aria-label={`${BRAND.name} home`} onClick={homeLinkClick} className="group flex items-center gap-2.5 sm:gap-3 shrink-0 xl:order-2 xl:justify-self-center">
            <Image src={BRAND.crest} alt="" width={420} height={243} priority className="h-8 sm:h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.04]" />
            <span className="hidden min-[380px]:flex flex-col leading-none">
              <b className="font-serif font-semibold text-[13px] min-[420px]:text-[14px] sm:text-[17px] tracking-[0.05em] min-[420px]:tracking-[0.1em] sm:tracking-[0.12em] text-[#fdfcfa] whitespace-nowrap">MONARCH FLAVOR<sup className="text-[0.5em] ml-0.5">™</sup></b>
              <small className="hidden sm:block mt-1 text-[11px] italic tracking-wide text-[#fdfcfa]/80 whitespace-nowrap">{BRAND.tagline}</small>
            </span>
          </Link>

          {/* Desktop links, on the left */}
          <nav aria-label="Main" className="hidden xl:flex xl:order-1 items-center justify-start gap-6 min-[1440px]:gap-8">
            <Link href="/shop" className={linkClass(spicesActive)}>Shop</Link>
            {NAV_LINKS.map(link => (
              <Link key={link.href} href={link.href} className={linkClass(isActive(link.href))}>{link.name}</Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="ml-auto xl:ml-0 xl:order-3 xl:justify-self-end flex items-center gap-0.5 sm:gap-2 shrink-0">
            <SearchCommand />
            <Link href="/account" aria-label="My account" className={`hidden sm:grid place-items-center w-11 h-11 rounded-full transition-colors hover:bg-white/10 ${isActive("/account") ? "text-[#fdfcfa]" : "text-[#fdfcfa]"}`}>
              <UserRound size={21} strokeWidth={1.7} />
            </Link>
            <button
              type="button"
              onClick={cart.open}
              aria-label={`Open cart, ${cart.lines.length} ${cart.lines.length === 1 ? "item" : "items"}`}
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
          <div className="mt-6 grid grid-cols-1 gap-3">
            <Selectors compact />
          </div>
        </div>
      </dialog>
    </>
  );
}
