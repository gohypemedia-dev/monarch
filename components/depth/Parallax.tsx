"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

type ParallaxProps = {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /**
   * How far the layer travels while its box crosses the viewport, in px.
   * Positive values drift up (closer to the camera, moves faster than the page);
   * negative values lag behind (further away). 0 = moves with the page.
   */
  speed?: number;
  /** Optional rotation (deg) applied across the same scroll range. */
  rotate?: number;
  /** Optional scale delta across the range, e.g. 0.15 grows 1 → 1.15. */
  scale?: number;
  /** Fade in at the start and out at the end of the range. */
  fade?: boolean;
  /** Horizontal drift in px across the range. */
  x?: number;
  "aria-hidden"?: boolean;
};

/**
 * A scroll-linked depth layer. Wrap any element to move it at its own speed
 * while the section scrolls past, which gives stacked layers real depth.
 * Transform-only (GPU), sprung for a soft, weighted feel; static under
 * reduced motion.
 */
export default function Parallax({ children, className, style, speed = 80, rotate = 0, scale = 0, x = 0, fade = false, ...rest }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const y = useTransform(p, [0, 1], [speed, -speed]);
  const tx = useTransform(p, [0, 1], [-x, x]);
  const r = useTransform(p, [0, 1], [-rotate / 2, rotate / 2]);
  const s = useTransform(p, [0, 1], [1, 1 + scale]);
  const o = useTransform(p, [0, 0.18, 0.82, 1], fade ? [0, 1, 1, 0] : [1, 1, 1, 1]);

  if (reduce) {
    return <div ref={ref} className={className} style={style} {...rest}>{children}</div>;
  }
  return (
    <motion.div ref={ref} className={className} style={{ ...style, y, x: tx, rotate: r, scale: s, opacity: o, willChange: "transform" }} {...rest}>
      {children}
    </motion.div>
  );
}
