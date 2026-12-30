"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AnimatePresence, MotionConfig, motion, type Variants } from "framer-motion";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import Tilt from "@/components/depth/Tilt";
import SplitReveal from "@/components/motion/SplitReveal";
import { useCart } from "@/components/cart/CartProvider";
import { SPICE_BY_ID, spiceImg, type Spice } from "@/data/spices";
import { ROLES, defaultPack, fromPrice, minQty, packPrice, packWord } from "@/data/shop";
import IndiaMap from "./IndiaMap";
import Turntable from "./atlas/Turntable";
import Radar from "./atlas/Radar";
import { EASE, ENTRIES, ENTRY_INDEX, chipName, shortName } from "./atlas/shared";
import styles from "./SpiceAtlas.module.css";

/* Content swaps: the old copy slips out against the spin, the new copy follows it in. */
const group: Variants = {
  enter: {},
  center: { transition: { staggerChildren: 0.07, delayChildren: 0.06 } },
  exit: { transition: { staggerChildren: 0.025, staggerDirection: -1 } },
};
const item: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: 22 * dir }),
  center: { opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE } },
  exit: (dir: number) => ({ opacity: 0, x: -14 * dir, transition: { duration: 0.2, ease: EASE } }),
};

const depth = (px: number) => ({ "--depth": `${px}px` }) as CSSProperties;

export default function SpiceAtlas() {
  const uid = useId();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [inView, setInView] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const rail = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const { spice, know } = ENTRIES[index];
  const [light, deep] = spice.colors;
  const name = shortName(spice);
  const tabId = (i: number) => `${uid}-tab-${i}`;
  const panelId = `${uid}-panel`;
  const n = ENTRIES.length;

  const stopAuto = () => setInteracted(true);

  const select = (next: number, focus = false, byUser = true) => {
    if (byUser) setInteracted(true);
    const i = ((next % n) + n) % n;
    if (focus) tabs.current[i]?.focus({ preventScroll: true });
    if (i === index) return;
    // Direction of travel round the ring (shortest way), for the copy transitions.
    const delta = ((i - index + n + n / 2) % n) - n / 2;
    setDir(delta >= 0 ? 1 : -1);
    setIndex(i);
  };

  // Track visibility so auto-advance runs only while the atlas is on screen.
  // Reset interaction pause once the user scrolls completely away.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (!entry.isIntersecting) {
          setInteracted(false);
          setHovering(false);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Auto-advance every 1.75s while visible and the user is not interacting.
  const paused = !inView || hovering || focused || interacted;
  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      setDir(1);
      setIndex(curr => (curr + 1) % n);
    }, 1750);
    return () => window.clearTimeout(timer);
  }, [paused, index, n]);

  // Keep the active chip in view when the selector scrolls.
  useEffect(() => {
    const scroller = rail.current;
    const tab = tabs.current[index];
    if (!scroller || !tab || scroller.scrollWidth <= scroller.clientWidth + 1) return;
    scroller.scrollTo({ left: tab.offsetLeft - (scroller.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [index]);

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, () => void> = {
      ArrowRight: () => select(index + 1, true),
      ArrowLeft: () => select(index - 1, true),
      Home: () => select(0, true),
      End: () => select(n - 1, true),
    };
    const run = keys[event.key];
    if (!run) return;
    event.preventDefault();
    run();
  };

  /** Select a spice from further down the section and bring the platter into view. */
  const selectFromCard = (i: number) => {
    select(i);
    const el = stageRef.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    if (box.top > -box.height * 0.35 && box.top < window.innerHeight * 0.4) return;
    const y = box.top + window.scrollY - 96;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const accent = { "--accent": deep, "--accent-light": light } as CSSProperties;
  const prev = ENTRIES[(index - 1 + n) % n].spice;
  const next = ENTRIES[(index + 1) % n].spice;

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        id="spice-atlas"
        aria-labelledby={`${uid}-heading`}
        className={styles.root}
        style={accent}
      >
        {/* The whole room re-lights in the selected spice's colour */}
        <AnimatePresence initial={false}>
          <motion.span
            key={spice.id}
            className={styles.relight}
            style={{ "--c": light } as CSSProperties}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 1.2 } }}
            exit={{ opacity: 0, transition: { duration: 1.2 } }}
            aria-hidden="true"
          />
        </AnimatePresence>

        <div className={`site-container ${styles.inner}`}>
          <header className={styles.header}>
            <SplitReveal as="h2" id={`${uid}-heading`} className="section-title">
              The Spice Atlas
            </SplitReveal>
            <p className={styles.lede}>
              Where each spice is traditionally grown, the compound behind its character, how it tastes and how
              Indian kitchens use it. Turn the platter to explore.
            </p>
          </header>

          <div
            className={styles.atlas}
            onPointerEnter={event => { if (event.pointerType === "mouse") setHovering(true); }}
            onPointerLeave={event => { if (event.pointerType === "mouse") setHovering(false); }}
            onFocusCapture={() => setFocused(true)}
            onBlurCapture={event => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
            }}
            onClickCapture={stopAuto}
          >
            <div ref={stageRef} className={styles.stageArea}>
              <Turntable index={index} onSelect={i => select(i)} onInteract={stopAuto} />
            </div>

            {/* Selector */}
            <div className={styles.selectorRow}>
              <button type="button" className={styles.arrow} onClick={() => select(index - 1)} aria-label={`Previous spice: ${shortName(prev)}`}>
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <div
                ref={rail}
                className={styles.selector}
                role="tablist"
                aria-label="Choose a spice"
                onKeyDown={onKey}
                onTouchMove={stopAuto}
                onWheel={stopAuto}
              >
                {ENTRIES.map(({ spice: s }, i) => (
                  <button
                    key={s.id}
                    ref={el => { tabs.current[i] = el; }}
                    id={tabId(i)}
                    type="button"
                    role="tab"
                    aria-selected={i === index}
                    aria-controls={panelId}
                    tabIndex={i === index ? 0 : -1}
                    onClick={() => select(i)}
                    className={styles.chip}
                    style={{ "--chip": s.colors[0], "--chip-deep": s.colors[1] } as CSSProperties}
                  >
                    <span className={styles.chipDot} aria-hidden="true" />
                    {chipName(s)}
                  </button>
                ))}
              </div>
              <button type="button" className={styles.arrow} onClick={() => select(index + 1)} aria-label={`Next spice: ${shortName(next)}`}>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>

            <div id={panelId} role="tabpanel" aria-labelledby={tabId(index)} className={styles.panel}>
              {/* Identity + buy */}
              <div className={styles.idCard}>
                <Tilt max={5} perspective={1200} className={styles.tilt}>
                  <div className={styles.glass}>
                    <AnimatePresence mode="wait" initial={false} custom={dir}>
                      <motion.div key={spice.id} variants={group} initial="enter" animate="center" exit="exit" custom={dir} data-depth style={depth(34)} className={styles.preserve}>
                        <motion.h3 variants={item} custom={dir} className={styles.name}>{name}</motion.h3>
                        <motion.p variants={item} custom={dir} className={styles.hi}>
                          <span lang="hi">{spice.hi}</span>
                          <span className={styles.hiLatin}>{spice.hiLatin}</span>
                        </motion.p>
                        <motion.p variants={item} custom={dir} className={styles.note}>{spice.note}</motion.p>
                        <motion.div variants={item} custom={dir}>
                          <Buy spice={spice} />
                        </motion.div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </Tilt>
              </div>

              {/* Taste + fact */}
              <div className={styles.tasteCard}>
                <Tilt max={5} perspective={1200} className={styles.tilt}>
                  <div className={styles.glass}>
                    <div className={styles.profileHead}>
                      <h4 className={styles.label}>Taste profile</h4>
                      <span className={styles.scale}>0–5, a guide to flavour</span>
                    </div>
                    <div className={styles.radarWrap} data-depth style={depth(40)}>
                      <Radar profile={know.profile} light={light} deep={deep} name={name} />
                    </div>
                    <AnimatePresence mode="wait" initial={false} custom={dir}>
                      <motion.aside
                        key={spice.id}
                        variants={group}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        custom={dir}
                        className={styles.fact}
                        aria-label="Did you know"
                        data-depth
                        style={depth(24)}
                      >
                        <motion.p variants={item} custom={dir} className={styles.factLabel}>Did you know</motion.p>
                        <motion.p variants={item} custom={dir} className={styles.factText}>{know.fact}</motion.p>
                      </motion.aside>
                    </AnimatePresence>
                  </div>
                </Tilt>
              </div>

              {/* Knowledge row */}
              <div className={styles.cards} onScroll={stopAuto}>
                <Tilt max={6} perspective={1000} className={`${styles.tilt} ${styles.mapTilt}`}>
                  <article className={`${styles.card} ${styles.mapCard}`}>
                    <h4 className={styles.label}>Traditionally grown in</h4>
                    <div className={styles.mapRow}>
                      <div className={styles.mapHold} data-depth style={depth(30)}>
                        <IndiaMap pin={know.pin} pinKey={spice.id} color={deep} glow={light} label={`Map of India marking ${know.regions[0]}`} />
                      </div>
                      <AnimatePresence mode="wait" initial={false} custom={dir}>
                        <motion.ul key={spice.id} variants={group} initial="enter" animate="center" exit="exit" custom={dir} className={styles.regions}>
                          {know.regions.map(region => {
                            const [place, state] = region.split(", ");
                            return (
                              <motion.li key={region} variants={item} custom={dir}>
                                <span className={styles.regionPlace}>{place}</span>
                                {state && <span className={styles.regionState}>{state}</span>}
                              </motion.li>
                            );
                          })}
                        </motion.ul>
                      </AnimatePresence>
                    </div>
                  </article>
                </Tilt>

                <Tilt max={6} perspective={1000} className={`${styles.tilt} ${styles.compoundTilt}`}>
                  <article className={styles.card}>
                    <AnimatePresence mode="wait" initial={false} custom={dir}>
                      <motion.div key={spice.id} variants={group} initial="enter" animate="center" exit="exit" custom={dir}>
                        <h4 className={styles.label}>Key compound</h4>
                        <motion.p variants={item} custom={dir} className={styles.compound} data-depth style={depth(26)}>{know.compound.name}</motion.p>
                        <motion.p variants={item} custom={dir} className={styles.compoundNote}>{know.compound.note}</motion.p>
                        <h4 className={`${styles.label} ${styles.labelGap}`}>Use it for</h4>
                        <motion.ul variants={item} custom={dir} className={styles.chips}>
                          {know.uses.map(use => <li key={use}>{use}</li>)}
                        </motion.ul>
                      </motion.div>
                    </AnimatePresence>
                  </article>
                </Tilt>

                <Tilt max={6} perspective={1000} className={`${styles.tilt} ${styles.tipTilt}`}>
                  <article className={styles.card}>
                    <AnimatePresence mode="wait" initial={false} custom={dir}>
                      <motion.div key={spice.id} variants={group} initial="enter" animate="center" exit="exit" custom={dir}>
                        <h4 className={styles.label}>Kitchen tip</h4>
                        <motion.p variants={item} custom={dir} className={styles.tip}>{know.tip}</motion.p>
                        <h4 className={`${styles.label} ${styles.labelGap}`}>Pairs with</h4>
                        <motion.ul variants={item} custom={dir} className={styles.pairs}>
                          {know.pairsWith.flatMap(id => {
                            const pair = SPICE_BY_ID[id];
                            if (!pair) return [];
                            const at = ENTRY_INDEX[id];
                            const inner = (
                              <>
                                <span className={styles.pairJar} style={{ "--accent-light": pair.colors[0] } as CSSProperties} data-depth>
                                  <Image src={spiceImg.jar(id)} alt="" width={428} height={720} unoptimized sizes="40px" />
                                </span>
                                <span className={styles.pairName}>{shortName(pair)}</span>
                              </>
                            );
                            return [
                              <li key={id}>
                                {at !== undefined ? (
                                  <button type="button" className={styles.pair} onClick={() => selectFromCard(at)} aria-label={`Show ${shortName(pair)} in the atlas`}>
                                    {inner}
                                  </button>
                                ) : (
                                  <Link href={`/shop/${pair.slug}`} className={styles.pair}>
                                    {inner}
                                  </Link>
                                )}
                              </li>,
                            ];
                          })}
                        </motion.ul>
                      </motion.div>
                    </AnimatePresence>
                  </article>
                </Tilt>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

/* ---------------- Commerce ---------------- */

function Buy({ spice }: { spice: Spice }) {
  const cart = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const { role, money } = cart;
  const buyer = ROLES[role];
  const pack = defaultPack(role, spice);
  const min = minQty(role, pack);
  const name = shortName(spice);
  const quick = min > 1 ? `${min} ${packWord(pack, min)} (${pack.size})` : `${pack.size} ${pack.label.toLowerCase()}`;

  const add = () => {
    cart.add(spice.id, pack.id, min);
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className={styles.buy}>
      <div className={styles.priceRow}>
        <p className={styles.priceValue}>
          <span className={styles.priceLabel}>{buyer.quote ? "Indicative, from" : "From"}</span>
          {money(fromPrice(spice, role))}
        </p>
        <p className={styles.priceNote}>
          {role === "customer" ? "Jar, pouch or box" : `per ${pack.word}${min > 1 ? ` · min ${min} ${packWord(pack, min)}` : ""}`}
        </p>
      </div>
      <div className={styles.actions}>
        <Link href={`/shop/${spice.slug}`} className={styles.shop} aria-label={`Shop ${spice.name}`}>
          <span className={styles.shopText}>Shop now</span> <ArrowUpRight size={16} aria-hidden="true" className="shrink-0" />
        </Link>
        <button
          type="button"
          onClick={add}
          className={styles.add}
          data-added={added || undefined}
          aria-label={`Add ${quick} of ${spice.name} to ${buyer.quote ? "quote" : "cart"}, ${money(packPrice(role, spice, pack) * min)}`}
        >
          {added ? <Check size={16} strokeWidth={2.4} aria-hidden="true" /> : <ShoppingBag size={16} aria-hidden="true" />}
          <span>{added ? "Added" : "Add"}</span>
        </button>
      </div>
      <p className={styles.quick}>
        Quick add: {quick}, {money(packPrice(role, spice, pack) * min)}
      </p>
    </div>
  );
}
