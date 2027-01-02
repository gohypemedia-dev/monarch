"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, ChevronRight, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import styles from "./Navbar.module.css";
import { useCart } from "./cart/CartProvider";
import { BRAND, CATEGORY_ORDER, SPICE_CATEGORIES, type SpiceCategoryKey, categoryHref, spiceImg, spicesInCategory } from "@/data/spices";
import { CURRENCIES, CURRENCY_ORDER, type Currency } from "@/data/shop";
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

function CountryFlag({ code, className = "" }: { code: Currency; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 16"
      aria-hidden="true"
      className={`w-4 h-[11px] rounded-[2px] shrink-0 ring-1 ring-black/15 ${className}`}
    >
      {code === "INR" && (
        <>
          <rect width="24" height="5.33" y="0" fill="#FF9933" />
          <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
          <rect width="24" height="5.33" y="10.67" fill="#138808" />
          <circle cx="12" cy="8" r="2.1" fill="none" stroke="#000080" strokeWidth="0.7" />
          <circle cx="12" cy="8" r="0.6" fill="#000080" />
        </>
      )}
      {code === "USD" && (
        <>
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect width="24" height="2.3" y="0" fill="#B22234" />
          <rect width="24" height="2.3" y="4.6" fill="#B22234" />
          <rect width="24" height="2.3" y="9.2" fill="#B22234" />
          <rect width="24" height="2.3" y="13.7" fill="#B22234" />
          <rect width="11" height="8.8" fill="#3C3B6E" />
          <circle cx="3" cy="2.5" r="0.6" fill="#FFFFFF" />
          <circle cx="6" cy="2.5" r="0.6" fill="#FFFFFF" />
          <circle cx="9" cy="2.5" r="0.6" fill="#FFFFFF" />
          <circle cx="4.5" cy="4.6" r="0.6" fill="#FFFFFF" />
          <circle cx="7.5" cy="4.6" r="0.6" fill="#FFFFFF" />
          <circle cx="3" cy="6.7" r="0.6" fill="#FFFFFF" />
          <circle cx="6" cy="6.7" r="0.6" fill="#FFFFFF" />
          <circle cx="9" cy="6.7" r="0.6" fill="#FFFFFF" />
        </>
      )}
      {code === "AED" && (
        <>
          <rect width="18" height="5.33" x="6" y="0" fill="#00732F" />
          <rect width="18" height="5.34" x="6" y="5.33" fill="#FFFFFF" />
          <rect width="18" height="5.33" x="6" y="10.67" fill="#000000" />
          <rect width="6" height="16" x="0" y="0" fill="#FF0000" />
        </>
      )}
      {code === "GBP" && (
        <>
          <rect width="24" height="16" fill="#012169" />
          <path d="M0 0 L24 16 M24 0 L0 16" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M0 0 L24 16 M24 0 L0 16" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M12 0 V16 M0 8 H24" stroke="#FFFFFF" strokeWidth="4.6" />
          <path d="M12 0 V16 M0 8 H24" stroke="#C8102E" strokeWidth="2.6" />
        </>
      )}
      {code === "EUR" && (
        <>
          <rect width="24" height="16" fill="#003399" />
          <circle cx="12" cy="3.5" r="0.7" fill="#FFCC00" />
          <circle cx="15.2" cy="4.8" r="0.7" fill="#FFCC00" />
          <circle cx="16.5" cy="8" r="0.7" fill="#FFCC00" />
          <circle cx="15.2" cy="11.2" r="0.7" fill="#FFCC00" />
          <circle cx="12" cy="12.5" r="0.7" fill="#FFCC00" />
          <circle cx="8.8" cy="11.2" r="0.7" fill="#FFCC00" />
          <circle cx="7.5" cy="8" r="0.7" fill="#FFCC00" />
          <circle cx="8.8" cy="4.8" r="0.7" fill="#FFCC00" />
        </>
      )}
      {code === "AUD" && (
        <>
          <rect width="24" height="16" fill="#00008B" />
          <path d="M0 0 L11 8 M11 0 L0 8" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M0 0 L11 8 M11 0 L0 8" stroke="#FF0000" strokeWidth="0.9" />
          <path d="M5.5 0 V8 M0 4 H11" stroke="#FFFFFF" strokeWidth="2.6" />
          <path d="M5.5 0 V8 M0 4 H11" stroke="#FF0000" strokeWidth="1.4" />
          <circle cx="5.5" cy="12" r="1.2" fill="#FFFFFF" />
          <circle cx="18" cy="4" r="0.8" fill="#FFFFFF" />
          <circle cx="20.5" cy="7" r="0.8" fill="#FFFFFF" />
          <circle cx="16" cy="8.5" r="0.8" fill="#FFFFFF" />
          <circle cx="18.5" cy="12" r="0.9" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
}

function Selectors({ compact = false }: { compact?: boolean }) {
  const { currency, setCurrency } = useCart();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || compact) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, compact]);

  if (compact) {
    return (
      <div className="block">
        <span className="block text-[12px] font-medium uppercase tracking-[0.08em] text-[#902d50]/75 mb-2">
          Country
        </span>
        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          aria-expanded={open}
          aria-controls="mobile-currency-list"
          className={styles.currencyTrigger}
        >
          <span className="inline-flex items-center gap-2">
            <CountryFlag code={currency} />
            <span>{CURRENCIES[currency].country}</span>
            <span className="text-[13px] font-normal text-[#902d50]/60">
              {currency}
            </span>
          </span>
          <ChevronDown size={16} className={styles.chevron} data-expanded={open} aria-hidden="true" />
        </button>
        <div id="mobile-currency-list" className={styles.accordion} data-expanded={open} inert={!open}>
          <div className={styles.accordionInner}>
            <div className={styles.currencyGrid} role="listbox" aria-label="Select country">
              {CURRENCY_ORDER.map(option => {
                const selected = option === currency;
                const { country } = CURRENCIES[option];
                return (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      setCurrency(option);
                      setOpen(false);
                    }}
                    className={styles.currencyOption}
                    data-active={selected || undefined}
                  >
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <CountryFlag code={option} />
                      <span className="truncate">{country}</span>
                    </span>
                    <span className={styles.currencySymbol}>{option}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Country: ${CURRENCIES[currency].country} (${currency})`}
        className="inline-flex items-center gap-1.5 h-6 rounded-full px-2 text-[#fdfcfa]/85 transition-colors hover:bg-white/10 hover:text-[#fdfcfa] cursor-pointer"
      >
        <CountryFlag code={currency} />
        <span className="text-[11px] font-semibold tracking-[0.06em]">{CURRENCIES[currency].country}</span>
        <ChevronDown
          size={11}
          strokeWidth={2}
          aria-hidden="true"
          className={`opacity-75 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div
          role="listbox"
          aria-label="Select country"
          className="absolute right-0 top-full mt-2 w-48 rounded-xl bg-[#fdfcfa] p-1.5 shadow-[0_18px_40px_-10px_rgba(25,10,16,0.32)] ring-1 ring-[#902d50]/12 z-[60]"
        >
          {CURRENCY_ORDER.map(option => {
            const selected = option === currency;
            const { country, symbol } = CURRENCIES[option];
            const sym = symbol.trim();
            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  setCurrency(option);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[12px] font-medium transition-colors cursor-pointer ${
                  selected
                    ? "bg-[#902d50] text-white"
                    : "text-[#1c1a16] hover:bg-[#f2e5e9] hover:text-[#902d50]"
                }`}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <CountryFlag code={option} />
                  <span className="truncate">{country}</span>
                </span>
                <span className={selected ? "text-white/80" : "text-[#902d50]/65"}>
                  {option}{option !== "AED" ? ` · ${sym}` : ""}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const ANNOUNCEMENTS = [
  "Uncompromising Quality. Unquestionable Trust.",
  "Pure in Quality. Firm in Commitment.",
  "Excellence Is Never Negotiable.",
] as const;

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
      if (pathname !== "/" || window.innerWidth < 768) {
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
        : `after:bg-[#902d50] ${active ? "text-[#902d50] after:scale-x-100" : "text-[#902d50]/85 hover:text-[#902d50] after:scale-x-0 hover:after:scale-x-100"}`
    }`;

  return (
    <>
      {/* Top bar: currency selector on right. */}
      <div className="block bg-black text-[#fdfcfa] relative z-[51] -mb-px pb-px border-0">
        <div className="site-container min-h-8 lg:h-9 py-1.5 lg:py-0 flex items-center justify-end lg:gap-6">
          <div className="hidden lg:flex items-center shrink-0">
            <Selectors />
          </div>
        </div>
      </div>

      <header
        data-over-hero={overHero ? "true" : undefined}
        className={`monarch-nav sticky top-0 z-50 w-full transition-[background-color,color,box-shadow,border-color] duration-300 ${
          overHero
            ? "border-b-0 text-[#fdfcfa]"
            : `border-b border-[#902d50]/10 text-[#902d50] ${scrolled ? "shadow-[0_10px_30px_-12px_rgba(43,7,17,0.16)]" : ""}`
        }`}
        style={{ background: overHero ? "transparent" : "#fdfcfa" }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" />
        <div className="site-container relative z-[1] h-[var(--nav-h)] grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4 xl:gap-8">
          {/* Mobile left controls: hamburger menu + search */}
          <div className="flex xl:hidden order-1 justify-self-start items-center gap-0.5 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-controls="mobile-navigation"
              className={`grid place-items-center w-9 h-9 sm:w-11 sm:h-11 rounded-full transition-colors cursor-pointer ${
                overHero ? "text-[#fdfcfa] hover:bg-white/15" : "text-[#902d50] hover:bg-[#902d50]/10"
              }`}
            >
              <Menu size={21} strokeWidth={1.8} />
            </button>
            <SearchCommand mode="mobile" />
          </div>

          {/* Brand: centred on mobile, tablet and desktop */}
          <Link href="/" aria-label={`${BRAND.name} home`} onClick={homeLinkClick} className="group order-2 justify-self-center inline-flex items-center justify-center shrink-0 transition-transform duration-300 hover:scale-[1.03]">
            <Image
              src={overHero ? "/spices/brand/navbar-compact-logo-darkbg.png" : "/spices/brand/navbar-compact-logo.png"}
              alt={`${BRAND.packLine} — ${BRAND.tagline}`}
              width={961}
              height={468}
              priority
              className={`h-[50px] sm:h-[58px] md:h-[64px] xl:h-[68px] w-auto object-contain ${overHero ? "drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]" : ""}`}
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
                <div className="flex rounded-2xl bg-[#fdfcfa] text-[#1c1a16] shadow-[0_28px_70px_-14px_rgba(25,10,16,0.42)] ring-1 ring-[#902d50]/15 overflow-hidden">
                  {/* Left: category list */}
                  <div className="w-60 bg-[#f6ede4] border-r border-[#902d50]/10 p-3 flex flex-col justify-between">
                    <div>
                      <p className="px-3 pb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#902d50]/65">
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
                                  ? "bg-[#fdfcfa] text-[#902d50] shadow-[0_6px_18px_-6px_rgba(144, 45, 80,0.22)] ring-1 ring-[#902d50]/12"
                                  : isCurrent
                                    ? "text-[#902d50] hover:bg-[#fdfcfa]/70"
                                    : "text-[#1c1a16] hover:bg-[#fdfcfa]/70 hover:text-[#902d50]"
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
                                <span className={`text-[11px] tabular-nums px-1.5 py-0.5 rounded-full ${isSelected ? "bg-[#902d50]/10 text-[#902d50]" : "text-[#75675d]"}`}>
                                  {itemCount}
                                </span>
                                <ChevronRight
                                  size={14}
                                  className={`transition-transform duration-150 ${isSelected ? "text-[#902d50] translate-x-0.5" : "opacity-30"}`}
                                  aria-hidden="true"
                                />
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-[#902d50]/10">
                      <Link
                        href="/categories"
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-semibold text-[#902d50] hover:bg-[#fdfcfa] transition-colors"
                      >
                        <span>Explore all categories</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  {/* Right: visual 2-column grid of spices in hovered category */}
                  <div className="w-[540px] p-5 flex flex-col bg-[#fdfcfa]">
                    <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-[#902d50]/10">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#902d50]/70">
                          {SPICE_CATEGORIES[activeCategory].eyebrow}
                        </p>
                        <p className="text-[18px] font-semibold text-[#1c1a16] leading-tight mt-0.5">
                          {sentenceCase(SPICE_CATEGORIES[activeCategory].navName)}
                        </p>
                      </div>
                      <Link
                        href={categoryHref(activeCategory)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#902d50] text-white text-[12px] font-medium hover:bg-[#72213e] transition-colors whitespace-nowrap"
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
                          className="group/item flex items-center gap-3 p-2 rounded-xl border border-transparent hover:border-[#902d50]/15 hover:bg-[#faf4ec] transition-all"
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
                            <span className="block text-[13.5px] font-medium text-[#1c1a16] group-hover/item:text-[#902d50] truncate">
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
          <div className="order-3 justify-self-end flex items-center gap-0.5 sm:gap-2 shrink-0">
            <SearchCommand mode="desktop" />
            <Link
              href="/account"
              aria-label="My account"
              className={`grid place-items-center w-9 h-9 sm:w-11 sm:h-11 rounded-full transition-colors ${
                overHero ? "text-[#fdfcfa] hover:bg-white/15" : "text-[#902d50] hover:bg-[#902d50]/10"
              }`}
            >
              <UserRound size={20} strokeWidth={1.7} />
            </Link>
            <button
              type="button"
              onClick={cart.open}
              aria-label={`Open cart, ${cart.lines.length} ${cart.lines.length === 1 ? "item" : "items"}`}
              aria-haspopup="dialog"
              className={`relative grid place-items-center w-9 h-9 sm:w-11 sm:h-11 rounded-full transition-colors cursor-pointer ${
                overHero ? "text-[#fdfcfa] hover:bg-white/15" : "text-[#902d50] hover:bg-[#902d50]/10"
              }`}
            >
              <ShoppingBag size={20} strokeWidth={1.7} />
              {cart.ready && cart.lines.length > 0 && (
                <span
                  className={`absolute top-0.5 right-0 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full text-[10px] font-semibold tabular-nums leading-none ${
                    overHero ? "bg-[#fdfcfa] text-[#902d50]" : "bg-[#902d50] text-[#fdfcfa]"
                  }`}
                >
                  {cart.lines.length > 99 ? "99+" : cart.lines.length}
                </span>
              )}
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
            <button type="button" autoFocus className={styles.close} aria-label="Close menu" onClick={() => setMenuOpen(false)}>
              <X size={20} strokeWidth={1.8} />
            </button>
            <Link href="/" aria-label={`${BRAND.name} home`} className={styles.drawerLogoLink} onClick={event => { setMenuOpen(false); homeLinkClick(event); }}>
              <Image src="/spices/brand/navbar-compact-logo.png" alt={`${BRAND.packLine}, ${BRAND.tagline}`} width={961} height={468} className={styles.drawerLogo} />
            </Link>
            <span aria-hidden="true" className={styles.drawerSpacer} />
          </div>
          <nav className={styles.mobileNav} aria-label="Mobile navigation">
            <Link
              href="/shop"
              className={styles.navLink}
              data-active={spicesActive || undefined}
              onClick={() => setMenuOpen(false)}
            >
              Shop <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <div>
              <button
                type="button"
                className={styles.navLink}
                data-active={(isActive("/categories") || SPICE_LINKS.slice(1).some(link => pathname === link.href)) || undefined}
                aria-expanded={mobileSpicesOpen}
                aria-controls="mobile-categories"
                onClick={() => setMobileSpicesOpen(value => !value)}
              >
                Categories <ChevronDown size={18} className={styles.chevron} data-expanded={mobileSpicesOpen} aria-hidden="true" />
              </button>
              <div id="mobile-categories" className={styles.accordion} data-expanded={mobileSpicesOpen} inert={!mobileSpicesOpen}>
                <div className={styles.accordionInner}>
                  <div className={styles.categoryLinks}>
                    {CATEGORY_ORDER.map(key => {
                      const cat = SPICE_CATEGORIES[key];
                      const href = categoryHref(key);
                      const itemCount = spicesInCategory(key).length;
                      const isCurrent = pathname === href;
                      return (
                        <Link
                          key={key}
                          href={href}
                          className={styles.categoryItem}
                          data-active={isCurrent || undefined}
                          onClick={() => setMenuOpen(false)}
                        >
                          <span className={styles.categoryLeft}>
                            <span className={styles.categoryThumb} aria-hidden="true">
                              <Image
                                src={spiceImg.jar(cat.heroSpice)}
                                alt=""
                                width={30}
                                height={30}
                                unoptimized
                                className="w-full h-full object-contain"
                              />
                            </span>
                            <span className={styles.categoryName}>{sentenceCase(cat.navName)}</span>
                          </span>
                          <span className={styles.categoryRight}>
                            <span className={styles.categoryCount}>{itemCount}</span>
                            <ChevronRight size={14} aria-hidden="true" />
                          </span>
                        </Link>
                      );
                    })}
                    <Link href="/categories" className={styles.exploreAll} onClick={() => setMenuOpen(false)}>
                      <span>Explore all categories</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            {NAV_LINKS.filter(link => link.href !== "/categories").map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={styles.navLink}
                data-active={isActive(link.href) || undefined}
                onClick={() => setMenuOpen(false)}
              >
                {link.name} <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            ))}
          </nav>

          <div className={styles.drawerFooter}>
            <div className={styles.secondaryNav}>
              {MOBILE_EXTRA_LINKS.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={styles.secondaryLink}
                  data-active={isActive(link.href) || undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.name}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              ))}
            </div>

            <div className={styles.drawerCurrency}>
              <Selectors compact />
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
