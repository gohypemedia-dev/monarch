"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, ChevronRight, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import styles from "./Navbar.module.css";
import { useCart } from "./cart/CartProvider";
import { BRAND, CATEGORY_ORDER, SPICE_CATEGORIES, type SpiceCategoryKey, categoryHref, spiceImg, spicesInCategory } from "@/data/spices";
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

/* Top-level items: "Shop" (links to all spices), Categories, then New in.
   About, packaging, quality and contact live in the footer and mobile menu. */
const NAV_LINKS = [
  { name: "Categories", href: "/categories" },
  { name: "New in", href: "/#ed-new" },
];

const MOBILE_EXTRA_LINKS = [
  { name: "Contact", href: "/contact" },
  { name: "My account", href: "/account" },
];

function Selectors({ compact = false }: { compact?: boolean }) {
  const { currency, setCurrency } = useCart();
  const select = compact
    ? "h-11 w-full rounded-[var(--radius-sm)] border border-[#B65A3C]/15 bg-white px-3 text-sm text-[#B65A3C]"
    : "h-7 rounded-full border border-white/15 bg-white/10 pl-3 pr-7 text-xs font-semibold text-[#fdfcfa] focus:outline-none focus:border-[#fdfcfa] cursor-pointer [&>option]:text-[#B65A3C]";
  return (
    <>
      <label className={compact ? "block" : "inline-flex items-center gap-2"}>
        <span className={compact ? "block text-xs font-semibold text-[#B65A3C] mb-1.5" : "text-xs text-[#fdfcfa]/75"}>Currency</span>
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
  const [inHero, setInHero] = useState(pathname === "/");
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSpicesOpen, setMobileSpicesOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<SpiceCategoryKey>(CATEGORY_ORDER[0]);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const check = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (pathname !== "/") {
        setInHero(false);
        return;
      }
      const hero = document.querySelector("main section");
      if (hero) {
        setInHero(hero.getBoundingClientRect().bottom > 96);
      } else {
        setInHero(y < Math.max(480, window.innerHeight - 100));
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1280) setMenuOpen(false);
      check();
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", onResize);
    };
  }, [pathname]);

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

  const overHero = pathname === "/" && inHero;
  const isActive = (href: string) => (href.startsWith("/#") ? false : pathname === href || pathname.startsWith(`${href}/`));
  const spicesActive = pathname.startsWith("/shop") || SPICE_LINKS.some(link => pathname === link.href);
  const linkClass = (active: boolean) =>
    `relative py-2 text-[14px] font-medium uppercase tracking-[0.06em] whitespace-nowrap transition-colors duration-200 after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-px after:origin-left after:transition-transform after:duration-300 ${
      overHero
        ? `after:bg-[#fdfcfa] ${active ? "text-white after:scale-x-100" : "text-[#fdfcfa]/90 hover:text-white after:scale-x-0 hover:after:scale-x-100"}`
        : `after:bg-[#B65A3C] ${active ? "text-[#B65A3C] after:scale-x-100" : "text-[#B65A3C]/85 hover:text-[#B65A3C] after:scale-x-0 hover:after:scale-x-100"}`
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
        data-over-hero={overHero ? "true" : undefined}
        className={`monarch-nav sticky top-0 z-50 w-full transition-[background-color,color,box-shadow,border-color] duration-300 ${
          overHero
            ? "border-b border-transparent text-[#fdfcfa]"
            : `border-b border-[#B65A3C]/10 text-[#B65A3C] ${scrolled ? "shadow-[0_10px_30px_-12px_rgba(43,7,17,0.16)]" : ""}`
        }`}
        style={{ background: overHero ? "transparent" : "#fdfcfa" }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" />
        <div className="site-container relative z-[1] h-[var(--nav-h)] flex items-center gap-3 sm:gap-4 xl:grid xl:grid-cols-[1fr_auto_1fr] xl:gap-8">
          {/* Brand: left on small screens, centred between links and icons on desktop */}
          <Link href="/" aria-label={`${BRAND.name} home`} onClick={homeLinkClick} className="group inline-flex items-center justify-center shrink-0 xl:order-2 xl:justify-self-center transition-transform duration-300 hover:scale-[1.03]">
            <Image
              src={overHero ? "/spices/brand/navbar-compact-logo-darkbg.png" : "/spices/brand/navbar-compact-logo.png"}
              alt={`${BRAND.packLine} — ${BRAND.tagline}`}
              width={961}
              height={468}
              priority
              className={`h-14 sm:h-[68px] md:h-[76px] w-auto object-contain ${overHero ? "drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]" : ""}`}
            />
          </Link>

          {/* Desktop links, on the left */}
          <nav aria-label="Main" className="hidden xl:flex xl:order-1 items-center justify-start gap-6 min-[1440px]:gap-8">
            <Link href="/shop" className={linkClass(spicesActive)}>Shop</Link>
            <div className="relative group/cat">
              <Link
                href="/categories"
                className={`${linkClass(isActive("/categories") || SPICE_LINKS.slice(1).some(link => pathname === link.href))} inline-flex items-center gap-1.5`}
                aria-haspopup="true"
              >
                Categories
                <ChevronDown size={15} className="transition-transform duration-200 group-hover/cat:rotate-180 group-focus-within/cat:rotate-180" aria-hidden="true" />
              </Link>
              <div className="pointer-events-none opacity-0 translate-y-2 group-hover/cat:pointer-events-auto group-hover/cat:opacity-100 group-hover/cat:translate-y-0 group-focus-within/cat:pointer-events-auto group-focus-within/cat:opacity-100 group-focus-within/cat:translate-y-0 transition-all duration-200 absolute left-0 top-full pt-3 z-50">
                <div className="flex rounded-2xl bg-[#fdfcfa] text-[#1c1a16] shadow-[0_28px_70px_-14px_rgba(25,10,16,0.42)] ring-1 ring-[#B65A3C]/15 overflow-hidden">
                  {/* Left: category list */}
                  <div className="w-60 bg-[#f6ede4] border-r border-[#B65A3C]/10 p-3 flex flex-col justify-between">
                    <div>
                      <p className="px-3 pb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#B65A3C]/65">
                        Browse Categories
                      </p>
                      <div className="space-y-1">
                        {CATEGORY_ORDER.map(key => {
                          const cat = SPICE_CATEGORIES[key];
                          const href = categoryHref(key);
                          const isSelected = activeCategory === key;
                          const isCurrent = pathname === href;
                          const itemCount = spicesInCategory(key).length;
                          return (
                            <Link
                              key={key}
                              href={href}
                              onMouseEnter={() => setActiveCategory(key)}
                              onFocus={() => setActiveCategory(key)}
                              className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[14px] font-medium transition-all ${
                                isSelected
                                  ? "bg-[#fdfcfa] text-[#B65A3C] shadow-[0_6px_18px_-6px_rgba(182, 90, 60,0.22)] ring-1 ring-[#B65A3C]/12"
                                  : isCurrent
                                    ? "text-[#B65A3C] hover:bg-[#fdfcfa]/70"
                                    : "text-[#1c1a16] hover:bg-[#fdfcfa]/70 hover:text-[#B65A3C]"
                              }`}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className="w-7 h-7 rounded-lg shrink-0 grid place-items-center overflow-hidden bg-white ring-1 ring-black/5 p-0.5"
                                  aria-hidden="true"
                                >
                                  <Image
                                    src={spiceImg.jar(cat.heroSpice)}
                                    alt=""
                                    width={28}
                                    height={28}
                                    unoptimized
                                    className="w-full h-full object-contain"
                                  />
                                </span>
                                <span className="truncate">{sentenceCase(cat.navName)}</span>
                              </span>
                              <span className="flex items-center gap-1 shrink-0">
                                <span className={`text-[11px] tabular-nums px-1.5 py-0.5 rounded-full ${isSelected ? "bg-[#B65A3C]/10 text-[#B65A3C]" : "text-[#75675d]"}`}>
                                  {itemCount}
                                </span>
                                <ChevronRight
                                  size={14}
                                  className={`transition-transform duration-150 ${isSelected ? "text-[#B65A3C] translate-x-0.5" : "opacity-30"}`}
                                  aria-hidden="true"
                                />
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-[#B65A3C]/10">
                      <Link
                        href="/categories"
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-semibold text-[#B65A3C] hover:bg-[#fdfcfa] transition-colors"
                      >
                        <span>Explore all categories</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  {/* Right: visual 2-column grid of spices in hovered category */}
                  <div className="w-[540px] p-5 flex flex-col bg-[#fdfcfa]">
                    <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-[#B65A3C]/10">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#B65A3C]/70">
                          {SPICE_CATEGORIES[activeCategory].eyebrow}
                        </p>
                        <p className="text-[18px] font-semibold text-[#1c1a16] leading-tight mt-0.5">
                          {sentenceCase(SPICE_CATEGORIES[activeCategory].navName)}
                        </p>
                      </div>
                      <Link
                        href={categoryHref(activeCategory)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#B65A3C] text-white text-[12px] font-medium hover:bg-[#8E432B] transition-colors whitespace-nowrap"
                      >
                        View all
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-2 max-h-[340px] overflow-y-auto pr-1">
                      {spicesInCategory(activeCategory).map(spice => (
                        <Link
                          key={spice.id}
                          href={`/shop/${spice.slug}`}
                          className="group/item flex items-center gap-3 p-2 rounded-xl border border-transparent hover:border-[#B65A3C]/15 hover:bg-[#faf4ec] transition-all"
                        >
                          <span
                            className="w-11 h-11 rounded-xl shrink-0 grid place-items-center overflow-hidden p-1 ring-1 ring-black/5"
                            style={{
                              background: `radial-gradient(circle at 50% 45%, ${spice.colors[0]}28, #faf4ec)`,
                            }}
                            aria-hidden="true"
                          >
                            <Image
                              src={spiceImg.jar(spice.id)}
                              alt=""
                              width={44}
                              height={44}
                              unoptimized
                              className="w-full h-full object-contain transition-transform duration-200 group-hover/item:scale-105"
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[13.5px] font-medium text-[#1c1a16] group-hover/item:text-[#B65A3C] truncate">
                              {spice.name.replace(/ – .*$/, "")}
                            </span>
                            <span className="block text-[11.5px] text-[#75675d] truncate" lang="hi">
                              {spice.hi} · {spice.type}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {NAV_LINKS.filter(link => link.href !== "/categories").map(link => (
              <Link key={link.href} href={link.href} className={linkClass(isActive(link.href))}>{link.name}</Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="ml-auto xl:ml-0 xl:order-3 xl:justify-self-end flex items-center gap-0.5 sm:gap-2 shrink-0">
            <SearchCommand />
            <Link
              href="/account"
              aria-label="My account"
              className={`hidden sm:grid place-items-center w-11 h-11 rounded-full transition-colors ${
                overHero ? "text-[#fdfcfa] hover:bg-white/15" : "text-[#B65A3C] hover:bg-[#B65A3C]/10"
              }`}
            >
              <UserRound size={21} strokeWidth={1.7} />
            </Link>
            <button
              type="button"
              onClick={cart.open}
              aria-label={`Open cart, ${cart.lines.length} ${cart.lines.length === 1 ? "item" : "items"}`}
              aria-haspopup="dialog"
              className={`relative grid place-items-center w-10 h-10 sm:w-11 sm:h-11 rounded-full transition-colors cursor-pointer ${
                overHero ? "text-[#fdfcfa] hover:bg-white/15" : "text-[#B65A3C] hover:bg-[#B65A3C]/10"
              }`}
            >
              <ShoppingBag size={21} strokeWidth={1.7} />
              {cart.ready && cart.lines.length > 0 && (
                <span
                  className={`absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full text-[10px] font-semibold tabular-nums leading-none ${
                    overHero ? "bg-[#fdfcfa] text-[#B65A3C]" : "bg-[#B65A3C] text-[#fdfcfa]"
                  }`}
                >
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
              className={`xl:hidden grid place-items-center w-10 h-10 sm:w-11 sm:h-11 rounded-full transition-colors cursor-pointer ${
                overHero ? "text-[#fdfcfa] hover:bg-white/15" : "text-[#B65A3C] hover:bg-[#B65A3C]/10"
              }`}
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
              <Image src="/spices/brand/navbar-compact-logo.png" alt={`${BRAND.packLine}, ${BRAND.tagline}`} width={961} height={468} className={styles.drawerLogo} />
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
