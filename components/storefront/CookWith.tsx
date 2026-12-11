"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import {
  MotionConfig,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Check, ChevronDown, Clock3, ShoppingBag, Users } from "lucide-react";
import Tilt from "@/components/depth/Tilt";
import SplitReveal from "@/components/motion/SplitReveal";
import { useCart } from "@/components/cart/CartProvider";
import { RECIPES, type RecipePairing } from "@/data/spiceKnowledge";
import { SPICE_BY_ID, spiceImg, type Spice } from "@/data/spices";
import { ROLES, defaultPack, lineTotal, minQty, packWord, type Pack } from "@/data/shop";
import styles from "./CookWith.module.css";

const COUNT = RECIPES.length;
const shortName = (spice: Spice) => spice.name.replace(/^Organic /, "").replace(/ – .*$/, "");

/** Pinned horizontal rail only where there is room and motion is welcome. */
const PIN_QUERY = "(min-width: 1024px) and (min-height: 760px)";

export default function CookWith() {
  const uid = useId();
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const [distance, setDistance] = useState(0);
  const [active, setActive] = useState(0);

  const pinned = distance > 0 && !reduce;

  // Measure how far the rail has to travel; 0 means "not pinned" (stacked).
  useEffect(() => {
    const rail = track.current;
    const box = viewport.current;
    if (!rail || !box) return;
    const media = window.matchMedia(PIN_QUERY);
    const measure = () => setDistance(media.matches ? Math.max(0, rail.scrollWidth - box.clientWidth) : 0);
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    observer.observe(box);
    media.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.35 });
  const x = useTransform(progress, value => (pinned ? -value * distance : 0));
  const bar = useTransform(progress, value => (pinned ? value : 0));

  useMotionValueEvent(scrollYProgress, "change", value => {
    if (!pinned) return;
    const next = Math.min(COUNT - 1, Math.round(value * (COUNT - 1)));
    setActive(current => (current === next ? current : next));
  });

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={section}
        id="recipes"
        aria-labelledby={`${uid}-heading`}
        className={styles.root}
        data-pinned={pinned || undefined}
        style={pinned ? { height: `calc(100vh + ${distance}px)` } : undefined}
      >
        <div className={styles.sticky}>
          <div className={`site-container ${styles.header}`}>
            <div>
              <SplitReveal as="h2" id={`${uid}-heading`} className={`section-title ${styles.title}`}>
                Cook with Monarch
              </SplitReveal>
            </div>
            <div className={styles.headerAside}>
              <p className={styles.lede}>
                Four everyday dishes, the spices each one asks for and the method in three steps. Add a
                recipe&apos;s spices to your cart in one go.
              </p>
              <div className={styles.progress} aria-hidden="true">
                <span className={styles.progressCount}>{active + 1}</span>
                <span className={styles.progressTrack}>
                  <motion.span className={styles.progressFill} style={{ scaleX: bar }} />
                </span>
                <span className={styles.progressCount}>{COUNT}</span>
              </div>
            </div>
          </div>

          <div ref={viewport} className={styles.viewport}>
            <motion.ol ref={track} className={styles.track} style={pinned ? { x } : undefined}>
              {RECIPES.map((recipe, i) => (
                <RecipeCard key={recipe.key} recipe={recipe} index={i} progress={progress} pinned={pinned} />
              ))}
            </motion.ol>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

/* ---------------- One recipe ---------------- */

function RecipeCard({ recipe, index, progress, pinned }: { recipe: RecipePairing; index: number; progress: MotionValue<number>; pinned: boolean }) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const spices = recipe.spices.flatMap(id => (SPICE_BY_ID[id] ? [SPICE_BY_ID[id]] : []));
  const hero = SPICE_BY_ID[recipe.hero] ?? spices[0];
  const others = spices.filter(spice => spice.id !== hero?.id);

  // Where this card sits relative to the one in focus: 0 centred, ±1 a card away.
  const local = useTransform(progress, value => (pinned ? Math.max(-1.5, Math.min(1.5, value * (COUNT - 1) - index)) : 0));
  const backX = useTransform(local, v => v * 70);
  const heroX = useTransform(local, v => v * -36);
  const frontX = useTransform(local, v => v * -90);
  const rotateY = useTransform(local, v => v * -7);
  const scale = useTransform(local, v => 1 - Math.min(1, Math.abs(v)) * 0.05);

  return (
    <motion.li
      className={styles.card}
      style={{ "--tone": recipe.tone, ...(pinned ? { rotateY, scale } : {}) } as CSSProperties}
      aria-labelledby={`${uid}-dish`}
    >
      <Tilt max={6} perspective={1000} className={styles.visual}>
        <span className={styles.field} aria-hidden="true" />
        <div className={`${styles.layer} ${styles.clip}`} data-depth style={{ "--depth": "-50px" } as CSSProperties} aria-hidden="true">
          <motion.span className={styles.watermark} lang="hi" style={{ x: backX }}>
            {recipe.hi}
          </motion.span>
        </div>
        <span className={styles.plate} data-depth style={{ "--depth": "-10px" } as CSSProperties} aria-hidden="true" />
        {hero && (
          <div className={styles.layer} data-depth style={{ "--depth": "60px" } as CSSProperties}>
            <motion.div className={styles.hero} style={{ x: heroX }}>
              <Image
                src={spiceImg.jar(hero.id)}
                alt={`${hero.name} jar`}
                width={428}
                height={720}
                unoptimized
                sizes="(max-width: 1024px) 40vw, 220px"
              />
            </motion.div>
          </div>
        )}
        <div className={styles.layer} data-depth style={{ "--depth": "110px" } as CSSProperties}>
          <motion.ul className={styles.minis} style={{ x: frontX }} aria-label={`Spices used in ${recipe.dish}`}>
            {others.map((spice, i) => (
              <li key={spice.id} style={{ "--i": i } as CSSProperties}>
                <Link href={`/shop/${spice.slug}`} className={styles.mini} aria-label={spice.name}>
                  <Image src={spiceImg.jar(spice.id)} alt="" width={120} height={200} unoptimized sizes="64px" />
                </Link>
              </li>
            ))}
          </motion.ul>
        </div>
      </Tilt>

      <div className={styles.body}>
        <ul className={styles.meta}>
          <li><Clock3 size={14} aria-hidden="true" /> {recipe.time}</li>
          <li><Users size={14} aria-hidden="true" /> {recipe.serves}</li>
          <li>{spices.length} spices</li>
        </ul>
        <h3 id={`${uid}-dish`} className={styles.dish}>{recipe.dish}</h3>
        <p className={styles.hi} lang="hi">{recipe.hi}</p>
        <p className={styles.blurb}>{recipe.blurb}</p>

        <button
          type="button"
          className={styles.methodToggle}
          aria-expanded={open}
          aria-controls={`${uid}-steps`}
          onClick={() => setOpen(value => !value)}
        >
          {open ? "Hide the method" : "Show the method"}
          <ChevronDown size={16} aria-hidden="true" className={styles.chevron} />
        </button>
        <ol id={`${uid}-steps`} className={styles.steps} data-open={open || undefined}>
          {recipe.steps.map((step, i) => (
            <li key={i}>
              <span className={styles.stepNo} aria-hidden="true">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>

        <ShopRecipe recipe={recipe} spices={spices} />
      </div>
    </motion.li>
  );
}

/* ---------------- Shop the recipe ---------------- */

function ShopRecipe({ recipe, spices }: { recipe: RecipePairing; spices: Spice[] }) {
  const cart = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const { role, money } = cart;
  const buyer = ROLES[role];
  const lines: { spice: Spice; pack: Pack; qty: number }[] = spices.map(spice => {
    const pack = defaultPack(role, spice);
    return { spice, pack, qty: minQty(role, pack) };
  });
  const total = lines.reduce((sum, line) => sum + lineTotal(role, line.spice, line.pack, line.qty), 0);
  const first = lines[0];
  const packNote = !first
    ? ""
    : role === "customer"
      ? `${first.pack.size} ${first.pack.label.toLowerCase()} of each`
      : `${first.qty} ${packWord(first.pack, first.qty)} (${first.pack.size}) of each`;

  const addAll = () => {
    lines.forEach((line, i) => cart.add(line.spice.id, line.pack.id, line.qty, { openDrawer: i === lines.length - 1 }));
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className={styles.shop}>
      <div className={styles.shopHead}>
        <p className={styles.shopLabel}>Shop the recipe</p>
        <p className={styles.shopList}>{spices.map(shortName).join(" · ")}</p>
      </div>
      <div className={styles.shopRow}>
        <div>
          <p className={styles.totalLabel}>{buyer.quote ? "Indicative total" : "Total"}</p>
          <p className={styles.total}>{money(total)}</p>
          <p className={styles.totalNote}>{packNote}</p>
        </div>
        <button
          type="button"
          className={styles.addAll}
          data-added={added || undefined}
          onClick={addAll}
          aria-label={`Add all ${lines.length} spices for ${recipe.dish} to ${buyer.quote ? "quote" : "cart"}, ${packNote}, ${money(total)}`}
        >
          {added ? <Check size={16} strokeWidth={2.4} aria-hidden="true" /> : <ShoppingBag size={16} aria-hidden="true" />}
          {added ? "Added" : `Add all ${lines.length} spices`}
        </button>
      </div>
    </div>
  );
}
