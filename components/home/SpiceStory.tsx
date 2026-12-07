"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ABOUT, BRAND, spiceImg } from "@/data/spices";
import { split, textOf } from "@/components/motion/SplitReveal";
import styles from "./SpiceStory.module.css";
import Sparkles from "@/components/motion/Sparkles";

gsap.registerPlugin(ScrollTrigger, useGSAP);
// Phones: don't re-measure when the address bar shows or hides mid-scroll.
ScrollTrigger.config({ ignoreMobileResize: true });

/* ---------- The spice route: a hand-drawn line with the journey's stops ---------- */
// The line ends exactly on the last stop (Pack); the width leaves room for its label.
const ROUTE_W = 1540;
const ROUTE_H = 260;
// Each stop carries a small photo of that step, revealed as the line reaches it.
type Point = { x: number; y: number; stop?: { name: string; note: string; img: string; alt: string } };
const ROUTE: Point[] = [
  { x: 0, y: 228 },
  { x: 150, y: 176, stop: { name: "Source", note: "Selected at origin", img: spiceImg.plate("source"), alt: "Whole spices at source" } },
  { x: 262, y: 206 },
  { x: 380, y: 162, stop: { name: "Clean", note: "Sorted and sieved", img: spiceImg.plate("clean"), alt: "Seeds being sieved clean" } },
  { x: 470, y: 192 },
  { x: 600, y: 150, stop: { name: "Dry", note: "Right moisture", img: spiceImg.plate("dry"), alt: "Red chillies drying" } },
  { x: 800, y: 150 }, // the crest sits here
  { x: 900, y: 186 },
  { x: 1010, y: 150, stop: { name: "Grind", note: "Freshly milled", img: spiceImg.plate("grind"), alt: "Freshly ground spice in a bowl" } },
  { x: 1120, y: 200 },
  { x: 1240, y: 140, stop: { name: "Test", note: "Every batch checked", img: spiceImg.plate("test"), alt: "Spice samples in test tubes" } },
  { x: 1330, y: 232 },
  { x: 1450, y: 160, stop: { name: "Pack", note: "Jar · pouch · box", img: spiceImg.plate("pack"), alt: "Spices sealed in Monarch Flavor jars" } },
];
// A smooth curve through every point (Catmull-Rom converted to cubic Béziers).
const curve = (points: Point[]) => points.reduce((path, p, i, all) => {
  if (i === 0) return `M${p.x},${p.y}`;
  const p0 = all[i - 2] ?? all[i - 1];
  const p1 = all[i - 1];
  const p3 = all[i + 1] ?? p;
  const c1 = { x: p1.x + (p.x - p0.x) / 6, y: p1.y + (p.y - p0.y) / 6 };
  const c2 = { x: p.x - (p3.x - p1.x) / 6, y: p.y - (p3.y - p1.y) / 6 };
  return `${path} C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p.x},${p.y}`;
}, "");
const ROUTE_PATH = curve(ROUTE);
const CREST = { x: 800, y: 150 };

// Phones and portrait tablets: the same route turned to run down the screen,
// the wave kept near the left so every label fits beside its stop.
const VROUTE_W = 400;
const VROUTE_H = 1500;
// A gentler wave than the sideways route, so the line never crosses a label.
const turn = (p: { x: number; y: number }) => ({ x: 90 + (p.y - 140) * 0.7, y: p.x + 20 });
const VROUTE: Point[] = ROUTE.map(p => ({ ...turn(p), stop: p.stop }));
const VROUTE_PATH = curve(VROUTE);
const VCREST = turn(CREST);
const pct = (value: number, of: number) => `${((value / of) * 100).toFixed(3)}%`;

/**
 * Measures the route as it is drawn on screen. The SVG stretches to fit
 * (preserveAspectRatio="none") and keeps a constant stroke width
 * (non-scaling-stroke), so the browser measures dashes in screen pixels, not
 * in the path's own units. The draw-on animation must use the same pixels or
 * the line stops short of the end on wider screens.
 */
function measureRoute(path: SVGPathElement, axis: "x" | "y" = "x") {
  const svg = path.ownerSVGElement!;
  const box = svg.getBoundingClientRect();
  const view = svg.viewBox.baseVal;
  const sx = box.width / view.width;
  const sy = box.height / view.height;
  const total = path.getTotalLength();
  const samples = 320;
  const marks: { along: number; at: number }[] = [];
  let length = 0;
  let previous = path.getPointAtLength(0);
  marks.push({ along: previous[axis], at: 0 });
  for (let i = 1; i <= samples; i++) {
    const point = path.getPointAtLength((total * i) / samples);
    length += Math.hypot((point.x - previous.x) * sx, (point.y - previous.y) * sy);
    marks.push({ along: point[axis], at: length });
    previous = point;
  }
  return {
    /** On-screen length, with a pixel to spare so no sliver is left undrawn. */
    length: Math.ceil(length) + 2,
    /** Share of the drawing done when the line reaches a position along its axis. */
    reachedAt: (value: number) => (marks.find(mark => mark.along >= value)?.at ?? length) / length,
  };
}

/** Text whose letters the story reveals; screen readers get the plain text. */
function Letters({ as: Tag = "span", className, children }: { as?: "h2" | "h3" | "p" | "span"; className?: string; children: ReactNode }) {
  return (
    <Tag className={className} data-letters>
      <span className="sr-only">{textOf(children)}</span>
      <span aria-hidden="true">{split(children)}</span>
    </Tag>
  );
}

/**
 * "Our story", told sideways. On every screen size the section pins and
 * vertical scrolling glides the panels horizontally (GSAP ScrollTrigger,
 * smoothed by Lenis): letters blur into place, words drift in at different
 * speeds, cut-out spices float past in parallax, the photo opens up, and the
 * spice route draws itself stop by stop. Phones get a portrait layout of the
 * same panels. With reduced motion it is a plain vertical story.
 */
export default function SpiceStory() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const track = section.querySelector<HTMLElement>("[data-track]")!;
      const media = gsap.matchMedia();

      media.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          // Phones and portrait tablets (tall screens) use the portrait layout.
          phone: "(max-width: 767px), (max-width: 1180px) and (orientation: portrait)",
        },
        context => {
          const { motion, phone } = context.conditions as { motion: boolean; phone: boolean };
          // Reduced motion: the plain vertical story, with nothing animated.
          if (!motion) return;
          const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", section);
          const letterGroups = gsap.utils.toArray<HTMLElement>("[data-letters]", section);
          const hidden = { opacity: 0, filter: "blur(14px)", yPercent: 30, scaleY: 1.4, transformOrigin: "50% 100%" };
          const shown = { opacity: 1, filter: "blur(0px)", yPercent: 0, scaleY: 1, duration: 1.6, ease: "expo.out", clearProps: "filter,transform" };
          letterGroups.forEach(group => gsap.set(group.querySelectorAll("[data-char]"), hidden));
          const revealLetters = (group: HTMLElement, delay = 0) => {
            const chars = group.querySelectorAll("[data-char]");
            gsap.to(chars, { ...shown, delay, stagger: { amount: Math.min(1.2, chars.length * 0.03), from: "random" } });
          };

          /* ---- Every screen size: pin and travel sideways ---- */
          section.dataset.horizontal = "";
          const distance = () => track.scrollWidth - window.innerWidth;
          const travel = gsap.to(track, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              pin: true,
              start: "top top",
              end: () => `+=${distance()}`,
              scrub: 1.2, // the track eases after the wheel for a softer glide
              anticipatePin: 1,
              invalidateOnRefresh: true,
              // Declaring a priority makes ScrollTrigger refresh every trigger
              // in page order, so pins created earlier or later stay in sync.
              refreshPriority: 0,
            },
          });
          const inside = (trigger: Element, vars: ScrollTrigger.Vars = {}) => ({
            trigger,
            containerAnimation: travel,
            start: "left right",
            end: "right left",
            invalidateOnRefresh: true, // re-measure viewport-based values after a resize
            ...vars,
          });

          // First panel: its letters gather as the section arrives.
          const [first] = panels;
          const firstPieces = first.querySelectorAll("[data-fade]");
          gsap.set(firstPieces, { opacity: 0, y: 30 });
          ScrollTrigger.create({
            trigger: section,
            start: "top 65%",
            once: true,
            onEnter: () => {
              first.querySelectorAll<HTMLElement>("[data-letters]").forEach((group, i) => revealLetters(group, i * 0.25));
              gsap.to(firstPieces, { opacity: 1, y: 0, duration: 1.5, ease: "expo.out", stagger: 0.15, delay: 0.5 });
            },
          });
          // Later panels: letters gather as each panel slides into view.
          panels.slice(1).forEach(panel => {
            const groups = panel.querySelectorAll<HTMLElement>("[data-letters]");
            const pieces = panel.querySelectorAll("[data-fade]");
            gsap.set(pieces, { opacity: 0, y: 30 });
            ScrollTrigger.create({
              ...inside(panel, { start: "left 72%" }),
              once: true,
              onEnter: () => {
                groups.forEach((group, i) => revealLetters(group, i * 0.2));
                gsap.to(pieces, { opacity: 1, y: 0, duration: 1.5, ease: "expo.out", stagger: 0.15, delay: 0.3 });
              },
            });
          });

          // Cut-out spices drift past at their own depth (parallax).
          gsap.utils.toArray<HTMLElement>("[data-depth]", section).forEach(item => {
            const depth = Number(item.dataset.depth);
            const panel = item.closest("[data-panel]")!;
            gsap.fromTo(item,
              { x: () => window.innerWidth * 0.22 * depth, rotation: -6 * depth },
              { x: () => -window.innerWidth * 0.22 * depth, rotation: 6 * depth, ease: "none", scrollTrigger: inside(panel, { scrub: true }) },
            );
          });

          // Giant words slide in at different speeds and settle into a stack.
          gsap.utils.toArray<HTMLElement>("[data-word]", section).forEach((word, i) => {
            gsap.fromTo(word, { x: () => window.innerWidth * (0.16 + i * 0.12) }, {
              x: 0, ease: "none",
              scrollTrigger: inside(word.closest("[data-panel]")!, { end: "left 15%", scrub: true }),
            });
          });

          // The photo opens from its right edge while the image inside drifts.
          const frame = section.querySelector<HTMLElement>("[data-photo]");
          if (frame) {
            const panel = frame.closest("[data-panel]")!;
            gsap.fromTo(frame, { clipPath: "inset(0% 0% 0% 100%)" }, {
              clipPath: "inset(0% 0% 0% 0%)", ease: "none",
              scrollTrigger: inside(panel, { end: "left 25%", scrub: true }),
            });
            gsap.fromTo(frame.querySelector("img"), { scale: 1.3, xPercent: -8 }, {
              scale: 1, xPercent: 8, ease: "none", scrollTrigger: inside(panel, { scrub: true }),
            });
          }

          // The ring of words on the round button turns as the story moves.
          const ring = section.querySelector("[data-ring]");
          if (ring) gsap.to(ring, { rotation: 240, ease: "none", scrollTrigger: inside(ring.closest("[data-panel]")!, { scrub: true }) });

          // Phones: the route panel is several screens wide, so its title stays
          // on screen while the rest of the panel slides past (it moves against
          // the track by exactly the panel's extra width), until the end.
          const routeTitle = section.querySelector<HTMLElement>("[data-route-title]");
          if (phone && routeTitle) {
            const routePanel = routeTitle.closest<HTMLElement>("[data-panel]")!;
            gsap.fromTo(routeTitle, { x: 0 }, {
              x: () => routePanel.offsetWidth - window.innerWidth,
              ease: "none",
              scrollTrigger: inside(routePanel, { start: "left left", end: "right right", scrub: true }),
            });
          }

          // The spice route draws itself and each stop appears exactly as the
          // line reaches it. The drawing finishes a little before the section
          // unpins, so the complete route is always seen.
          const path = section.querySelector<SVGPathElement>("[data-route]");
          if (path) {
            const { reachedAt } = measureRoute(path);
            const route = gsap.timeline({
              // Phones: the route is wider than the screen, so the line draws as
              // it slides into view and completes just before the section unpins.
              // Larger screens: the whole route is in view, so it draws sooner.
              scrollTrigger: inside(path.closest("[data-panel]")!, { start: "left 75%", end: phone ? "right 108%" : "center 62%", scrub: 1 }),
            });
            // Lengths are re-measured on every refresh (e.g. after a resize).
            route.fromTo(path,
              { strokeDasharray: () => measureRoute(path).length, strokeDashoffset: () => measureRoute(path).length },
              { strokeDashoffset: 0, duration: 1, ease: "none" }, 0);
            gsap.utils.toArray<HTMLElement>("[data-stop]", section).forEach(stop => {
              // Starts fading in just as the line arrives (the last stop lands with the line's end).
              const at = Math.max(0, reachedAt(Number(stop.dataset.x)) - 0.02);
              route.fromTo(stop, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.04, ease: "power2.out" }, at);
              // The stop's photo opens out of a dot with a small twist, the image settling inside.
              const thumb = stop.querySelector<HTMLElement>("[data-thumb]");
              if (thumb) {
                route.fromTo(thumb, { clipPath: "circle(0% at 50% 50%)", scale: 0.5, rotation: -18 }, { clipPath: "circle(100% at 50% 50%)", scale: 1, rotation: 0, duration: 0.07, ease: "back.out(1.6)" }, at + 0.01);
                route.fromTo(thumb.querySelector("img"), { scale: 1.45 }, { scale: 1, duration: 0.09, ease: "power2.out" }, at + 0.01);
              }
            });
          }

          return () => {
            delete section.dataset.horizontal;
          };
        },
      );
      return () => media.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="our-story" className={styles.story} aria-label={`The ${BRAND.name} story`}>
      <Sparkles tone="light" density={0.22} />
      <div data-track className={styles.track}>
        {/* 1 · Concept */}
        <div data-panel className={`${styles.panel} ${styles.concept}`}>
          <Image data-depth="0.6" src={spiceImg.ingredient("m02", "left")} alt="" width={520} height={520} sizes="(min-width: 1024px) 22vw, 32vw" className={`${styles.decor} ${styles.decorTopLeft} spice-sway`} />
          <Image data-depth="1" src={spiceImg.ingredient("m05", "left")} alt="" width={520} height={520} sizes="(min-width: 1024px) 24vw, 36vw" className={`${styles.decor} ${styles.decorBottomRight} spice-drift`} style={{ animationDelay: "-3s" }} />
          <p data-fade className={styles.eyebrow}>Our story</p>
          <Letters as="h2" className={styles.statement}>{ABOUT.headline}</Letters>
          <p data-fade className={styles.body}>{ABOUT.story[0]}</p>
          <Image data-fade src={BRAND.crest} alt="" width={420} height={243} className={styles.mark} />
        </div>

        {/* 2 · Giant words */}
        <div data-panel className={`${styles.panel} ${styles.words}`}>
          <Letters as="p" className={styles.sideLabel}>Bharat</Letters>
          <p className={styles.bigWords} aria-label="Regal heritage, organic purity">
            <span data-word className={styles.word}>Regal</span>
            <span data-word className={`${styles.word} ${styles.wordIndent}`}>Heritage</span>
            <span data-word className={`${styles.word} ${styles.wordIndentMore}`}>&amp; Organic</span>
          </p>
          <Image data-depth="0.7" src={spiceImg.ingredient("m01", "left")} alt="" width={620} height={620} sizes="(min-width: 1024px) 24vw, 42vw" className={`${styles.decor} ${styles.decorFloor} spice-bob`} />
        </div>

        {/* 3 · Photo */}
        <div data-panel className={`${styles.panel} ${styles.photoPanel}`}>
          <div data-photo className={styles.photo}>
            <Image src="/spices/plates/journey-source.webp" alt="Whole turmeric, chillies, cinnamon, star anise and cardamom laid out at source" fill sizes="(min-width: 1024px) 34vw, (min-width: 640px) 560px, 100vw" className={styles.photoImage} />
          </div>
          <div className={styles.caption}>
            <Letters as="h3" className={styles.captionTitle}>From source to sealed jar</Letters>
            <p data-fade className={styles.body}>{ABOUT.story[2]}</p>
          </div>
          <Link href="/shop" className={styles.circle} data-fade>
            <svg data-ring className={styles.ring} viewBox="0 0 200 200" aria-hidden="true">
              <defs><path id="mf-story-ring" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" /></defs>
              <text><textPath href="#mf-story-ring" textLength="510">PURE · AROMATIC · NATURAL · MONARCH FLAVOR · </textPath></text>
            </svg>
            <span className={styles.circleLabel}>Explore<br />the spices</span>
          </Link>
        </div>

        {/* 4 · The spice route */}
        <div data-panel className={`${styles.panel} ${styles.routePanel}`}>
          <Image data-depth="0.8" src={spiceImg.ingredient("w06", "left")} alt="" width={520} height={520} sizes="(min-width: 1024px) 20vw, 32vw" className={`${styles.decor} ${styles.decorTopRight} spice-sway`} style={{ animationDelay: "-2s", animationDuration: "6.5s" }} />
          <h3 data-route-title className={styles.routeTitle}>
            <Letters className={styles.routeLine}>The taste of Bharat</Letters>
            <Letters className={styles.routeScript}>yours</Letters>
            <Letters className={styles.routeLine}>In every kitchen</Letters>
          </h3>
          <div className={styles.routeScroller}>
          <div className={styles.route}>
            <svg viewBox={`0 0 ${ROUTE_W} ${ROUTE_H}`} preserveAspectRatio="none" className={styles.routeSvg} aria-hidden="true">
              <path data-route d={ROUTE_PATH} vectorEffect="non-scaling-stroke" />
            </svg>
            <ol className={styles.stops} aria-label="From source to your kitchen">
              {ROUTE.filter(point => point.stop).map(point => (
                <li key={point.stop!.name} data-stop data-x={point.x} className={styles.stop} style={{ left: pct(point.x, ROUTE_W), top: pct(point.y, ROUTE_H) }}>
                  <span className={styles.stopLabel}>
                    <span data-thumb className={styles.thumb}>
                      <Image src={point.stop!.img} alt={point.stop!.alt} fill sizes="80px" className={styles.thumbImg} />
                    </span>
                    <span className={styles.stopName}>{point.stop!.name}</span>
                    <span className={styles.stopNote}>{point.stop!.note}</span>
                  </span>
                  <span className={styles.dot} aria-hidden="true" />
                </li>
              ))}
            </ol>
            <span data-stop data-x={CREST.x} className={styles.stop} style={{ left: pct(CREST.x, ROUTE_W), top: pct(CREST.y, ROUTE_H) }} aria-hidden="true">
              <Image src={BRAND.crest} alt="" width={420} height={243} className={styles.routeMark} />
            </span>
          </div>
          </div>

          {/* Phones and portrait tablets: the same route, running down the screen */}
          <div className={styles.vroute}>
            <svg viewBox={`0 0 ${VROUTE_W} ${VROUTE_H}`} preserveAspectRatio="none" className={styles.routeSvg} aria-hidden="true">
              <path data-vroute d={VROUTE_PATH} vectorEffect="non-scaling-stroke" />
            </svg>
            <ol className={styles.stops} aria-label="From source to your kitchen">
              {VROUTE.filter(point => point.stop).map(point => (
                <li key={point.stop!.name} data-vstop data-y={point.y} className={styles.stop} style={{ left: pct(point.x, VROUTE_W), top: pct(point.y, VROUTE_H) }}>
                  <span className={styles.vstopLabel}>
                    <span className={styles.thumb}>
                      <Image src={point.stop!.img} alt={point.stop!.alt} fill sizes="56px" className={styles.thumbImg} />
                    </span>
                    <span className={styles.vstopText}>
                      <span className={styles.stopName}>{point.stop!.name}</span>
                      <span className={styles.stopNote}>{point.stop!.note}</span>
                    </span>
                  </span>
                  <span className={styles.dot} aria-hidden="true" />
                </li>
              ))}
            </ol>
            <span data-vstop data-y={VCREST.y} className={styles.stop} style={{ left: pct(VCREST.x, VROUTE_W), top: pct(VCREST.y, VROUTE_H) }} aria-hidden="true">
              <Image src={BRAND.crest} alt="" width={420} height={243} className={styles.routeMark} />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
