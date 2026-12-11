"use client";

import { motion } from "framer-motion";
import type { FlavourProfile } from "@/data/spiceKnowledge";
import { PROFILE } from "./shared";
import styles from "./Radar.module.css";

const CX = 150;
const CY = 118;
const R = 78;
const SPRING = { type: "spring", duration: 0.95, bounce: 0.12 } as const;

const point = (k: number, v: number) => {
  const a = -Math.PI / 2 + (k / PROFILE.length) * Math.PI * 2;
  return [Math.round((CX + Math.cos(a) * R * (v / 5)) * 100) / 100, Math.round((CY + Math.sin(a) * R * (v / 5)) * 100) / 100] as const;
};
const ring = (v: number) => PROFILE.map((_, k) => point(k, v).map(n => n.toFixed(2)).join(" ")).join(" L ");

/** Five-axis taste radar; the shape morphs between spices. */
export default function Radar({ profile, light, deep, name }: { profile: FlavourProfile; light: string; deep: string; name: string }) {
  const pts = PROFILE.map(({ key }, k) => point(k, Math.max(profile[key], 0.25)));
  const d = `M ${pts.map(p => p.map(n => n.toFixed(2)).join(" ")).join(" L ")} Z`;
  const summary = PROFILE.map(({ key, label }) => `${label} ${profile[key]} of 5`).join(", ");

  return (
    <svg viewBox="0 0 300 240" className={styles.radar} role="img" aria-label={`${name} taste profile: ${summary}`}>
      {[1, 2, 3, 4, 5].map(v => (
        <path key={v} d={`M ${ring(v)} Z`} className={v === 5 ? styles.gridOuter : styles.grid} />
      ))}
      {PROFILE.map((_, k) => {
        const [x, y] = point(k, 5);
        return <line key={k} x1={CX} y1={CY} x2={x} y2={y} className={styles.axis} />;
      })}
      <motion.path
        initial={false}
        animate={{ d, fill: light, stroke: deep }}
        transition={{ d: SPRING, default: { duration: 0.8 } }}
        className={styles.shape}
      />
      {pts.map(([x, y], k) => (
        <motion.circle key={k} r={3.4} initial={false} animate={{ cx: x, cy: y, fill: deep }} transition={{ cx: SPRING, cy: SPRING, default: { duration: 0.8 } }} className={styles.dot} />
      ))}
      {PROFILE.map(({ key, label }, k) => {
        const [x, y] = point(k, 6.35);
        const anchor = Math.abs(x - CX) < 4 ? "middle" : x > CX ? "start" : "end";
        return (
          <text key={key} x={x} y={y} textAnchor={anchor} dominantBaseline="middle" className={styles.label}>
            {label}
            <tspan className={styles.value} dx="5">{profile[key]}</tspan>
          </text>
        );
      })}
    </svg>
  );
}
