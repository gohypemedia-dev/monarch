"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionStyle,
  type MotionValue,
} from "framer-motion";
import { spiceImg } from "@/data/spices";
import { ENTRIES, shortName, type Entry } from "./shared";
import styles from "./Turntable.module.css";

const N = ENTRIES.length;
const TAU = Math.PI * 2;
const wrap = (i: number) => ((i % N) + N) % N;
/** Rounded so server and client render identical style strings. */
const r4 = (v: number) => Math.round(v * 10000) / 10000;

/** Depth 1 = front of the ring, -1 = back. */
const depthAt = (j: number, r: number) => Math.cos(((j - r) / N) * TAU);
/** Apparent size along the ring: the front jar gets an extra lift so it reads as the hero. */
const scaleFor = (d: number) => 0.28 + 0.3 * ((d + 1) / 2) + 0.42 * Math.max(0, d) ** 10;

type Props = {
  index: number;
  onSelect: (index: number) => void;
  onInteract?: () => void;
};

/**
 * A brass masala-dabba platter with the atlas jars standing in a ring. The
 * jars are flat photographs, so they only ever move along the ellipse
 * (translate + scale, always upright); the plate underneath really turns.
 */
export default function Turntable({ index, onSelect, onInteract }: Props) {
  const rot = useMotionValue(index);
  const reduce = useReducedMotion();
  const control = useRef<AnimationPlaybackControls | null>(null);
  const drag = useRef<{ x: number; start: number; moved: boolean; jar: number | null; id: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const plateRotate = useTransform(rot, r => (r * 360) / N);

  // Turn the ring so the selected jar travels round to the front by the shortest way.
  useEffect(() => {
    const r = rot.get();
    const target = index + N * Math.round((r - index) / N);
    if (drag.current?.moved) return;
    control.current?.stop();
    if (reduce) {
      rot.set(target);
      return;
    }
    if (Math.abs(target - r) < 0.001) return;
    control.current = animate(rot, target, { type: "spring", duration: 0.95, bounce: 0.08 });
  }, [index, reduce, rot]);

  const spinTo = (target: number) => {
    control.current?.stop();
    if (reduce) rot.set(target);
    else control.current = animate(rot, target, { type: "spring", duration: 0.8, bounce: 0.08 });
    onSelect(wrap(target));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const jar = (event.target as HTMLElement).closest<HTMLElement>("[data-jar]");
    drag.current = { x: event.clientX, start: rot.get(), moved: false, jar: jar ? Number(jar.dataset.jar) : null, id: event.pointerId };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const dx = event.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      d.moved = true;
      onInteract?.();
      control.current?.stop();
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = "true";
    }
    const step = Math.max(120, (stage.current?.clientWidth ?? 800) * 0.16);
    rot.set(d.start - dx / step);
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== event.pointerId) return;
    delete event.currentTarget.dataset.dragging;
    if (d.moved) {
      const r = rot.get();
      const fling = Math.max(-2, Math.min(2, rot.getVelocity() * 0.18));
      spinTo(Math.round(r + fling));
    } else if (d.jar !== null && d.jar !== index) {
      onInteract?.();
      onSelect(d.jar);
    }
  };

  const { spice } = ENTRIES[index];
  const [light, deep] = spice.colors;

  return (
    <div
      ref={stage}
      className={styles.stage}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      role="img"
      aria-label={`${spice.name} in a Monarch Flavor glass jar, at the front of a brass platter of spices`}
    >
      {/* Warm spotlight in the selected spice's colour */}
      <AnimatePresence initial={false}>
        <motion.span
          key={spice.id}
          className={styles.spot}
          style={{ "--c": light, "--d": deep } as CSSProperties}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 1.1, ease: "easeOut" } }}
          exit={{ opacity: 0, transition: { duration: 1.1, ease: "easeIn" } }}
          aria-hidden="true"
        />
      </AnimatePresence>

      <div className={styles.origin} aria-hidden="true">
        <Platter rotate={plateRotate} />
        {ENTRIES.map((entry, j) => (
          <Jar key={entry.spice.id} entry={entry} j={j} rot={rot} active={j === index} />
        ))}
      </div>
    </div>
  );
}

/* ---------------- The brass platter ---------------- */

const COASTERS = Array.from({ length: N }, (_, j) => {
  const a = (j / N) * TAU;
  return { left: (50 + Math.sin(a) * 38.5).toFixed(2), top: (50 + Math.cos(a) * 38.5).toFixed(2) };
});

function Platter({ rotate }: { rotate: MotionValue<number> }) {
  return (
    <div className={styles.platter}>
      <span className={styles.plateShadow} />
      <span className={styles.plateSide} />
      <span className={styles.plateBand} />
      <div className={styles.plateTop}>
        <div className={styles.plateSpinWrap}>
          <motion.div className={styles.plateSpin} style={{ rotate }}>
            <span className={styles.lathe} />
            {COASTERS.map((c, j) => (
              <span key={j} className={styles.coaster} style={{ left: `${c.left}%`, top: `${c.top}%` }} />
            ))}
            <span className={styles.medallion}>
              <Image src="/spices/brand/crest.webp" alt="" width={420} height={243} sizes="200px" className={styles.crest} />
            </span>
          </motion.div>
        </div>
        <span className={styles.lip} />
        <span className={styles.sheen} />
      </div>
      <span className={styles.rim} />
    </div>
  );
}

/* ---------------- One jar on the ring ---------------- */

function Jar({ entry, j, rot, active }: { entry: Entry; j: number; rot: MotionValue<number>; active: boolean }) {
  const { spice } = entry;
  const src = spiceImg.jar(spice.id);
  const sin = useTransform(rot, r => r4(Math.sin(((j - r) / N) * TAU)));
  const cos = useTransform(rot, r => r4(depthAt(j, r)));
  const scale = useTransform(cos, d => r4(scaleFor(d)));
  const zIndex = useTransform(cos, d => Math.round(d * 100) + 200);
  const shade = useTransform(cos, d => r4(0.34 * ((1 - d) / 2) ** 1.1));

  return (
    <motion.div
      className={styles.jar}
      data-jar={j}
      data-active={active || undefined}
      title={shortName(spice)}
      style={{ "--sin": sin, "--cos": cos, "--s": scale, zIndex } as MotionStyle}
    >
      <span className={styles.jarShadow} />
      <span className={styles.jarBody}>
        <Image
          src={src}
          alt=""
          width={428}
          height={720}
          unoptimized
          draggable={false}
          sizes="(max-width: 640px) 160px, 300px"
          className={styles.jarImg}
        />
        <motion.span className={styles.jarShade} style={{ opacity: shade, maskImage: `url(${src})`, WebkitMaskImage: `url(${src})` }} />
      </span>
    </motion.div>
  );
}
