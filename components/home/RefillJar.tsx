"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { SPICE_BY_ID, spiceImg } from "@/data/spices";

const JAR_GRAMS = 200;
const SPICES = ["m01", "m02", "m05", "m09", "m03"];
const SACHETS = [50, 100, 200];

/** "Turn the knob. Refill your jar." Drag the dial, use arrow keys, tap a sachet or auto refill. */
export default function RefillJar() {
  const [spiceId, setSpiceId] = useState(SPICES[0]);
  const [grams, setGrams] = useState(0);
  const [angle, setAngle] = useState(0);
  const knobRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ last: number } | null>(null);
  const auto = useRef(0);
  const spice = SPICE_BY_ID[spiceId];
  const full = grams >= JAR_GRAMS;
  const percent = Math.round((grams / JAR_GRAMS) * 100);

  const setFill = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(JAR_GRAMS, next));
    setGrams(clamped);
    setAngle((clamped / JAR_GRAMS) * 330);
  }, []);

  useEffect(() => () => cancelAnimationFrame(auto.current), []);

  const pointerAngle = (event: PointerEvent) => {
    const box = knobRef.current!.getBoundingClientRect();
    return (Math.atan2(event.clientY - (box.top + box.height / 2), event.clientX - (box.left + box.width / 2)) * 180) / Math.PI;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    cancelAnimationFrame(auto.current);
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
    setGrams(current => {
      const next = Math.max(0, Math.min(JAR_GRAMS, current + (delta / 330) * JAR_GRAMS));
      setAngle((next / JAR_GRAMS) * 330);
      return next;
    });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 50 : 10;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") { event.preventDefault(); setFill(grams + step); }
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") { event.preventDefault(); setFill(grams - step); }
    if (event.key === "Home") { event.preventDefault(); setFill(0); }
    if (event.key === "End") { event.preventDefault(); setFill(JAR_GRAMS); }
  };

  const autoRefill = () => {
    cancelAnimationFrame(auto.current);
    const start = performance.now();
    const from = grams >= JAR_GRAMS ? 0 : grams;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1600);
      const eased = 1 - Math.pow(1 - t, 3);
      setFill(from + (JAR_GRAMS - from) * eased);
      if (t < 1) auto.current = requestAnimationFrame(tick);
    };
    auto.current = requestAnimationFrame(tick);
  };

  return (
    <section aria-labelledby="refill-heading" className="relative overflow-hidden text-[#efede9] section-space" style={{ background: "radial-gradient(ellipse at 78% 40%, rgba(250,248,245,0.22), transparent 55%), linear-gradient(150deg, #4f0718 0%, #34040f 70%, #27030b 100%)" }}>
    <div className="site-container grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 lg:gap-16 items-center">
      <div>
        <h2 id="refill-heading" className="section-title !text-[#f9f6f2]">Turn the knob. <em className="!text-[#faf8f5]">Refill your jar.</em></h2>
        <p className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-[#efede9]/80">Top up your Monarch Flavor glass jar straight from the refill pouch, or pour a refill sachet. The same great taste, with less plastic.</p>

        <div className="mt-7 flex flex-wrap items-center gap-6">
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
            className="relative w-32 h-32 shrink-0 rounded-full cursor-grab active:cursor-grabbing touch-none select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#faf8f5] focus-visible:ring-offset-4 focus-visible:ring-offset-[#3a0410]"
            style={{ background: `conic-gradient(#faf8f5 ${percent * 3.3}deg, rgba(255,255,255,0.12) 0deg 330deg, transparent 330deg)` }}
          >
            <div className="absolute inset-2.5 rounded-full bg-gradient-to-b from-[#faf8f5] to-[#740707] shadow-[inset_0_2px_0_rgba(255,255,255,0.5),0_10px_24px_rgba(0,0,0,0.4)]" style={{ transform: `rotate(${angle}deg)` }}>
              <span className="absolute left-1/2 top-2.5 -translate-x-1/2 w-1.5 h-5 rounded-full bg-[#3a0410]" />
            </div>
          </div>
          <div aria-live="polite">
            <p className="font-serif text-6xl leading-none text-[#f9f6f2] tabular-nums lining-nums">{percent}%</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#faf8f5]">Jar filled</p>
            <p className="text-sm text-[#efede9]/70 tabular-nums lining-nums">{Math.round(grams)} g of {JAR_GRAMS} g</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#faf8f5]/80 mr-1">Pour a sachet:</span>
          {SACHETS.map(size => (
            <button key={size} type="button" onClick={() => { cancelAnimationFrame(auto.current); setFill(grams + size); }} className="h-9 px-3.5 rounded-full border border-white/20 text-sm font-semibold hover:bg-white/10 transition-colors cursor-pointer tabular-nums lining-nums">+{size} g</button>
          ))}
          <button type="button" onClick={autoRefill} className="h-9 px-4 rounded-full bg-[#faf8f5] text-[#27030b] text-sm font-semibold hover:bg-[#faf8f5] transition-colors cursor-pointer">Auto refill</button>
        </div>
        <p className="mt-3 text-xs text-[#efede9]/60">Drag the knob clockwise, use the arrow keys, tap a sachet, or auto refill.</p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link href="/shop?pack=pouch" className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-gradient-to-b from-[#faf8f5] to-[#740707] text-[#27030b] text-sm font-semibold transition-colors">
            Shop refill pouches <ArrowRight size={16} />
          </Link>
          {full && <span className="inline-flex items-center gap-1.5 text-sm text-[#faf8f5]"><Check size={16} /> Jar refilled</span>}
        </div>
      </div>

      {/* Jar fills from the bottom while the pouch tips to pour */}
      <div className="relative">
        <div className="flex justify-center gap-2 mb-4" role="radiogroup" aria-label="Refilling spice">
          {SPICES.map(id => (
            <button key={id} type="button" role="radio" aria-checked={spiceId === id} aria-label={SPICE_BY_ID[id].name} onClick={() => { setSpiceId(id); setFill(0); }} className={`relative w-11 h-11 rounded-full border-2 bg-white/10 overflow-hidden transition-colors cursor-pointer ${spiceId === id ? "border-[#faf8f5]" : "border-transparent hover:border-white/30"}`}>
              <Image src={spiceImg.jar(id)} alt="" fill sizes="44px" unoptimized className="object-contain p-1" />
            </button>
          ))}
        </div>
        <p className="text-center text-sm text-[#faf8f5]">Refilling <strong className="text-[#f9f6f2]">{spice.name}</strong> <span className="opacity-70">({spice.hi})</span></p>
        <div className="relative mx-auto mt-4 h-[300px] sm:h-[360px] w-full max-w-[420px]">
          <div className="absolute bottom-4 left-1/2 -translate-x-[62%] h-[82%] aspect-[3/4]">
            <Image src={spiceImg.jar(spice.id)} alt="" fill sizes="280px" unoptimized className="object-contain opacity-35 grayscale" />
            <Image
              src={spiceImg.jar(spice.id)}
              alt={`${spice.name} glass jar, ${percent}% full`}
              fill
              sizes="280px"
              unoptimized
              className="object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.45)] transition-[clip-path] duration-150"
              style={{ clipPath: `inset(${100 - percent}% 0 0 0)` }}
            />
          </div>
          <div
            className="absolute right-[4%] top-[2%] h-[52%] aspect-[3/4] origin-bottom-left transition-transform duration-500 ease-out"
            style={{ transform: `rotate(${full ? 8 : grams > 0 ? -38 : 8}deg)` }}
          >
            <Image src={spiceImg.pouch(spice.id, "200g")} alt="" fill sizes="200px" className="object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.4)]" />
          </div>
        </div>
      </div>
    </div>
    </section>
  );
}
