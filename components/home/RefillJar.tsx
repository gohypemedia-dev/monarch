"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "gsap";
import { ArrowRight, Check } from "lucide-react";
import { SPICE_BY_ID, spiceImg } from "@/data/spices";
import SplitReveal from "@/components/motion/SplitReveal";
import RevealWords from "@/components/motion/RevealWords";
import Rise from "@/components/motion/Rise";
import styles from "./RefillJar.module.css";

const JAR_GRAMS = 200;
const SPICES = ["m01", "m02", "m05", "m09", "m03"];
const SACHETS = [50, 100, 200];
const GRAINS = Array.from({ length: 14 }, (_, i) => ({ x: (i * 37) % 9 - 4, delay: (i * 0.137) % 0.9, size: 2 + (i % 3) }));

/** How the displayed fill catches up with a new target. */
type Glide = { duration: number; ease: string };
const DRAG: Glide = { duration: 0.35, ease: "power3.out" };
const POUR: Glide = { duration: 1.2, ease: "power2.inOut" };
const AUTO: Glide = { duration: 2.4, ease: "power1.inOut" };
const INSTANT: Glide = { duration: 0, ease: "none" };

/**
 * "Turn the knob. Refill your jar." Drag the dial, use arrow keys, tap a
 * sachet or auto refill. The chosen amount is the target; the knob, the fill
 * level and the numbers glide to it (GSAP), grains pour while the jar fills,
 * and switching spices crossfades the jar and pouch (framer-motion).
 */
export default function RefillJar() {
  const [spiceId, setSpiceId] = useState(SPICES[0]);
  const [grams, setGrams] = useState(0);
  // True once the visible fill has actually reached the top.
  const [landed, setLanded] = useState(false);
  const knobRef = useRef<HTMLDivElement>(null);
  const dialRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLParagraphElement>(null);
  const gramsRef = useRef<HTMLParagraphElement>(null);
  const jarFillRef = useRef<HTMLImageElement | null>(null);
  const pourRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ last: number } | null>(null);
  const glide = useRef<Glide>(POUR);
  const shown = useRef({ value: 0 });
  const spice = SPICE_BY_ID[spiceId];
  const full = grams >= JAR_GRAMS;

  /** Draw the displayed (gliding) value without re-rendering React. */
  const paint = useCallback(() => {
    const value = shown.current.value;
    const ratio = value / JAR_GRAMS;
    const percent = Math.round(ratio * 100);
    knobRef.current?.style.setProperty("--fill", `${(ratio * 330).toFixed(2)}deg`);
    if (dialRef.current) dialRef.current.style.transform = `rotate(${(ratio * 330).toFixed(2)}deg)`;
    if (jarFillRef.current) jarFillRef.current.style.clipPath = `inset(${(100 - ratio * 100).toFixed(2)}% 0 0 0)`;
    if (percentRef.current) percentRef.current.textContent = `${percent}%`;
    if (gramsRef.current) gramsRef.current.textContent = `${Math.round(value)} g of ${JAR_GRAMS} g`;
  }, []);

  // Glide the display to every new target.
  useEffect(() => {
    const { duration, ease } = glide.current;
    const rising = grams > shown.current.value + 0.5;
    if (grams < JAR_GRAMS) setLanded(false);
    if (pourRef.current) pourRef.current.dataset.pouring = rising && duration > 0 ? "true" : "false";
    const tween = gsap.to(shown.current, {
      value: grams,
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : duration,
      ease,
      overwrite: true,
      onUpdate: paint,
      onComplete: () => {
        paint();
        if (pourRef.current) pourRef.current.dataset.pouring = "false";
        setLanded(grams >= JAR_GRAMS);
      },
    });
    return () => { tween.kill(); };
  }, [grams, paint]);

  const setFill = useCallback((next: number, how: Glide = POUR) => {
    glide.current = how;
    setGrams(Math.max(0, Math.min(JAR_GRAMS, next)));
  }, []);

  const pointerAngle = (event: PointerEvent) => {
    const box = knobRef.current!.getBoundingClientRect();
    return (Math.atan2(event.clientY - (box.top + box.height / 2), event.clientX - (box.left + box.width / 2)) * 180) / Math.PI;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { last: pointerAngle(event) };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const now = pointerAngle(event);
    let delta = now - drag.current.last;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    drag.current.last = now;
    glide.current = DRAG;
    setGrams(current => Math.max(0, Math.min(JAR_GRAMS, current + (delta / 330) * JAR_GRAMS)));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 50 : 10;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") { event.preventDefault(); setFill(grams + step, DRAG); }
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") { event.preventDefault(); setFill(grams - step, DRAG); }
    if (event.key === "Home") { event.preventDefault(); setFill(0); }
    if (event.key === "End") { event.preventDefault(); setFill(JAR_GRAMS); }
  };

  const autoRefill = () => {
    if (full) {
      // Already full: empty it instantly, then pour it again.
      shown.current.value = 0;
      paint();
      glide.current = AUTO;
      setGrams(0);
      requestAnimationFrame(() => setFill(JAR_GRAMS, AUTO));
      return;
    }
    setFill(JAR_GRAMS, AUTO);
  };

  const chooseSpice = (id: string) => {
    if (id === spiceId) return;
    setSpiceId(id);
    shown.current.value = 0;
    setFill(0, INSTANT);
  };

  return (
    <section aria-labelledby="refill-heading" className="relative overflow-hidden text-[#efede9] section-space" style={{ background: "radial-gradient(ellipse at 78% 40%, rgba(250,248,245,0.22), transparent 55%), linear-gradient(150deg, #72213e 0%, #24060e 70%, #1a040a 100%)" }}>
    <div className="site-container grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 lg:gap-16 items-center">
      <div>
        <SplitReveal as="h2" id="refill-heading" className="section-title !text-[#f9f6f2]">Turn the knob. <em className="!text-[#fdfcfa]">Refill your jar.</em></SplitReveal>
        <RevealWords className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-[#efede9]/80">Top up your Monarch Flavor glass jar straight from the refill pouch, or pour a refill sachet. The same great taste, with less plastic.</RevealWords>

        <Rise className="mt-7 flex flex-wrap items-center gap-6">
          <div
            ref={knobRef}
            role="slider"
            tabIndex={0}
            aria-label="Refill the jar"
            aria-valuemin={0}
            aria-valuemax={JAR_GRAMS}
            aria-valuenow={Math.round(grams)}
            aria-valuetext={`${Math.round(grams)} grams of ${JAR_GRAMS}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={() => { drag.current = null; }}
            onPointerCancel={() => { drag.current = null; }}
            onKeyDown={onKeyDown}
            className={`${styles.knob} relative w-32 h-32 shrink-0 rounded-full cursor-grab active:cursor-grabbing touch-none select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fdfcfa] focus-visible:ring-offset-4 focus-visible:ring-offset-[#902d50]`}
          >
            <div ref={dialRef} className="absolute inset-2.5 rounded-full bg-gradient-to-b from-[#fdfcfa] to-[#902d50] shadow-[inset_0_2px_0_rgba(255,255,255,0.5),0_10px_24px_rgba(0,0,0,0.4)] will-change-transform">
              <span className="absolute left-1/2 top-2.5 -translate-x-1/2 w-1.5 h-5 rounded-full bg-[#902d50]" />
            </div>
          </div>
          <div>
            <p ref={percentRef} aria-hidden="true" className="font-serif text-6xl leading-none text-[#f9f6f2] tabular-nums lining-nums">0%</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#fdfcfa]">Jar filled</p>
            <p ref={gramsRef} aria-hidden="true" className="text-sm text-[#efede9]/70 tabular-nums lining-nums">0 g of {JAR_GRAMS} g</p>
            <p className="sr-only" aria-live="polite">{Math.round((grams / JAR_GRAMS) * 100)}% filled, {Math.round(grams)} grams of {JAR_GRAMS}</p>
          </div>
        </Rise>

        <Rise index={1} className="mt-6 flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#fdfcfa]/80 mr-1">Pour a sachet:</span>
          {SACHETS.map(size => (
            <button key={size} type="button" onClick={() => setFill(grams + size)} className="h-9 px-3.5 rounded-full border border-white/20 text-sm font-semibold hover:bg-white/10 active:scale-95 transition-[background-color,transform] duration-300 cursor-pointer tabular-nums lining-nums">+{size} g</button>
          ))}
          <button type="button" onClick={autoRefill} className="h-9 px-4 rounded-full bg-[#fdfcfa] text-[#1a040a] text-sm font-semibold hover:bg-white active:scale-95 transition-[background-color,transform] duration-300 cursor-pointer">Auto refill</button>
        </Rise>
        <p className="mt-3 text-xs text-[#efede9]/60">Drag the knob clockwise, use the arrow keys, tap a sachet, or auto refill.</p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link href="/shop?pack=pouch" className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-gradient-to-b from-[#fdfcfa] to-[#902d50] text-[#1a040a] text-sm font-semibold transition-[filter,transform] duration-300 hover:brightness-110 hover:-translate-y-0.5">
            Shop refill pouches <ArrowRight size={16} />
          </Link>
          <AnimatePresence>
            {landed && (
              <motion.span
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center gap-1.5 text-sm text-[#fdfcfa]"
              >
                <Check size={16} /> Jar refilled
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Jar fills from the bottom while the pouch tips to pour */}
      <Rise index={1} className="relative">
        <div className="flex justify-center gap-2 mb-4" role="radiogroup" aria-label="Refilling spice">
          {SPICES.map(id => (
            <button key={id} type="button" role="radio" aria-checked={spiceId === id} aria-label={SPICE_BY_ID[id].name} onClick={() => chooseSpice(id)} className={`relative w-11 h-11 rounded-full border-2 bg-white/10 overflow-hidden transition-[border-color,transform] duration-300 cursor-pointer hover:-translate-y-0.5 ${spiceId === id ? "border-[#fdfcfa]" : "border-transparent hover:border-white/30"}`}>
              <Image src={spiceImg.jar(id)} alt="" fill sizes="44px" unoptimized className="object-contain p-1" />
            </button>
          ))}
        </div>
        <p className="text-center text-sm text-[#fdfcfa]">Refilling <strong className="text-[#f9f6f2]">{spice.name}</strong> <span className="opacity-70">({spice.hi})</span></p>
        <div className="relative mx-auto mt-4 h-[300px] sm:h-[360px] w-full max-w-[420px]">
          <AnimatePresence initial={false}>
            <motion.div
              key={spice.id}
              className="absolute inset-0"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="absolute bottom-4 left-1/2 -translate-x-[62%] h-[82%] aspect-[3/4]">
                <Image src={spiceImg.jar(spice.id)} alt="" fill sizes="280px" unoptimized className="object-contain opacity-35 grayscale" />
                <Image
                  ref={element => { if (element) { jarFillRef.current = element; paint(); } }}
                  src={spiceImg.jar(spice.id)}
                  alt={`${spice.name} glass jar`}
                  fill
                  sizes="280px"
                  unoptimized
                  className="object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.45)]"
                  style={{ clipPath: "inset(100% 0 0 0)" }}
                />
              </div>
              <div ref={pourRef} data-pouring="false" className={styles.pouch}>
                <Image src={spiceImg.pouch(spice.id, "200g")} alt="" fill sizes="200px" className="object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.4)]" />
              </div>
              {/* Grains falling from the pouch into the jar while it fills */}
              <div className={styles.stream} aria-hidden="true" style={{ color: spice.colors[0] }}>
                {GRAINS.map((grain, i) => (
                  <span key={i} style={{ left: `calc(50% + ${grain.x}px)`, width: grain.size, height: grain.size, animationDelay: `${grain.delay}s` }} />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </Rise>
    </div>
    </section>
  );
}
