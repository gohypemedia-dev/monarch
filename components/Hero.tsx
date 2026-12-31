"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { gsap } from "gsap";
import Image from "next/image";
import Link from "next/link";
import { loadHeroMotion, smoothScrollTo, whenIntroOpen, whenPageReady } from "./heroMotion";
import { BRAND, HERO_SPICES, SPICE_BY_ID, SPICE_CATEGORIES, categoryHref, spiceImg, type SpiceCategoryKey } from "@/data/spices";
import { fromPrice } from "@/data/shop";
import { useCart } from "./cart/CartProvider";
import { type BurstDriver } from "./hero/SpiceBurst";
import { blendHex, clamp01, easeInOutSine, easeOutCubic, heroSegment, smootherstep } from "./hero/timeline";
import FssaiMark from "./FssaiMark";
import styles from "./Hero.module.css";

interface HeroProps {
  onOpenVideoModal?: () => void;
  /** Kept for callers; the hero now links to product pages instead. */
  onOpenQuoteModal?: (productName?: string) => void;
  filterProduct?: SpiceCategoryKey;
}

// Headline and short index name per lead spice; any other spice falls back cleanly.
const HERO_COPY: Record<string, { title: [string, string]; short: string }> = {
  m01: { title: ["Golden by nature,", "regal by taste."], short: "Turmeric" },
  m02: { title: ["Bold in colour,", "bolder in flavour."], short: "Red chilli" },
  m05: { title: ["Warm spices,", "a royal finish."], short: "Garam masala" },
  w06: { title: ["Naturally grown,", "purely fragrant."], short: "Cardamom" },
  m06: { title: ["Whole spice,", "whole aroma."], short: "Black pepper" },
};

function heroScene(id: string) {
  const spice = SPICE_BY_ID[id];
  const copy = HERO_COPY[id] ?? { title: ["Pure and aromatic,", "naturally regal."] as [string, string], short: spice.name };
  const category = SPICE_CATEGORIES[spice.category];
  return {
    id,
    spice,
    name: spice.name,
    note: spice.note,
    organic: spice.line === "Organic",
    shopHref: `/shop/${spice.slug}`,
    categoryHref: categoryHref(spice.category),
    categoryName: category.navName,
    short: copy.short,
    title: copy.title,
    tint: spice.colors[0],
    deep: spice.colors[1],
    jar: spiceImg.jar(id),
    pouch: spiceImg.pouch(id, "200g"),
    whole: spiceImg.ingredient(id, "left"),
    pile: spiceImg.ingredient(id, "right"),
  };
}
type Scene = ReturnType<typeof heroScene>;

const PRODUCTS = HERO_SPICES.map(id => heroScene(id));
const LAST = PRODUCTS.length - 1;

/** Role-aware "from" price, as on product cards. */
function HeroPrice({ scene }: { scene: Scene }) {
  const { role, money } = useCart();
  const price = fromPrice(scene.spice, role);
  return (
    <p className={styles.price}>
      <span className={styles.priceLabel}>From</span>
      <strong>{money(price)}</strong>
    </p>
  );
}

export default function Hero({ filterProduct }: HeroProps) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const jarSlot = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const range = useRef<{ start: number; end: number } | null>(null);
  const driver = useRef<BurstDriver>({ value: 0, px: 0, py: 0 });
  // The WebGL cloud only runs alongside the scroll choreography.
  const [motion, setMotion] = useState(false);
  const [heroSrc, setHeroSrc] = useState<string | undefined>(undefined);

  const isSingleProduct = Boolean(filterProduct);

  // Pick a lightweight hardware-decoded stream for phones and 720p for desktop.
  useEffect(() => {
    if (isSingleProduct) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    setHeroSrc(isMobile ? "/masala2-mobile.mp4" : "/masala2.mp4");
  }, [isSingleProduct]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !heroSrc) return;
    v.muted = true;
    v.play().catch(() => { /* Autoplay blocked: poster stays visible. */ });
  }, [heroSrc]);
  const activeProducts = useMemo(() => filterProduct ? [heroScene(SPICE_CATEGORIES[filterProduct].heroSpice)] : PRODUCTS, [filterProduct]);
  const palettes = useMemo(() => activeProducts.map(p => [p.tint, p.deep] as [string, string]), [activeProducts]);

  // "Scroll" cue: shown at the top of the page, gone as soon as scrolling starts.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // Entrance after the intro: the jar rises into its light, the spice settles
  // at its base, then the headline lines slide up from a mask. Only inner
  // wrappers animate, so scroll and pointer transforms on parents are untouched.
  useLayoutEffect(() => {
    const host = stage.current;
    const scene = host?.querySelector<HTMLElement>("[data-scene]");
    if (!host || !scene || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const all = (selector: string, within: HTMLElement = scene) => Array.from(within.querySelectorAll<HTMLElement>(selector));
    let cancelled = false;
    const ctx = gsap.context(() => {
      const ease = "expo.out";
      const jar = gsap.timeline({ paused: true })
        .from(all(`.${styles.jarEntrance}`), { opacity: 0, y: 70, scale: 0.94, duration: 2.4, ease })
        .from(all(`.${styles.floor}`), { opacity: 0, scale: 0.8, duration: 2, ease }, 0.2);
      const scenery = gsap.timeline({ paused: true })
        .from(all(`.${styles.enter}`), { opacity: 0, y: 46, duration: 2, ease, stagger: 0.14 }, 0.1)
        .from(all("[data-line]"), { yPercent: 110, duration: 1.6, ease, stagger: 0.12 }, 0.3)
        .from(all("[data-fade]"), { opacity: 0, y: 16, duration: 1.4, ease, stagger: 0.1 }, 0.6);
      const chrome = all(`.${styles.index}, .${styles.scrollCue}`, host);
      if (chrome.length) scenery.from(chrome, { opacity: 0, duration: 1.4, ease: "sine.out" }, 1.2);

      // Never leave the scene hidden if a signal is missed.
      const safely = (gate: Promise<void>) => Promise.race([gate, new Promise<void>(resolve => setTimeout(resolve, 15000))]);
      const start = (timeline: gsap.core.Timeline) => {
        if (cancelled) return;
        // Reloaded part-way down the page: show the scene as it is.
        if (window.scrollY > window.innerHeight * 0.25) timeline.progress(1);
        else timeline.play();
      };
      safely(whenPageReady()).then(() => start(jar));
      safely(whenIntroOpen()).then(() => start(scenery));
    }, host);
    return () => { cancelled = true; ctx.revert(); };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    // Static, fully visible product scenes are the default for reduced motion,
    // JavaScript failure, and the server-rendered page.
    loadHeroMotion().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !root.current || !stage.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const section = root.current!;
        const viewport = stage.current!;
        const scenes = Array.from(viewport.querySelectorAll<HTMLElement>("[data-scene]"));
        const indexItems = Array.from(viewport.querySelectorAll<HTMLElement>("[data-index-item]"));
        const layers = scenes.map(scene => ({
          pack: scene.querySelector<HTMLElement>("[data-pack]")!,
          floor: scene.querySelector<HTMLElement>("[data-floor]")!,
          left: scene.querySelector<HTMLElement>("[data-pile='left']")!,
          right: scene.querySelector<HTMLElement>("[data-pile='right']")!,
          text: scene.querySelector<HTMLElement>("[data-hero-text]")!,
        }));
        section.dataset.enhanced = "true";
        setMotion(true);
        const state = { value: 0 };
        let activeIndex = -1;
        const setActive = (index: number) => {
          if (index === activeIndex) return;
          activeIndex = index;
          indexItems.forEach((item, i) => {
            if (i === index) item.setAttribute("aria-current", "true");
            else item.removeAttribute("aria-current");
          });
          scenes.forEach((scene, i) => {
            scene.inert = i !== index;
            scene.setAttribute("aria-hidden", String(i !== index));
          });
        };
        const hide = (l: (typeof layers)[number]) => {
          [l.pack, l.floor, l.left, l.right, l.text].forEach(el => { el.style.opacity = "0"; el.style.visibility = "hidden"; });
        };
        const show = (el: HTMLElement, opacity: number, transform: string) => {
          el.style.visibility = opacity > 0.001 ? "visible" : "hidden";
          el.style.opacity = opacity.toFixed(3);
          el.style.transform = transform;
        };
        const paint = () => {
          const v = state.value;
          driver.current.value = v;
          const vh = viewport.clientHeight;
          if (isSingleProduct) {
            // One spice: the jar turns slowly away and the spice separates as the page moves on.
            const l = layers[0];
            const k = smootherstep(v);
            l.pack.style.transform = `translate3d(0, ${(-k * vh * .04).toFixed(1)}px, 0) scale(${(1 - k * .06).toFixed(3)})`;
            l.left.style.transform = `translate3d(${(-k * 60).toFixed(1)}px, ${(-k * vh * .1).toFixed(1)}px, 0)`;
            l.right.style.transform = `translate3d(${(k * 40).toFixed(1)}px, ${(-k * vh * .2).toFixed(1)}px, 0)`;
            return;
          }
          const { from, to, t } = heroSegment(v, LAST);
          const toneT = smootherstep((t - .25) / .5);
          viewport.style.setProperty("--tint", blendHex(PRODUCTS[from].tint, PRODUCTS[to].tint, toneT));
          viewport.style.setProperty("--deep", blendHex(PRODUCTS[from].deep, PRODUCTS[to].deep, toneT));
          viewport.style.setProperty("--hero-progress", (v / LAST).toFixed(4));
          setActive(t < .5 ? from : to);
          layers.forEach((l, i) => {
            if (i === from) {
              // Leaving: the jar turns away and recedes into the burst.
              const k = easeInOutSine(t / .55);
              // The jar stays solid (a half-transparent jar on a dark ground looks muddy):
              // it sinks out of frame while the powder bursts behind it.
              const sink = easeInOutSine(t / .5);
              show(l.pack, 1 - smootherstep((t - .42) / .08), `translate3d(0, ${(sink * vh * .78).toFixed(1)}px, 0) scale(${(1 - sink * .06).toFixed(3)})`);
              show(l.floor, 1 - smootherstep(t / .45), `scale(${(1 - k * .25).toFixed(3)})`);
              show(l.left, 1 - smootherstep((t - .02) / .34), `translate3d(${(-k * 220).toFixed(1)}px, ${(k * 70).toFixed(1)}px, 0) rotate(${(-k * 10).toFixed(2)}deg) scale(${(1 + k * .08).toFixed(3)})`);
              show(l.right, 1 - smootherstep((t - .02) / .34), `translate3d(${(k * 260).toFixed(1)}px, ${(k * 90).toFixed(1)}px, 0) rotate(${(k * 8).toFixed(2)}deg) scale(${(1 + k * .1).toFixed(3)})`);
              show(l.text, 1 - smootherstep(t / .3), `translate3d(0, ${(-k * 28).toFixed(1)}px, 0)`);
            } else if (i === to) {
              // Arriving: the next jar emerges from the settling cloud.
              const k = 1 - easeOutCubic((t - .3) / .7);
              // The next jar rises, solid, out of the settling cloud.
              const rise = 1 - easeOutCubic((t - .5) / .5);
              show(l.pack, smootherstep((t - .5) / .06), `translate3d(0, ${(rise * vh * .78).toFixed(1)}px, 0) scale(${(1 - rise * .06).toFixed(3)})`);
              show(l.floor, smootherstep((t - .5) / .35), `scale(${(1 - k * .25).toFixed(3)})`);
              const pk = 1 - easeOutCubic((t - .5) / .5);
              show(l.left, smootherstep((t - .55) / .3), `translate3d(${(-pk * 180).toFixed(1)}px, ${(pk * 80).toFixed(1)}px, 0) rotate(${(-pk * 8).toFixed(2)}deg)`);
              show(l.right, smootherstep((t - .58) / .3), `translate3d(${(pk * 200).toFixed(1)}px, ${(pk * 100).toFixed(1)}px, 0) rotate(${(pk * 8).toFixed(2)}deg)`);
              show(l.text, smootherstep((t - .66) / .3), `translate3d(0, ${(clamp01(1 - (t - .66) / .34) * 28).toFixed(1)}px, 0)`);
            } else hide(l);
          });
        };
        paint();
        const tween = gsap.to(state, {
          value: isSingleProduct ? 1 : LAST,
          ease: "none",
          onUpdate: paint,
          scrollTrigger: {
            trigger: section,
            pin: isSingleProduct ? false : viewport,
            start: "top top",
            end: () => isSingleProduct ? "bottom top" : `+=${viewport.clientHeight * 3.6}`,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        range.current = tween.scrollTrigger ?? null;

        // Pointer depth: the jar turns a few degrees, the spice and the cloud follow.
        const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
        let px = 0, py = 0, tx = 0, ty = 0, frame = 0;
        const tick = () => {
          px += (tx - px) * .07;
          py += (ty - py) * .07;
          viewport.style.setProperty("--px", px.toFixed(4));
          viewport.style.setProperty("--py", py.toFixed(4));
          driver.current.px = px;
          driver.current.py = py;
          frame = Math.abs(tx - px) + Math.abs(ty - py) > .001 ? requestAnimationFrame(tick) : 0;
        };
        const pointer = (event: PointerEvent) => {
          if (event.pointerType !== "mouse" || !fine.matches) return;
          const bounds = viewport.getBoundingClientRect();
          tx = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - .5) * 2));
          ty = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - .5) * 2));
          if (!frame) frame = requestAnimationFrame(tick);
        };
        const resetPointer = () => { tx = 0; ty = 0; if (!frame) frame = requestAnimationFrame(tick); };
        viewport.addEventListener("pointermove", pointer);
        viewport.addEventListener("pointerleave", resetPointer);
        ScrollTrigger.refresh();
        return () => {
          viewport.removeEventListener("pointermove", pointer);
          viewport.removeEventListener("pointerleave", resetPointer);
          cancelAnimationFrame(frame);
          tween.kill();
          range.current = null;
          setMotion(false);
          driver.current = { value: 0, px: 0, py: 0 };
          delete section.dataset.enhanced;
          viewport.removeAttribute("style");
          indexItems.forEach((item, i) => { if (i === 0) item.setAttribute("aria-current", "true"); else item.removeAttribute("aria-current"); });
          scenes.forEach(scene => {
            scene.removeAttribute("aria-hidden");
            scene.inert = false;
            scene.querySelectorAll<HTMLElement>("[data-pack], [data-floor], [data-pile], [data-hero-text]").forEach(el => el.removeAttribute("style"));
          });
        };
      });
      dispose = () => media.revert();
    }).catch(() => { /* The fully visible static scenes are the fallback. */ });
    return () => { cancelled = true; dispose?.(); };
  }, [activeProducts, isSingleProduct]);

  // Spice index: jump to a spice's resting point inside the pinned scroll range,
  // or to its stacked scene when the scroll choreography is off.
  const jumpTo = (index: number) => {
    const span = range.current;
    if (span) smoothScrollTo(span.start + (span.end - span.start) * (index / LAST));
    else {
      const target = document.getElementById(`hero-product-${index}`);
      if (target) smoothScrollTo(target);
    }
  };

  // Home hero: cinematic film banner with bold headline running up behind the header.
  if (!isSingleProduct) {
    return (
      <section
        id="home"
        className={`${styles.hero} ${styles.videoHero}`}
        aria-label={`${BRAND.name}: ${BRAND.tagline}`}
      >
        <video
          ref={videoRef}
          className={styles.video}
          src={heroSrc}
          poster="/spices/hero-poster.webp"
          preload="auto"
          autoPlay
          muted
          loop
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden="true"
          tabIndex={-1}
        />
        <span className={styles.videoShade} aria-hidden="true" />
        <h1 className="sr-only">
          {BRAND.name} — Rooted in heritage, Defined by Excellence.
        </h1>
      </section>
    );
  }

  const first = activeProducts[0];
  return (
    <section
      id="home"
      ref={root}
      className={styles.hero}
      data-single={isSingleProduct || undefined}
      style={{ "--tint": first.tint, "--deep": first.deep } as CSSProperties}
      aria-label="Discover Monarch Flavor spices"
    >
      <div ref={stage} className={styles.stage}>
        <h1 className="sr-only">{filterProduct ? `${BRAND.name} ${SPICE_CATEGORIES[filterProduct].navName}` : `${BRAND.name}: ${BRAND.tagline}`}</h1>
        {/* The jar's box, untransformed: the spice cloud centres on it. */}
        <div ref={jarSlot} className={styles.jarSlot} aria-hidden="true" />

        {activeProducts.map((product, index) => (
          <article
            id={`hero-product-${index}`}
            key={product.id}
            data-scene
            className={styles.scene}
            style={{ "--scene-tint": product.tint, "--scene-deep": product.deep } as CSSProperties}
            aria-label={product.name}
          >

            {/* A pool of light on a dark polished floor. */}
            <div data-floor className={styles.floor} aria-hidden="true" />

            {/* Whole spice behind the jar, powder in front of it. */}
            <div data-pile="left" className={`${styles.pile} ${styles.pileLeft}`} aria-hidden="true">
              <div className={styles.enter}><Image src={product.whole} alt="" fill sizes="(max-width: 767px) 34vw, 240px" className={styles.packImage} /></div>
            </div>

            <div className={styles.productStage}>
              <div className={styles.tilt}>
                <div data-pack className={styles.pack}>
                  <div className={styles.jarEntrance}>
                    <div className={styles.jar}>
                      <Image src={product.jar} alt={`${BRAND.name} ${product.name} in a 200 g glass jar`} fill sizes="(max-width: 767px) 60vw, 380px" priority={index === 0} unoptimized className={styles.packImage} />
                      <span className={styles.specular} style={{ "--jar": `url(${product.jar})` } as CSSProperties} aria-hidden="true" />
                    </div>
                    <div className={styles.reflection} aria-hidden="true">
                      <Image src={product.jar} alt="" fill sizes="(max-width: 767px) 60vw, 380px" unoptimized className={styles.packImage} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {isSingleProduct && (
              <Link
                href={product.shopHref}
                id={`${filterProduct}-hero-pack`}
                className={styles.sidePack}
                aria-label={`Shop ${BRAND.name} ${product.name}, 200 g refill pouch`}
                tabIndex={-1}
              >
                <span className={`${styles.enter} ${styles.packFill}`}><Image src={product.pouch} alt="" fill sizes="(max-width: 767px) 26vw, 200px" priority className={styles.packImage} /></span>
              </Link>
            )}

            <div data-pile="right" className={`${styles.pile} ${styles.pileRight}`} aria-hidden="true">
              <div className={styles.enter}><Image src={product.pile} alt="" fill sizes="(max-width: 767px) 40vw, 280px" className={styles.packImage} /></div>
            </div>

            <div data-hero-text className={styles.copy}>
              <h2 className={styles.headline}>
                <span className={styles.line}><span data-line className={styles.lineInner}>{product.title[0]}</span></span>
                <span className={styles.line}><em data-line className={styles.lineInner}>{product.title[1]}</em></span>
              </h2>
              <p className={styles.note} data-fade>{product.note}</p>
              <div className={styles.buy} data-fade>
                <div className={styles.buyName}>
                  <h3>
                    {product.name}
                    {product.organic && <span className={styles.badge}>Organic</span>}
                  </h3>
                  <span>200 g glass jar, refill pouch or box</span>
                </div>
                <HeroPrice scene={product} />
              </div>
              <div className={styles.actions} data-fade>
                <Link href={product.shopHref} className={styles.primary}>
                  Shop now
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </Link>
                {isSingleProduct ? (
                  <button
                    type="button"
                    className={styles.secondary}
                    onClick={() => {
                      const target = document.getElementById("category-collection");
                      if (target) smoothScrollTo(target);
                    }}
                  >
                    See all {product.categoryName.toLowerCase()}
                  </button>
                ) : (
                  <Link href={product.categoryHref} className={styles.secondary}>Explore {product.categoryName.toLowerCase()}</Link>
                )}
              </div>
            </div>
          </article>
        ))}

        {!isSingleProduct && (
          <nav className={styles.index} aria-label="Featured spices">
            <ol>
              {PRODUCTS.map((product, i) => (
                <li key={product.id}>
                  <button
                    type="button"
                    data-index-item
                    aria-current={i === 0 ? "true" : undefined}
                    onClick={() => jumpTo(i)}
                    style={{ "--item-tint": product.tint } as CSSProperties}
                  >
                    <span className={styles.indexNum}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={styles.indexName}>{product.short}</span>
                  </button>
                </li>
              ))}
            </ol>
            <span className={styles.indexTrack} aria-hidden="true"><span className={styles.indexFill} /></span>
          </nav>
        )}
        {!isSingleProduct && (
          <div className={styles.scrollCue} data-hidden={scrolled || undefined} aria-hidden="true">
            <span className={styles.scrollLine} />
            <span>Scroll to explore</span>
          </div>
        )}
      </div>
    </section>
  );
}
