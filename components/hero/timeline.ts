/**
 * Shared choreography for the hero: the DOM layers (jars, copy) and the WebGL
 * spice cloud read the same eased segment, so the powder bursts exactly as the
 * jar turns away and settles exactly as the next one arrives.
 */
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smootherstep = (x: number) => {
  const t = clamp01(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const easeInOutSine = (x: number) => -(Math.cos(Math.PI * clamp01(x)) - 1) / 2;

/** Where the scroll is between two spices: `from` → `to`, with `t` eased 0…1.
    Each spice rests for a short dwell at both ends of its segment. */
export function heroSegment(value: number, last: number) {
  const from = Math.max(0, Math.min(last, Math.floor(value)));
  if (from >= last) return { from: last, to: last, t: 0 };
  const t = smootherstep((value - from - 0.1) / 0.8);
  return { from, to: from + 1, t };
}

/** Powder burst strength over a transition: a quick, weighty blow outward,
    then a long, slow settle. 0 at rest. */
export function burstOf(t: number) {
  if (t <= 0 || t >= 1) return 0;
  return t < 0.36 ? easeOutCubic(t / 0.36) : 1 - easeInOutSine((t - 0.36) / 0.64);
}

/** Blend two #rrggbb colours. */
export function blendHex(from: string, to: string, t: number) {
  const channels = [1, 3, 5].map(offset => {
    const a = parseInt(from.slice(offset, offset + 2), 16);
    return Math.round(a + (parseInt(to.slice(offset, offset + 2), 16) - a) * t);
  });
  return `rgb(${channels.join(",")})`;
}
