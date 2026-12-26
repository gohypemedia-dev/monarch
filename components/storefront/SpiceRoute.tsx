"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Parallax from "@/components/depth/Parallax";
import { smoothScrollTo } from "@/components/heroMotion";
import { SPICE_ROUTE, type RouteChapter } from "@/data/spiceKnowledge";
import { SPICE_BY_ID, spiceImg } from "@/data/spices";
import styles from "./SpiceRoute.module.css";

/* ------------------------------------------------------------------ */
/* Chapter presentation data (visual only; all copy comes from data)   */
/* ------------------------------------------------------------------ */

const N = SPICE_ROUTE.length;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

/** Background tone per chapter: maroon for the land, sea-ink for the voyage. */
const TONES: Record<string, { base: string; glow: string }> = {
  malabar: { base: "#16040a", glow: "rgba(120, 32, 44, 0.55)" },
  turmeric: { base: "#72213e", glow: "rgba(214, 150, 40, 0.30)" },
  searoute: { base: "#06141c", glow: "rgba(40, 104, 120, 0.42)" },
  chilli: { base: "#1c0408", glow: "rgba(190, 40, 34, 0.38)" },
  today: { base: "#72213e", glow: "rgba(227, 189, 120, 0.30)" },
};
const toneOf = (key: string) => TONES[key] ?? TONES.today;

/** The big typographic backdrop: the year when the era is one, else the chapter numeral. */
const numeralOf = (c: RouteChapter, i: number) => (/^\d{3,4}$/.test(c.era) ? c.era : ROMAN[i]);

const primarySpice = (c: RouteChapter) => SPICE_BY_ID[c.spices[0]];

/** Scroll progress is mapped onto chapters with a short hold at both ends. */
const HOLD = 0.06;

/* ------------------------------------------------------------------ */
/* Route map: the voyage line that draws itself across the chapters     */
/* ------------------------------------------------------------------ */

const VB_W = 3000;
const VB_H = 300;
const WAYPOINTS = SPICE_ROUTE.map((_, i) => ({
  x: 300 + i * ((VB_W - 600) / Math.max(1, N - 1)),
  y: i % 2 === 0 ? 190 : 110,
}));
const ROUTE_D = WAYPOINTS.reduce((d, p, i) => {
  if (i === 0) return `M ${p.x - 300} ${p.y + 40} C ${p.x - 160} ${p.y + 30}, ${p.x - 120} ${p.y}, ${p.x} ${p.y}`;
  const prev = WAYPOINTS[i - 1];
  const mid = (p.x - prev.x) / 2;
  return `${d} C ${prev.x + mid} ${prev.y}, ${p.x - mid} ${p.y}, ${p.x} ${p.y}`;
}, "") + ` C ${WAYPOINTS[N - 1].x + 140} ${WAYPOINTS[N - 1].y}, ${WAYPOINTS[N - 1].x + 200} ${WAYPOINTS[N - 1].y - 40}, ${VB_W} ${WAYPOINTS[N - 1].y - 50}`;

function RouteMap({ t, active }: { t: MotionValue<number>; active: number }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const drawnRef = useRef<SVGPathElement>(null);
  const markerRef = useRef<SVGGElement>(null);
  const geo = useRef<{ total: number; at: number[] } | null>(null);

  const place = useCallback((v: number) => {
    const path = pathRef.current;
    const g = geo.current;
    const track = trackRef.current;
    const svg = svgRef.current;
    if (!path || !g || !track || !svg) return;
    const k = Math.min(N - 1, Math.max(0, v));
    const lo = Math.floor(k);
    const hi = Math.min(N - 1, lo + 1);
    const len = g.at[lo] + (g.at[hi] - g.at[lo]) * (k - lo);
    const pt = path.getPointAtLength(len);
    const ahead = path.getPointAtLength(Math.min(g.total, len + 4));
    const angle = (Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI;
    drawnRef.current?.setAttribute("stroke-dashoffset", String(g.total - len));
    markerRef.current?.setAttribute("transform", `translate(${pt.x} ${pt.y}) rotate(${angle})`);
    // Camera pan: hold the ship under the copy column while the map slides by.
    const scale = svg.getBoundingClientRect().width / VB_W;
    const stageW = track.parentElement?.clientWidth ?? 0;
    track.style.transform = `translate3d(${stageW * 0.36 - pt.x * scale}px, 0, 0)`;
  }, []);

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const total = path.getTotalLength();
    // Find the length at each waypoint (x grows monotonically along the route).
    const at = WAYPOINTS.map((w) => {
      let a = 0;
      let b = total;
      for (let n = 0; n < 24; n++) {
        const m = (a + b) / 2;
        if (path.getPointAtLength(m).x < w.x) a = m;
        else b = m;
      }
      return (a + b) / 2;
    });
    geo.current = { total, at };
    drawnRef.current?.setAttribute("stroke-dasharray", String(total));
    place(t.get());
    const onResize = () => place(t.get());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [place, t]);

  useMotionValueEvent(t, "change", place);

  return (
    <div className={styles.routeBand} aria-hidden="true">
      <div ref={trackRef} className={styles.routeTrack}>
        <svg ref={svgRef} className={styles.routeSvg} viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="sr-drawn" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#e3bd78" stopOpacity="0.2" />
              <stop offset="0.5" stopColor="#e3bd78" stopOpacity="0.9" />
              <stop offset="1" stopColor="#f3d9a4" stopOpacity="1" />
            </linearGradient>
          </defs>
          <path ref={pathRef} d={ROUTE_D} className={styles.routeBase} />
          <path ref={drawnRef} d={ROUTE_D} className={styles.routeDrawn} stroke="url(#sr-drawn)" />
          {WAYPOINTS.map((w, i) => (
            <g key={i} transform={`translate(${w.x} ${w.y})`} className={styles.waypoint} data-on={i <= active || undefined}>
              <circle r="16" className={styles.wpHalo} />
              <circle r="5" className={styles.wpDot} />
              <text y={46} textAnchor="middle" className={styles.wpLabel}>
                {SPICE_ROUTE[i].era}
              </text>
            </g>
          ))}
          <g ref={markerRef} className={styles.marker}>
            <circle r="22" className={styles.markerRing} />
            {/* Compass star */}
            <path d="M0 -15 L3.4 -3.4 L15 0 L3.4 3.4 L0 15 L-3.4 3.4 L-15 0 L-3.4 -3.4 Z" className={styles.markerStar} />
            <circle r="2.6" className={styles.markerHub} />
          </g>
        </svg>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pinned desktop stage: one chapter's layers                          */
/* ------------------------------------------------------------------ */

function StageChapter({ chapter, i, t, active }: { chapter: RouteChapter; i: number; t: MotionValue<number>; active: boolean }) {
  const d = useTransform(t, (v) => v - i);

  // Far: era numeral drifts in from deep Z, then past.
  const numScale = useTransform(d, [-1, 0, 1], [0.62, 1, 1.5]);
  const numOpacity = useTransform(d, [-1, -0.25, 0.25, 0.9], [0, 1, 1, 0]);

  // Near: jars fly in from depth and past the camera. No blur and only a
  // modest overscale, so the photography always stays crisp.
  const visScale = useTransform(d, [-1, -0.18, 0.18, 1], [0.42, 1, 1, 1.45]);
  const visOpacity = useTransform(d, [-0.95, -0.3, 0.22, 0.62], [0, 1, 1, 0]);
  const visY = useTransform(d, [-1, 0, 1], ["6%", "0%", "-4%"]);

  // Nearest: ingredient pile moves fastest and exits off the lower edge.
  const ingScale = useTransform(d, [-1, -0.18, 0.18, 1], [0.3, 1, 1, 1.6]);
  const ingX = useTransform(d, [-1, 0, 1], ["-30%", "0%", "38%"]);
  const ingY = useTransform(d, [-1, 0, 1], ["-20%", "0%", "40%"]);
  const ingRot = useTransform(d, [-1, 0, 1], [-24, 0, 18]);
  const ingOpacity = useTransform(d, [-0.9, -0.3, 0.2, 0.6], [0, 1, 1, 0]);

  // Shadowed foreground pile: the nearest layer, dimmed rather than blurred.
  const fgScale = useTransform(d, [-1, 0, 1], [0.6, 1, 1.4]);
  const fgX = useTransform(d, [-1, 0, 1], ["40%", "0%", "-30%"]);
  const fgOpacity = useTransform(d, [-0.8, -0.2, 0.2, 0.6], [0, 0.6, 0.6, 0]);

  // Copy: a calm lift, no fly-through, so it stays readable.
  const copyOpacity = useTransform(d, [-0.62, -0.2, 0.2, 0.55], [0, 1, 1, 0]);
  const copyY = useTransform(d, [-0.62, -0.2, 0.2, 0.55], [56, 0, 0, -48]);

  const spice = primarySpice(chapter);
  const jars = chapter.spices.slice(0, 3);
  const fgSrc = chapter.ingredient?.replace("_left", "_right");

  return (
    <div className={styles.chapter} data-active={active || undefined} inert={!active}>
      <motion.div className={styles.numeral} style={{ scale: numScale, opacity: numOpacity }} aria-hidden="true">
        {numeralOf(chapter, i)}
      </motion.div>

      <motion.div className={styles.visual} style={{ scale: visScale, opacity: visOpacity, y: visY }}>
        <div className={styles.jars} data-count={jars.length}>
          {jars.map((id, j) => {
            const s = SPICE_BY_ID[id];
            return (
              <div key={id} className={styles.jar} data-slot={j}>
                <Image
                  src={spiceImg.jar(id)}
                  alt={s ? `${s.name} glass jar` : ""}
                  width={428}
                  height={720}
                  unoptimized
                  sizes="(min-width: 1024px) 22vw, 40vw"
                />
              </div>
            );
          })}
          <span className={styles.floorGlow} aria-hidden="true" />
        </div>
      </motion.div>

      {chapter.ingredient && (
        <motion.div
          className={styles.ingredient}
          style={{ scale: ingScale, x: ingX, y: ingY, rotate: ingRot, opacity: ingOpacity }}
          aria-hidden="true"
        >
          <Image src={chapter.ingredient} alt="" width={560} height={560} sizes="(min-width: 1024px) 26vw, 50vw" />
        </motion.div>
      )}
      {fgSrc && (
        <motion.div className={styles.foreground} style={{ scale: fgScale, x: fgX, opacity: fgOpacity }} aria-hidden="true">
          <Image src={fgSrc} alt="" width={560} height={560} sizes="30vw" />
        </motion.div>
      )}

      <motion.div className={styles.copy} style={{ opacity: copyOpacity, y: copyY }}>
        <h3 className={styles.title}>{chapter.title}</h3>
        <p className={styles.body}>
          <span className={styles.era}>{chapter.era}.</span> {chapter.body}
        </p>
        {spice && (
          <Link href={`/shop/${spice.slug}`} className={styles.shop}>
            <span>Shop {spice.name}</span>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </Link>
        )}
      </motion.div>
    </div>
  );
}

function Tone({ chapterKey, i, t }: { chapterKey: string; i: number; t: MotionValue<number> }) {
  const opacity = useTransform(t, [i - 1, i - 0.3, i + 0.3, i + 1], [0, 1, 1, 0]);
  const tone = toneOf(chapterKey);
  return (
    <motion.div
      className={styles.tone}
      style={{ opacity, "--tone-base": tone.base, "--tone-glow": tone.glow } as unknown as CSSProperties}
      aria-hidden="true"
    />
  );
}

function PinnedStage() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ["start start", "end end"] });
  const raw = useTransform(scrollYProgress, [HOLD, 1 - HOLD], [0, N - 1]);
  const t = useSpring(raw, { stiffness: 140, damping: 32, mass: 0.6 });
  const [active, setActive] = useState(0);
  useMotionValueEvent(t, "change", (v) => setActive(Math.min(N - 1, Math.max(0, Math.round(v)))));
  const railFill = useTransform(t, [0, N - 1], [0, 1]);

  const jumpTo = (i: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    const span = el.offsetHeight - window.innerHeight;
    const p = HOLD + (i / (N - 1)) * (1 - 2 * HOLD);
    smoothScrollTo(top + span * p + 2);
  };

  return (
    <div ref={wrapRef} className={styles.pin} style={{ "--n": N } as CSSProperties}>
      <div className={styles.stage}>
        {SPICE_ROUTE.map((c, i) => (
          <Tone key={c.key} chapterKey={c.key} i={i} t={t} />
        ))}
        <div className={styles.vignette} aria-hidden="true" />

        <RouteMap t={t} active={active} />

        {SPICE_ROUTE.map((c, i) => (
          <StageChapter key={c.key} chapter={c} i={i} t={t} active={i === active} />
        ))}

        <nav className={styles.rail} aria-label="Spice route chapters">
          <p className={styles.counter}>
            <span className={styles.counterNow}>{String(active + 1).padStart(2, "0")}</span>
            <span className={styles.counterOf}>/ {String(N).padStart(2, "0")}</span>
          </p>
          <div className={styles.railTrack} aria-hidden="true">
            <motion.span className={styles.railFill} style={{ scaleY: railFill }} />
          </div>
          <ol>
            {SPICE_ROUTE.map((c, i) => (
              <li key={c.key}>
                <button
                  type="button"
                  className={styles.railItem}
                  data-active={i === active || undefined}
                  aria-current={i === active ? "step" : undefined}
                  onClick={() => jumpTo(i)}
                >
                  <span className={styles.railNum}>{ROMAN[i]}</span>
                  <span className={styles.railEra}>{c.era}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile and reduced-motion: a vertical sequence of layered panels    */
/* ------------------------------------------------------------------ */

function PanelList() {
  const listRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 70%", "end 70%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <div ref={listRef} className={styles.panels}>
      <span className={styles.panelLine} aria-hidden="true">
        <motion.span className={styles.panelLineFill} style={{ scaleY: fill }} />
      </span>
      <ol className={styles.panelList}>
      {SPICE_ROUTE.map((c, i) => {
        const spice = primarySpice(c);
        const tone = toneOf(c.key);
        const jars = c.spices.slice(0, 3);
        const fgSrc = c.ingredient?.replace("_left", "_right");
        return (
          <li
            key={c.key}
            className={styles.panel}
            style={{ "--tone-base": tone.base, "--tone-glow": tone.glow } as unknown as CSSProperties}
          >
            <span className={styles.panelPin} aria-hidden="true" />
            <div className={styles.panelArt}>
              <Parallax speed={-50} scale={0.12} className={styles.panelNumeral} aria-hidden>
                {numeralOf(c, i)}
              </Parallax>
              <Parallax speed={36} className={styles.panelJars}>
                <div className={styles.jars} data-count={jars.length}>
                  {jars.map((id, j) => {
                    const s = SPICE_BY_ID[id];
                    return (
                      <div key={id} className={styles.jar} data-slot={j}>
                        <Image
                          src={spiceImg.jar(id)}
                          alt={s ? `${s.name} glass jar` : ""}
                          width={428}
                          height={720}
                          unoptimized
                          sizes="40vw"
                        />
                      </div>
                    );
                  })}
                  <span className={styles.floorGlow} aria-hidden="true" />
                </div>
              </Parallax>
              {c.ingredient && (
                <Parallax speed={110} rotate={14} className={styles.panelIngredient} aria-hidden>
                  <Image src={c.ingredient} alt="" width={560} height={560} sizes="50vw" />
                </Parallax>
              )}
              {fgSrc && (
                <Parallax speed={170} rotate={-10} x={-20} className={styles.panelForeground} aria-hidden>
                  <Image src={fgSrc} alt="" width={560} height={560} sizes="40vw" />
                </Parallax>
              )}
            </div>
            <div className={styles.panelCopy}>
              <h3 className={styles.title}>{c.title}</h3>
              <p className={styles.body}>
                <span className={styles.era}>{c.era}.</span> {c.body}
              </p>
              {spice && (
                <Link href={`/shop/${spice.slug}`} className={styles.shop}>
                  <span>Shop {spice.name}</span>
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                    <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </Link>
              )}
            </div>
          </li>
        );
      })}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

/**
 * "The Spice Route": a five-chapter history of Indian spices told as a
 * scroll-driven fly-through. Desktop pins a layered stage (era numeral, voyage
 * map, jars, ingredient piles, copy) and moves the camera forward through each
 * chapter; small screens and reduced motion get stacked parallax panels.
 */
export default function SpiceRoute({ className }: { className?: string }) {
  return (
    <section id="spice-route" aria-labelledby="spice-route-title" className={`${styles.section} ${className ?? ""}`}>
      <header className={`site-container ${styles.intro}`}>
        <h2 id="spice-route-title" className={`section-title ${styles.heading}`}>
          The Spice <em>Route</em>
        </h2>
        <p className={styles.lead}>
          Five chapters, from the pepper ports of the Malabar coast to the jar on your shelf. Scroll to sail.
        </p>
      </header>

      <div className={styles.desktopOnly}>
        <PinnedStage />
      </div>
      <div className={styles.stackedOnly}>
        <PanelList />
      </div>
    </section>
  );
}
