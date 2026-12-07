"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { gsap } from "gsap";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { loadHeroMotion, smoothScrollTo, whenIntroOpen, whenPageReady } from "./heroMotion";
import { BRAND, HERO_SPICES, SPICE_BY_ID, SPICE_CATEGORIES, categoryHref, spiceImg, type SpiceCategoryKey } from "@/data/spices";
import { getProductById } from "@/data/commodityData";
import SplitReveal from "./motion/SplitReveal";
import styles from "./Hero.module.css";

interface HeroProps {
  onOpenVideoModal?: () => void;
  /** Kept for callers; the hero now links to product pages instead. */
  onOpenQuoteModal?: (productName?: string) => void;
  filterProduct?: SpiceCategoryKey;
}

type ParticleKind = "dust" | "chilli" | "star" | "pod" | "pepper" | "seed";

// Headline copy and background wordmark per lead spice; any other spice falls back cleanly.
const HERO_COPY: Record<
  string,
  {
    title: [string, string];
    wordmark: string;
    wordmarkColor: string;
    inkAccent: string;
    particle: ParticleKind;
    glow: string;
  }
> = {
  m01: {
    title: ["Golden by nature.", "Regal by taste."],
    wordmark: "Turmeric",
    wordmarkColor: "#f7e2b2",
    inkAccent: "#b45309",
    particle: "dust",
    glow: "#fff8eb",
  },
  m02: {
    title: ["Bold red.", "Bolder flavour."],
    wordmark: "Chilli",
    wordmarkColor: "#f8cec5",
    inkAccent: "#b91c1c",
    particle: "chilli",
    glow: "#fff6f4",
  },
  m05: {
    title: ["Warm spices.", "Royal finish."],
    wordmark: "Masala",
    wordmarkColor: "#f3d6c2",
    inkAccent: "#9a3412",
    particle: "star",
    glow: "#fff8f3",
  },
  w06: {
    title: ["Naturally grown.", "Purely fragrant."],
    wordmark: "Cardamom",
    wordmarkColor: "#d7ebd0",
    inkAccent: "#166534",
    particle: "pod",
    glow: "#f5fbf3",
  },
  m06: {
    title: ["Whole spice.", "Whole aroma."],
    wordmark: "Pepper",
    wordmarkColor: "#e4ded5",
    inkAccent: "#44403c",
    particle: "pepper",
    glow: "#faf8f5",
  },
};

function heroScene(id: string, category?: SpiceCategoryKey) {
  const spice = SPICE_BY_ID[id];
  const product = getProductById(id);
  const copy = HERO_COPY[id] ?? {
    title: ["Pure. Aromatic.", "Naturally regal."] as [string, string],
    wordmark: spice.name.split(" ")[0],
    wordmarkColor: "#f0e2d2",
    inkAccent: "#2b0711",
    particle: (spice.type === "Powder" ? "dust" : "seed") as ParticleKind,
    glow: "#fffaf5",
  };
  const cat = category ? SPICE_CATEGORIES[category] : undefined;
  return {
    id,
    name: spice.name,
    shopHref: `/shop/${spice.slug}`,
    wordmark: copy.wordmark,
    wordmarkColor: copy.wordmarkColor,
    inkAccent: copy.inkAccent,
    title: copy.title,
    particle: copy.particle,
    jar: spiceImg.jar(id),
    pouch: spiceImg.pouch(id, "200g"),
    box: spiceImg.box(id, "100g"),
    flatPouch: spiceImg.flatPouch(id, "1kg"),
    leftIngredient: spiceImg.ingredient(id, "left"),
    rightIngredient: spiceImg.ingredient(id, "right"),
    colour: copy.inkAccent,
    glow: copy.glow,
    backdrop: "#ffffff",
    speck: spice.colors[0],
    speckDeep: spice.colors[1],
    detail: `${spice.line === "Organic" ? "Organic" : "Regal Heritage"} · ${spice.type}`,
    size: "200 g",
    quoteName: product?.quoteName ?? `${BRAND.name} ${spice.name}`,
    href: categoryHref(spice.category),
  };
}

const PRODUCTS = HERO_SPICES.map(id => heroScene(id));
const LAST = PRODUCTS.length - 1;

const PARTICLES = Array.from({ length: 40 }, (_, i) => ({
  x: ((i * 137.508) % 100), y: 14 + ((i * 31.71) % 73),
  rotation: (i * 67) % 360, size: i % 9 === 0 ? 74 : 12 + (i % 5) * 7,
  depth: i % 3,
}));
function blendColour(from: string, to: string, progress: number) {
  const channels = [1, 3, 5].map(offset => {
    const start = parseInt(from.slice(offset, offset + 2), 16);
    return Math.round(start + (parseInt(to.slice(offset, offset + 2), 16) - start) * progress);
  });
  return `rgb(${channels.join(",")})`;
}

export default function Hero({ filterProduct }: HeroProps) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const isSingleProduct = Boolean(filterProduct);
  // "Scroll" cue: shown at the top of the page, gone as soon as scrolling starts.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // Desktop "Scroll" cursor: a shiny badge that trails the mouse across the hero.
  const cursorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = stage.current;
    const badge = cursorRef.current;
    if (!host || !badge) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0, inside = false;
    const tick = () => {
      const ease = reduce.matches ? 1 : 0.2;
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      badge.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !fine.matches) return;
      const bounds = host.getBoundingClientRect();
      tx = event.clientX - bounds.left;
      ty = event.clientY - bounds.top;
      if (!inside) { x = tx; y = ty; inside = true; host.dataset.cursor = "on"; }
      // Over links and buttons the badge steps aside for the normal pointer.
      if ((event.target as Element).closest("a, button")) badge.dataset.over = "";
      else delete badge.dataset.over;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const leave = () => { inside = false; delete host.dataset.cursor; };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
      delete host.dataset.cursor;
    };
  }, []);
  const activeProducts = useMemo(() => filterProduct ? [heroScene(SPICE_CATEGORIES[filterProduct].heroSpice, filterProduct)] : PRODUCTS, [filterProduct]);

  // Entrance after the intro. The jar rises inside the arch while it lifts;
  // as the arch opens to full screen, the rest of the first scene follows:
  // wordmark, ingredients, pouch, spice particles, ring, button and details
  // (the headline has its own letter reveal). Only inner wrappers and
  // opacity are animated, so the scroll-driven transforms are untouched.
  useLayoutEffect(() => {
    const scene = stage.current?.querySelector<HTMLElement>("[data-scene]");
    if (!scene || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const all = (selector: string) => Array.from(scene.querySelectorAll<HTMLElement>(selector));
    let cancelled = false;
    const ctx = gsap.context(() => {
      const ease = "expo.out";
      const jar = gsap.timeline({ paused: true })
        .from(all(`.${styles.ingredientEntrance}`), { opacity: 0, y: 80, scale: 0.84, rotation: -6, duration: 2, ease })
        .from(all(`.${styles.productShadow}`), { opacity: 0, duration: 1.6, ease: "sine.out" }, 0.3);
      const scenery = gsap.timeline({ paused: true })
        .from(all("[data-wm-char]"), { opacity: 0, yPercent: 55, filter: "blur(18px)", duration: 2, ease, stagger: { each: 0.08, from: "center" } }, 0)
        .from(all(`.${styles.halo}`), { opacity: 0, scale: 0.6, duration: 2, ease }, 0.1)
        .from(all("[data-orbit]"), { opacity: 0, duration: 2.2, ease: "sine.out" }, 0.3)
        .from(all(`.${styles.ingredientCluster}`), { opacity: 0, clipPath: "circle(0% at 50% 50%)", duration: 1.8, ease: "power3.inOut" }, 0.25)
        .from(all(`.${styles.packEntrance}`), { opacity: 0, y: 90, scale: 0.86, duration: 1.9, ease }, 0.4)
        .from(all("[data-particle]"), { opacity: 0, duration: 1.6, ease: "sine.out", stagger: { amount: 1.4, from: "random" } }, 0.2)
        .from(all(`.${styles.quote}`), { opacity: 0, filter: "blur(8px)", duration: 1.4, ease: "sine.out" }, 1.1)
        .from(all(`.${styles.productInfo} > *`), { opacity: 0, y: 24, duration: 1.5, ease, stagger: 0.12 }, 0.8);
      if (stage.current) scenery.from(stage.current.querySelectorAll(`.${styles.scrollCue} > *`), { opacity: 0, duration: 1.2, ease: "sine.out", stagger: 0.15 }, 1.4);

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
    }, scene);
    return () => { cancelled = true; ctx.revert(); };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    // Static product scenes are the default for reduced motion,
    // JavaScript/CDN failure, and the server-rendered page.
    loadHeroMotion().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !root.current || !stage.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const section = root.current!;
        const viewport = stage.current!;
        const scenes = Array.from(viewport.querySelectorAll<HTMLElement>("[data-scene]"));
        const layers = scenes.map(scene => ({
          pack: scene.querySelector<HTMLElement>("[data-pack]")!,
          orbit: scene.querySelector<HTMLElement>("[data-orbit]")!,
          wordmark: scene.querySelector<HTMLElement>("[data-wordmark]")!,
          particles: Array.from(scene.querySelectorAll<HTMLElement | SVGElement>("[data-particle]")),
          sides: Array.from(scene.querySelectorAll<HTMLElement>("[data-side]")),
          text: Array.from(scene.querySelectorAll<HTMLElement>("[data-hero-text]")),
        }));
        section.dataset.enhanced = "true";
        const driver = { value: 0 };
        const paint = () => {
          if (isSingleProduct) {
            viewport.style.setProperty("--glow", activeProducts[0].glow);
            viewport.style.setProperty("--backdrop", "#ffffff");
            viewport.style.setProperty("--accent", activeProducts[0].colour);
            scenes[0].style.opacity = "1";
            scenes[0].style.visibility = "visible";
            scenes[0].inert = false;
            scenes[0].removeAttribute("aria-hidden");
            const p = driver.value;
            // A small jar flourish leads the pouch's journey into the details.
            const bowlProgress = Math.min(1, p / .22);
            const bowlEase = bowlProgress * bowlProgress * (3 - 2 * bowlProgress);
            layers[0].pack.style.transform = `rotate(${-bowlEase * 22}deg) scale(${1 + bowlEase * .08})`;
            layers[0].orbit.style.transform = `rotate(${p * 180}deg)`;
            if (layers[0].wordmark) {
              layers[0].wordmark.style.transform = `translate3d(calc(-50% + ${-p * 8}vw), -52%, 0)`;
            }
            layers[0].particles.forEach((particle, j) => {
              const part = PARTICLES[j];
              particle.style.transform = `translate3d(0, ${-p * (60 + part.depth * 80)}px, 0) rotate(${part.rotation + p * 60}deg)`;
            });
            return;
          }
          const index = Math.min(LAST, Math.round(driver.value));
          const from = Math.max(0, Math.min(LAST, Math.floor(driver.value)));
          const to = Math.min(LAST, from + 1);
          const blend = Math.max(0, Math.min(1, driver.value - from));
          viewport.style.setProperty("--glow", blendColour(PRODUCTS[from].glow, PRODUCTS[to].glow, blend));
          viewport.style.setProperty("--backdrop", "#ffffff");
          viewport.style.setProperty("--accent", blendColour(PRODUCTS[from].colour, PRODUCTS[to].colour, blend));
          scenes.forEach((scene, i) => {
            const distance = i - driver.value;
            const amount = Math.min(1, Math.abs(distance));
            scene.style.opacity = String(1 - amount * amount * (3 - 2 * amount));
            scene.style.visibility = amount < 1 ? "visible" : "hidden";
            scene.inert = i !== index;
            scene.setAttribute("aria-hidden", String(i !== index));
            if (amount >= 1) return;
            // Headline copy hands over cleanly: the outgoing text is gone before
            // the incoming text appears, so two headlines never overlap.
            const textFade = Math.max(0, 1 - amount * 2.2);
            layers[i].text.forEach(text => {
              text.style.opacity = textFade.toFixed(3);
              text.style.transform = `translate3d(0, ${(distance * 28).toFixed(2)}px, 0)`;
            });
            layers[i].pack.style.transform = `rotate(${-distance * 135}deg) scale(${1 - amount * .12})`;
            layers[i].orbit.style.transform = `rotate(${driver.value * 240}deg)`;
            if (layers[i].wordmark) {
              layers[i].wordmark.style.transform = `translate3d(calc(-50% + ${distance * 14}vw), -52%, 0)`;
            }
            layers[i].sides.forEach(side => {
              // Arc through the resting position: enter from the lower right,
              // then curve back toward the upper right without spinning.
              const arcX = distance * distance * viewport.clientWidth * .18;
              const arcY = distance * viewport.clientHeight * .65;
              side.style.transform = `translate(${arcX}px, ${arcY}px) rotate(12deg)`;
            });
            layers[i].particles.forEach((particle, j) => {
              const p = PARTICLES[j];
              particle.style.transform = `translate3d(${(p.x - 50) * amount * 10}px,${-amount * (100 + p.depth * 150)}px,0) rotate(${p.rotation + distance * 150}deg)`;
            });
          });
        };
        paint();
        const tween = gsap.to(driver, {
          value: isSingleProduct ? 1 : LAST,
          ease: "none",
          onUpdate: paint,
          scrollTrigger: {
            trigger: section,
            pin: isSingleProduct ? false : viewport,
            // Full-height hero: pin at the very top; the sticky bar sits over it.
            start: "top top",
            end: () => isSingleProduct ? "bottom top" : `+=${viewport.clientHeight * 3.3}`,
            scrub: .5,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        const pointer = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          viewport.style.setProperty("--mouse-x", `${(event.clientX / window.innerWidth - .5) * 22}px`);
          viewport.style.setProperty("--mouse-y", `${(event.clientY / window.innerHeight - .5) * 18}px`);
        };
        const resetPointer = () => { viewport.style.setProperty("--mouse-x", "0px"); viewport.style.setProperty("--mouse-y", "0px"); };
        viewport.addEventListener("pointermove", pointer);
        viewport.addEventListener("pointerleave", resetPointer);
        ScrollTrigger.refresh();
        return () => {
          viewport.removeEventListener("pointermove", pointer);
          viewport.removeEventListener("pointerleave", resetPointer);
          tween.kill();
          delete section.dataset.enhanced;
          viewport.removeAttribute("style");
          scenes.forEach(scene => {
            scene.style.removeProperty("opacity"); scene.style.removeProperty("visibility");
            scene.removeAttribute("aria-hidden"); scene.inert = false;
            scene.querySelectorAll<HTMLElement>("[data-pack], [data-orbit], [data-side], [data-wordmark], [data-hero-text]").forEach(el => el.removeAttribute("style"));
            scene.querySelectorAll<HTMLElement | SVGElement>("[data-particle]").forEach((el, j) => { el.style.transform = `rotate(${PARTICLES[j].rotation}deg)`; });
          });
        };
      });
      dispose = () => media.revert();
    }).catch(() => { /* The fully visible static scenes are the fallback. */ });
    return () => { cancelled = true; dispose?.(); };
  }, [activeProducts, isSingleProduct]);

  return (
    <section id="home" ref={root} className={styles.hero} style={{ "--glow": activeProducts[0].glow, "--backdrop": "#ffffff", "--accent": activeProducts[0].colour, background: "#ffffff" } as CSSProperties} aria-label="Discover Monarch Flavor spices">
      <svg className={styles.definitions} aria-hidden="true"><defs>
        <radialGradient id="mf-sheen" cx="32%" cy="28%"><stop stopColor="#fff" stopOpacity=".55" /><stop offset=".55" stopColor="#fff" stopOpacity="0" /></radialGradient>
        {/* Spice particles: powder specks, chilli, star anise, cardamom pod, peppercorn, seed. Coloured via currentColor. */}
        <symbol id="mf-dust" viewBox="0 0 60 60"><circle cx="30" cy="30" r="13" fill="currentColor" opacity=".9" /><circle cx="14" cy="20" r="6" fill="currentColor" opacity=".7" /><circle cx="46" cy="40" r="7" fill="currentColor" opacity=".75" /><circle cx="42" cy="14" r="3.5" fill="currentColor" opacity=".6" /><circle cx="16" cy="45" r="4" fill="currentColor" opacity=".6" /><circle cx="30" cy="30" r="13" fill="url(#mf-sheen)" /></symbol>
        <symbol id="mf-chilli" viewBox="0 0 60 60"><path d="M10 44C18 50 38 46 50 22c2-4 1-9-3-9-3 0-4 3-6 7C34 33 22 39 12 38c-4 0-5 4-2 6z" fill="currentColor" /><path d="M47 13c1-5 4-7 8-8" stroke="#3f6b22" strokeWidth="3.5" fill="none" strokeLinecap="round" /><path d="M16 41c10 0 20-6 27-19" stroke="#fff" strokeOpacity=".35" strokeWidth="2" fill="none" strokeLinecap="round" /></symbol>
        <symbol id="mf-star" viewBox="0 0 60 60"><g fill="currentColor">{Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx="30" cy="15" rx="5.5" ry="13" transform={`rotate(${i * 45} 30 30)`} />)}</g><circle cx="30" cy="30" r="6" fill="#2a1206" />{Array.from({ length: 8 }, (_, i) => <circle key={i} cx="30" cy="12" r="2.2" fill="#f1c27d" transform={`rotate(${i * 45} 30 30)`} />)}</symbol>
        <symbol id="mf-pod" viewBox="0 0 60 60"><ellipse cx="30" cy="30" rx="12" ry="24" fill="currentColor" transform="rotate(28 30 30)" /><path d="M42 9C30 22 30 38 18 51" stroke="#000" strokeOpacity=".22" strokeWidth="2" fill="none" /><ellipse cx="30" cy="30" rx="12" ry="24" fill="url(#mf-sheen)" transform="rotate(28 30 30)" /></symbol>
        <symbol id="mf-pepper" viewBox="0 0 60 60"><circle cx="30" cy="30" r="22" fill="currentColor" /><path d="M14 24c6 4 10 2 14 6s10 6 18 2M18 40c5-3 10 1 16-2" stroke="#000" strokeOpacity=".35" strokeWidth="2.5" fill="none" /><circle cx="30" cy="30" r="22" fill="url(#mf-sheen)" /></symbol>
        <symbol id="mf-seed" viewBox="0 0 60 60"><ellipse cx="30" cy="30" rx="9" ry="24" fill="currentColor" transform="rotate(25 30 30)" /><path d="M39 8L21 51" stroke="#000" strokeOpacity=".25" strokeWidth="1.6" /><ellipse cx="30" cy="30" rx="9" ry="24" fill="url(#mf-sheen)" transform="rotate(25 30 30)" /></symbol>
      </defs></svg>
      <div ref={stage} className={styles.stage}>
        <div className={styles.grain} aria-hidden="true" />
        <h1 className="sr-only">{filterProduct ? `${BRAND.name} ${SPICE_CATEGORIES[filterProduct].navName}` : `${BRAND.name} — ${BRAND.tagline}`}</h1>
        {activeProducts.map((product, index) => (
          <article
            id={`hero-product-${index}`}
            key={product.id}
            data-scene
            className={styles.scene}
            style={{
              "--scene-accent": product.inkAccent,
              "--scene-glow": product.glow,
              "--scene-backdrop": "#ffffff",
              "--wordmark-color": product.wordmarkColor,
            } as CSSProperties}
            aria-label={product.name}
          >
            <div className={styles.atmosphere} aria-hidden="true" />
            <div data-wordmark className={styles.wordmark} aria-hidden="true" style={{ "--name-size": `${Math.min(22, 165 / product.wordmark.length)}vw` } as CSSProperties}>{Array.from(product.wordmark).map((char, i) => <span key={i} data-wm-char className={styles.wordmarkChar}>{char}</span>)}</div>
            <div className={styles.particles} aria-hidden="true">
              {PARTICLES.map((particle, i) => (
                <svg
                  key={i}
                  data-particle
                  className={styles.particle}
                  style={{
                    left: `${particle.x}%`,
                    top: `${particle.y}%`,
                    width: particle.size,
                    height: particle.size,
                    color: i % 4 === 3 ? product.speckDeep : product.speck,
                    opacity: particle.depth === 0 ? 0.16 : 0.48,
                    filter: `blur(${particle.depth === 0 ? 2 : particle.size > 60 ? 1.5 : 0}px) drop-shadow(0 3px 6px rgba(0, 0, 0, 0.12))`,
                    transform: `rotate(${particle.rotation}deg)`,
                  }}
                >
                  <use href={`#mf-${product.particle}`} />
                </svg>
              ))}
            </div>
            <div data-hero-text className={styles.copy}>
              {index === 0 ? (
                // The first headline re-forms letter by letter as the intro opens.
                <SplitReveal as="h2" trigger="ready" delay={0.35}>{product.title[0]}<br /><em>{product.title[1]}</em></SplitReveal>
              ) : (
                <h2>{product.title[0]}<br /><em>{product.title[1]}</em></h2>
              )}
              <button className={styles.quote} onClick={() => router.push(product.shopHref)} onPointerMove={event => {
                if (event.pointerType !== "mouse" || !window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)").matches) return;
                const bounds = event.currentTarget.getBoundingClientRect();
                event.currentTarget.style.transform = `translate(${(event.clientX - bounds.left - bounds.width / 2) * .12}px, ${(event.clientY - bounds.top - bounds.height / 2) * .18}px)`;
              }} onPointerLeave={event => { event.currentTarget.style.transform = ""; }}>Shop now</button>
            </div>
            <div className={styles.productStage}>
              <div className={styles.halo} aria-hidden="true" />
              <svg data-orbit className={styles.orbit} viewBox="0 0 500 500" aria-hidden="true"><defs><path id={`mf-orbit-${index}`} d="M250,250 m-220,0 a220,220 0 1,1 440,0 a220,220 0 1,1 -440,0" /></defs><text><textPath href={`#mf-orbit-${index}`} textLength="1382">PURE · AROMATIC · NATURAL · THE REGAL TASTE OF BHARAT · MONARCH FLAVOR · </textPath></text></svg>
              <div className={styles.mouseLayer}><div data-pack className={styles.mainPack}><div className={styles.ingredientEntrance}><Image src={product.jar} alt={`${BRAND.name} ${product.name} in a 200 g glass jar`} fill sizes="(max-width: 767px) 90vw, 43vw" priority={index === 0} unoptimized className={styles.packImage} /></div></div></div>
              <div className={styles.productShadow} aria-hidden="true" />
            </div>
            <div className={`${styles.ingredientCluster} ${styles.clusterLeft} spice-bob`} style={{ backgroundImage: `url(${product.leftIngredient})`, backgroundSize: "contain", backgroundPosition: "center" }} aria-hidden="true"/>
            <button id={filterProduct ? `${filterProduct}-hero-pack` : undefined} data-side className={styles.sidePack} onClick={() => router.push(product.shopHref)} aria-label={`Shop ${BRAND.name} ${product.name}`}><span className={styles.packEntrance}><Image src={product.pouch} alt={`${BRAND.name} ${product.name}, ${product.size} refill pouch`} fill sizes="(max-width: 767px) 30vw, 21vw" priority={index === 0} className={styles.packImage}/></span></button>
            <div data-hero-text className={styles.productInfo}>
              <h3>{product.name}</h3>
              <p>{product.detail}</p>
              <span className={styles.weight}>{product.size}</span>
              <button onClick={() => {
                if (isSingleProduct) {
                  const target = document.getElementById("category-collection");
                  if (target) smoothScrollTo(target);
                } else {
                  router.push(product.shopHref);
                }
              }}>Explore product ↗</button>
            </div>
          </article>
        ))}
        {!isSingleProduct && (
          <div className={styles.scrollCue} data-hidden={scrolled || undefined} aria-hidden="true">
            <span className={styles.scrollText}>Scroll</span>
            <span className={styles.scrollLine} />
          </div>
        )}
        {!isSingleProduct && (
          <div ref={cursorRef} className={styles.cursor} data-hidden={scrolled || undefined} aria-hidden="true">
            <span className={styles.cursorBadge}>
              <span className={styles.scrollText}>Scroll</span>
              <svg className={styles.cursorArrow} viewBox="0 0 16 16" fill="none"><path d="M8 2.5v10M3.5 8.5 8 13l4.5-4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
