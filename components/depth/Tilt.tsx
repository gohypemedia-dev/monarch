"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";

type TiltProps = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Maximum tilt in degrees. */
  max?: number;
  /** Show a soft light sheen that follows the pointer. */
  glare?: boolean;
  /** Perspective distance in px. Smaller = stronger 3D. */
  perspective?: number;
};

/**
 * Pointer-driven 3D tilt. Children given `data-depth` plus a `--depth` style
 * (e.g. `<img data-depth style={{ "--depth": "40px" }} />`) are pushed forward
 * on the Z axis by that amount (negative pushes back), so layered
 * artwork separates in real 3D as the card turns. Mouse/pen only; touch and
 * reduced-motion users get the flat layout.
 *
 * Styling hooks: the element exposes --tilt-x / --tilt-y (deg) and
 * --glare-x / --glare-y (%) for custom effects.
 */
export default function Tilt({ children, className = "", style, max = 10, glare = true, perspective = 1100 }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const allowed = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;

  const set = (rx: number, ry: number, gx: number, gy: number, active: boolean) => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty("--tilt-x", `${rx.toFixed(2)}deg`);
      el.style.setProperty("--tilt-y", `${ry.toFixed(2)}deg`);
      el.style.setProperty("--glare-x", `${gx.toFixed(1)}%`);
      el.style.setProperty("--glare-y", `${gy.toFixed(1)}%`);
      el.dataset.tilting = active ? "true" : "false";
    });
  };

  return (
    <div
      ref={ref}
      className={`mf-tilt ${className}`}
      style={{ ...style, "--tilt-perspective": `${perspective}px` } as CSSProperties}
      onPointerMove={event => {
        if (event.pointerType === "touch" || !allowed()) return;
        const b = event.currentTarget.getBoundingClientRect();
        const px = (event.clientX - b.left) / b.width;
        const py = (event.clientY - b.top) / b.height;
        set((0.5 - py) * max * 2, (px - 0.5) * max * 2, px * 100, py * 100, true);
      }}
      onPointerLeave={() => set(0, 0, 50, 50, false)}
    >
      <div className="mf-tilt__inner">
        {children}
        {glare && <span className="mf-tilt__glare" aria-hidden="true" />}
      </div>
    </div>
  );
}
