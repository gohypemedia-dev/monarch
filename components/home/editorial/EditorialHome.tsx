"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import {
  CATEGORY_ORDER,
  SPICES,
  SPICE_BY_ID,
  SPICE_CATEGORIES,
  TESTIMONIALS,
  categoryHref,
  spiceImg,
  spicesInCategory,
  type Spice,
  type SpiceCategoryKey,
} from "@/data/spices";
import ScrollMarquee from "@/components/ScrollMarquee";
import HeroMarquee from "@/components/home/HeroMarquee";
import PromiseReveal from "@/components/PromiseReveal";
import FreshZoomReveal from "@/components/FreshZoomReveal";
import SpiceStory from "@/components/home/SpiceStory";
import SpiceAtlas from "@/components/storefront/SpiceAtlas";
import { useReveal } from "./useReveal";
import styles from "./Editorial.module.css";

/* ------------------------------------------------------------------ */
/* Content: which spices and pictures fill each section.               */
/* ------------------------------------------------------------------ */

const NEW_IN = ["w04", "m01", "m02", "w07"];
const NEW_IN_PACKS: Partial<Record<string, "jar" | "pouch" | "box">> = {
  w04: "jar",
  m01: "box",
  m02: "box",
  w07: "pouch",
};
const BESTSELLERS = ["c01", "m05", "w06", "m06"];
/** Everything not already featured above, for the "Discover" rail. */
const DISCOVER = SPICES.filter(spice => !NEW_IN.includes(spice.id) && !BESTSELLERS.includes(spice.id)).slice(0, 12);

/** The five flagship ranges from the catalogue, with Capsule front and centre. */
const FIVE_RANGES: {
  key: string;
  title: string;
  href: string;
  tag: string;
  img: string;
  art: string;
  backdrop: string;
  accent: string;
  glow: string;
  fullBleed?: boolean;
}[] = [
  {
    key: "capsule",
    title: "Capsule",
    href: "/shop?category=capsule",
    tag: "Travel favourite",
    img: "/spices/capsule/capsule-case-open.webp?v=4",
    art: "m05",
    backdrop: "#2d1406",
    accent: "#ff9a48",
    glow: "#632808",
  },
  {
    key: "regal-heritage",
    title: "Regal Heritage",
    href: "/shop?category=regal-heritage",
    tag: "Kitchen classic",
    img: spiceImg.box("m01", "1kg"),
    art: "m01",
    backdrop: "#5a2a06",
    accent: "#ffd23a",
    glow: "#8a4a00",
  },
  {
    key: "organic",
    title: "Organic",
    href: "/shop?category=organic",
    tag: "Naturally pure",
    img: spiceImg.jar("w04"),
    art: "m02",
    backdrop: "#1f3a1c",
    accent: "#98da72",
    glow: "#22561f",
  },
  {
    key: "blended",
    title: "Blended",
    href: "/shop?category=blends",
    tag: "Chef’s choice",
    img: spiceImg.jar("m05"),
    art: "m05",
    backdrop: "#9A4A30",
    accent: "#d98445",
    glow: "#46200d",
  },
  {
    key: "sprinkler",
    title: "Sprinkler",
    href: "/shop?category=sprinkler",
    tag: "Everyday staple",
    img: spiceImg.box("m02", "100g"),
    art: "m02",
    backdrop: "#3a0b08",
    accent: "#ff5233",
    glow: "#6a0a08",
  },
];

type Tile = { label: string; href: string; img: string; spice: string; art?: string; kind: "jar" | "pouch" | "box" };
const SHOP_TILES: Tile[] = [
  { label: "Ground spices", href: categoryHref("ground"), img: spiceImg.box("m01", "1kg"), spice: "m01", art: spiceImg.ingredient("m01", "right"), kind: "box" },
  { label: "Whole spices", href: categoryHref("whole"), img: spiceImg.jar("m06"), spice: "m06", art: spiceImg.ingredient("m06", "right"), kind: "jar" },
  { label: "Masala blends", href: categoryHref("blends"), img: spiceImg.jar("m05"), spice: "m05", art: spiceImg.ingredient("m05", "right"), kind: "jar" },
  { label: "Organic spices", href: categoryHref("organic"), img: spiceImg.jar("w04"), spice: "w04", art: spiceImg.ingredient("w06", "right"), kind: "jar" },
  { label: "Glass jars", href: "/shop", img: spiceImg.jar("w04"), spice: "w04", kind: "jar" },
  { label: "Refill pouches", href: "/shop", img: spiceImg.flatPouch("w07", "1kg"), spice: "w07", art: spiceImg.ingredient("m02", "right"), kind: "pouch" },
  { label: "Retail boxes", href: "/shop", img: spiceImg.boxShowcase("m02"), spice: "m02", kind: "box" },
  { label: "Chaat & tang", href: "/shop/chaat-masala", img: spiceImg.jar("m10"), spice: "m10", kind: "jar" },
  { label: "All spices", href: "/shop", img: spiceImg.jar("m03"), spice: "m03", kind: "jar" },
];

const FLAVOURS = [
  { label: "Golden & earthy", spice: "m01", art: spiceImg.ingredient("m01", "left") },
  { label: "Fiery red", spice: "m02", art: spiceImg.ingredient("m02", "left") },
  { label: "Warm masala", spice: "m05", art: spiceImg.ingredient("m05", "left") },
  { label: "Bold & peppery", spice: "m06", art: spiceImg.ingredient("m06", "left") },
  { label: "Sweet & floral", spice: "w06", art: spiceImg.ingredient("w06", "left") },
];

/** Product each voice is about. Ratings are sample values: match them to real reviews. */
const VOICE_META = [
  { spice: "m01", rating: 5 },
  { spice: "m09", rating: 5 },
  { spice: "m05", rating: 5 },
  { spice: "m02", rating: 5 },
  { spice: "w06", rating: 5 },
  { spice: "w01", rating: 5 },
];

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

const shortName = (spice: Spice) => spice.name.replace(/ – .*$/, "");
const tint = (spice: Spice | undefined) =>
  ({ "--tint": spice?.colors[0] ?? "#e3bd78", "--deep": spice?.colors[1] ?? "#B65A3C" }) as CSSProperties;
const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

/** Section heading in the site's own style (globals.css .section-title / .section-lead). */
function Heading({ id, children, lead }: { id: string; children: ReactNode; lead?: string }) {
  return (
    <header className={styles.head} data-reveal>
      <h2 id={id} className={`section-title ${styles.title}`}>{children}</h2>
      {lead && <p className={`section-lead ${styles.lead}`}>{lead}</p>}
    </header>
  );
}

function ViewAll({ href, children = "View all Spices" }: { href: string; children?: ReactNode }) {
  return (
    <div className={styles.more} data-reveal>
      <Link href={href} className={styles.viewAll}>
        {children}
      </Link>
    </div>
  );
}

/** Horizontal, snap-scrolling row with round arrow buttons on its edges. */
function Rail({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    const start = track.scrollLeft <= 4;
    const end = track.scrollLeft >= max - 4;
    setEdges(prev => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [measure]);

  const page = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    if (dir === -1 && track.scrollLeft <= 4) {
      track.scrollTo({ left: max, behavior: "smooth" });
      return;
    }
    if (dir === 1 && track.scrollLeft >= max - 4) {
      track.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    track.scrollBy({ left: dir * track.clientWidth * 0.9, behavior: "smooth" });
  };

  return (
    <div className={`${styles.rail} ${className ?? ""}`}>
      <button
        type="button"
        className={`${styles.railArrow} ${styles.railPrev}`}
        onClick={() => page(-1)}
        aria-label={`Scroll ${label} back`}
      >
        <ChevronLeft size={18} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <ul ref={trackRef} className={styles.railTrack} onScroll={measure} aria-label={label}>
        {children}
      </ul>
      <button
        type="button"
        className={`${styles.railArrow} ${styles.railNext}`}
        onClick={() => page(1)}
        aria-label={`Scroll ${label} forward`}
      >
        <ChevronRight size={18} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

function ProductGrid({
  id,
  title,
  ids,
  lead,
  packKinds,
}: {
  id: string;
  title: ReactNode;
  ids: string[];
  lead?: string;
  packKinds?: Partial<Record<string, "jar" | "pouch" | "box">>;
}) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <div className={styles.container}>
        <Heading id={id} lead={lead}>{title}</Heading>
        <div className={styles.grid4}>
          {ids.map((spiceId, index) => (
            <div key={spiceId} data-reveal style={stagger(index)}>
              <ProductCard spiceId={spiceId} packKind={packKinds?.[spiceId]} />
            </div>
          ))}
        </div>
        <ViewAll href="/shop" />
      </div>
    </section>
  );
}

/** Centre-focused category carousel: the middle card is large, its neighbours recede. */
function CategoryCarousel() {
  const count = FIVE_RANGES.length;
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const flowRef = useRef<HTMLDivElement>(null);
  const swipe = useRef({ x: 0, moved: false });

  /* Autoplay runs only while the carousel is on screen. */
  useEffect(() => {
    const flow = flowRef.current;
    if (!flow) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(flow);
    return () => observer.disconnect();
  }, []);

  const go = (dir: 1 | -1) => setActive(current => (current + dir + count) % count);
  // The active indicator fills like a timer; when it is full the carousel
  // advances (see onAnimationEnd below). Pausing the fill pauses autoplay.
  const paused = hovered || !inView;

  return (
    <section className={`${styles.section} ${styles.collectionsSection}`} aria-labelledby="ed-categories">
      <div className={styles.container}>
        <Heading id="ed-categories" lead="Five signature ranges for home and travel.">
          Explore The <em>Collections</em>
        </Heading>
      </div>
      <div
        ref={flowRef}
        className={styles.flow}
        data-reveal
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        onPointerDown={event => {
          swipe.current = { x: event.clientX, moved: false };
        }}
        onPointerUp={event => {
          const dx = event.clientX - swipe.current.x;
          if (Math.abs(dx) > 40) {
            swipe.current.moved = true;
            go(dx < 0 ? 1 : -1);
          }
        }}
        onClickCapture={event => {
          // A swipe should not also open the card it ended on.
          if (swipe.current.moved) {
            event.preventDefault();
            event.stopPropagation();
            swipe.current.moved = false;
          }
        }}
      >
        {FIVE_RANGES.map((range, index) => {
          let offset = index - active;
          if (offset > count / 2) offset -= count;
          if (offset < -count / 2) offset += count;
          const position = offset === 0 ? "center" : Math.abs(offset) === 1 ? "side" : "hidden";
          return (
            <Link
              key={range.key}
              href={range.href}
              className={styles.flowCard}
              data-pos={position}
              data-full={range.fullBleed ? "true" : undefined}
              tabIndex={position === "hidden" ? -1 : 0}
              aria-hidden={position === "hidden" ? true : undefined}
              draggable={false}
              style={{ "--offset": offset, "--backdrop": range.backdrop, "--accent": range.accent, "--glow": range.glow } as CSSProperties}
              onClick={event => {
                if (offset !== 0) {
                  event.preventDefault();
                  setActive(index);
                }
              }}
            >
              <span className={styles.flowGlow} aria-hidden="true" />
              <Image src={spiceImg.ingredient(range.art, "right")} alt="" width={560} height={560} className={styles.flowArtBack} draggable={false} />
              <Image src={range.img} alt={range.title} width={428} height={720} unoptimized className={styles.flowJar} draggable={false} />
              <Image src={spiceImg.ingredient(range.art, "left")} alt="" width={560} height={560} className={styles.flowArtFront} draggable={false} />
              <span className={styles.flowShade} aria-hidden="true" />
              <span className={styles.flowCopy}>
                <span className={styles.flowTitle}>{range.title}</span>
              </span>
            </Link>
          );
        })}
        <button type="button" className={`${styles.flowArrow} ${styles.flowPrev}`} onClick={() => go(-1)} aria-label="Previous category">
          <ChevronLeft size={22} strokeWidth={2} aria-hidden="true" />
        </button>
        <button type="button" className={`${styles.flowArrow} ${styles.flowNext}`} onClick={() => go(1)} aria-label="Next category">
          <ChevronRight size={22} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
      <div className={styles.dots} data-paused={paused ? "true" : undefined}>
        {FIVE_RANGES.map((range, index) => (
          <button
            key={range.key}
            type="button"
            className={styles.dot}
            aria-label={`Show ${range.title}`}
            aria-current={index === active ? "true" : undefined}
            onClick={() => setActive(index)}
            onAnimationEnd={() => {
              if (index === active) go(1);
            }}
          />
        ))}
      </div>
    </section>
  );
}

function DiscoverRail() {
  return (
    <section className={`${styles.section} ${styles.endPad}`} aria-labelledby="ed-discover">
      <div className={styles.container}>
        <Heading id="ed-discover">Discover Your <em>Flavour</em></Heading>
        <Rail label="spices" className={styles.discoverRail}>
          {DISCOVER.map((spice, index) => (
            <li key={spice.id} className={styles.railItem} data-reveal style={stagger(index % 4)}>
              <ProductCard spiceId={spice.id} />
            </li>
          ))}
        </Rail>
        <ViewAll href="/shop" />
      </div>
    </section>
  );
}

function ShopByCategory() {
  const count = SHOP_TILES.length;
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const flowRef = useRef<HTMLDivElement>(null);
  const swipe = useRef({ x: 0, moved: false });

  useEffect(() => {
    const flow = flowRef.current;
    if (!flow) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(flow);
    return () => observer.disconnect();
  }, []);

  const go = (dir: 1 | -1) => setActive(current => (current + dir + count) % count);
  const paused = hovered || !inView;

  return (
    <section className={`${styles.section} ${styles.tightTop} ${styles.endPad}`} aria-labelledby="ed-shop">
      <div className={styles.container}>
        <Heading id="ed-shop">Shop By <em>Category</em></Heading>
      </div>
      <div
        ref={flowRef}
        className={`${styles.flow} ${styles.flowPortrait}`}
        data-reveal
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        onPointerDown={event => {
          swipe.current = { x: event.clientX, moved: false };
        }}
        onPointerUp={event => {
          const dx = event.clientX - swipe.current.x;
          if (Math.abs(dx) > 40) {
            swipe.current.moved = true;
            go(dx < 0 ? 1 : -1);
          }
        }}
        onClickCapture={event => {
          if (swipe.current.moved) {
            event.preventDefault();
            event.stopPropagation();
            swipe.current.moved = false;
          }
        }}
      >
        {SHOP_TILES.map((tile, index) => {
          let offset = index - active;
          if (offset > count / 2) offset -= count;
          if (offset < -count / 2) offset += count;
          const position =
            offset === 0
              ? "center"
              : Math.abs(offset) === 1
                ? "side"
                : Math.abs(offset) === 2
                  ? "far"
                  : "hidden";
          const spice = SPICE_BY_ID[tile.spice];
          const backdrop = spice?.colors[1] ?? "#5c1b2f";
          const accent = spice?.colors[0] ?? "#e3bd78";

          return (
            <Link
              key={tile.label}
              href={tile.href}
              className={styles.flowCard}
              data-pos={position}
              tabIndex={position === "hidden" ? -1 : 0}
              aria-hidden={position === "hidden" ? true : undefined}
              draggable={false}
              style={{ "--offset": offset, "--backdrop": backdrop, "--accent": accent, "--glow": accent } as CSSProperties}
              onClick={event => {
                if (offset !== 0) {
                  event.preventDefault();
                  setActive(index);
                }
              }}
            >
              <span className={styles.flowGlow} aria-hidden="true" />
              {tile.art && (
                <Image src={tile.art} alt="" width={560} height={560} className={styles.flowArtBack} draggable={false} />
              )}
              <Image src={tile.img} alt={tile.label} width={428} height={720} unoptimized className={styles.flowJar} draggable={false} />
              <span className={styles.flowShade} aria-hidden="true" />
              <span className={styles.flowCopy}>
                <span className={styles.flowTitle}>{tile.label}</span>
              </span>
            </Link>
          );
        })}
        <button type="button" className={`${styles.flowArrow} ${styles.flowPrev}`} onClick={() => go(-1)} aria-label="Previous category">
          <ChevronLeft size={22} strokeWidth={2} aria-hidden="true" />
        </button>
        <button type="button" className={`${styles.flowArrow} ${styles.flowNext}`} onClick={() => go(1)} aria-label="Next category">
          <ChevronRight size={22} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
      <div className={styles.dots} data-paused={paused ? "true" : undefined}>
        {SHOP_TILES.map((tile, index) => (
          <button
            key={tile.label}
            type="button"
            className={styles.dot}
            aria-label={`Show ${tile.label}`}
            aria-current={index === active ? "true" : undefined}
            onClick={() => setActive(index)}
            onAnimationEnd={() => {
              if (index === active) go(1);
            }}
          />
        ))}
      </div>
    </section>
  );
}

function ShopByFlavour() {
  return (
    <section className={styles.section} aria-labelledby="ed-flavour">
      <div className={styles.container}>
        <Heading id="ed-flavour">Shop By <em>Flavour</em></Heading>
        <Rail label="flavours" className={styles.flavourRail}>
          {FLAVOURS.map((item, index) => {
            const spice = SPICE_BY_ID[item.spice];
            return (
              <li key={item.label} className={styles.railItem} data-reveal style={stagger(index % 3)}>
                <Link href={`/shop/${spice.slug}`} className={styles.flavour} style={tint(spice)}>
                  <span className={styles.flavourMedia}>
                    <Image src={item.art} alt="" width={560} height={560} className={styles.flavourArt} />
                  </span>
                  <span className={styles.flavourLabel}>{item.label}</span>
                  <span className={styles.flavourSub}>{shortName(spice)}</span>
                </Link>
              </li>
            );
          })}
        </Rail>
      </div>
    </section>
  );
}

function CookedAndLoved() {
  const trackRef = useRef<HTMLUListElement>(null);

  const slide = (dir: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>("li");
    const step = card ? card.offsetWidth + 20 : track.clientWidth * 0.8;
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (dir === 1 && track.scrollLeft >= maxScroll - 4) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else if (dir === -1 && track.scrollLeft <= 4) {
      track.scrollTo({ left: maxScroll, behavior: "smooth" });
    } else {
      track.scrollBy({ left: dir * step, behavior: "smooth" });
    }
  };

  return (
    <section className={`${styles.section} ${styles.loved}`} aria-labelledby="ed-loved">
      <div className={styles.container}>
        <div className={styles.lovedHeader}>
          <h2 id="ed-loved" className={styles.lovedHeading}>
            Trusted <em>Reviews</em>
          </h2>
          <p className={styles.lovedSub}>
            Chosen by home cooks, chefs and travellers everywhere.
          </p>
        </div>

        <div className={styles.lovedCarousel}>
          <button
            type="button"
            className={`${styles.lovedArrow} ${styles.lovedPrev}`}
            onClick={() => slide(-1)}
            aria-label="Previous reviews"
          >
            <ChevronLeft size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>

          <ul ref={trackRef} className={styles.lovedTrack} aria-label="Customer reviews">
            {TESTIMONIALS.map((voice, index) => {
              const meta = VOICE_META[index % VOICE_META.length];
              const spice = SPICE_BY_ID[meta.spice];
              return (
                <li key={`${voice.name}-${index}`} className={styles.lovedItem}>
                  <figure className={styles.review}>
                    <span className={styles.avatar}>
                      <Image
                        src={spiceImg.jar(spice.id)}
                        alt={shortName(spice)}
                        width={96}
                        height={140}
                        unoptimized
                        className={styles.avatarImg}
                      />
                    </span>
                    <figcaption className={styles.reviewWho}>
                      <span className={styles.reviewName}>{voice.name}</span>
                      <span className={styles.reviewFor}>for {shortName(spice)}</span>
                    </figcaption>
                    <span className={styles.stars} role="img" aria-label={`Rated ${meta.rating} out of 5`}>
                      {Array.from({ length: 5 }, (_, star) => (
                        <Star
                          key={star}
                          size={14}
                          strokeWidth={1.5}
                          fill={star < meta.rating ? "currentColor" : "none"}
                          aria-hidden="true"
                          data-on={star < meta.rating ? "true" : undefined}
                        />
                      ))}
                    </span>
                    <blockquote className={styles.reviewQuote}>
                      <p>&ldquo; {voice.quote} &rdquo;</p>
                    </blockquote>
                  </figure>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            className={`${styles.lovedArrow} ${styles.lovedNext}`}
            onClick={() => slide(1)}
            aria-label="Next reviews"
          >
            <ChevronRight size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

/**
 * The home page below the hero, laid out as an editorial storefront:
 * product grids, a category carousel and rails, broken up by the brand's
 * scroll-driven marquee, promise text and organic video reveals.
 */
export default function EditorialHome() {
  useReveal();
  return (
    <div className={styles.page}>
      <ProductGrid id="ed-new" title={<>New <em>Arrivals</em></>} ids={NEW_IN} packKinds={NEW_IN_PACKS} />
      {/* Slim marquee band below New Arrivals. */}
      <HeroMarquee />
      <CategoryCarousel />
      <ProductGrid id="ed-best" title={<>Our <em>Bestsellers</em></>} ids={BESTSELLERS} />
      {/* Video text animation: "ORGANIC" cut out over the film, zooming open. */}
      <FreshZoomReveal />
      {/* Scroll animation: two marquee bands that slide with the scroll. */}
      <ScrollMarquee />
      {/* Sideways scroll: the brand story glides right to left while pinned. */}
      <SpiceStory />
      {/* The spice atlas: turn the platter, see origin, taste profile and use. */}
      <SpiceAtlas />
      {/* Paragraph animation: the promise lights up word by word. */}
      <PromiseReveal />
      <ShopByCategory />
      <ShopByFlavour />
      <CookedAndLoved />
    </div>
  );
}
