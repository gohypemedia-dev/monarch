import type { MouseEvent as ReactMouseEvent } from "react";

// Load the exact animation versions used by the reference. Content remains visible
// if a CDN is unavailable; no animation dependency is needed for rendering.
type Tween = { kill: () => void; scrollTrigger?: { start: number; end: number } };
type Media = { add: (query: string, setup: () => (() => void)) => void; revert: () => void };
export type LenisInstance = {
  on: (event: string, callback: () => void) => void;
  raf: (time: number) => void;
  destroy: () => void;
  stop: () => void;
  start: () => void;
  resize?: () => void;
  scrollTo: (target: number | HTMLElement, options?: Record<string, unknown>) => void;
};
export type AnimationLibraries = {
  gsap: {
    registerPlugin: (plugin: unknown) => void;
    matchMedia: () => Media;
    to: (target: object, options: Record<string, unknown>) => Tween;
    ticker: { add: (callback: (time: number) => void) => void; remove: (callback: (time: number) => void) => void; lagSmoothing: (value: number) => void };
  };
  ScrollTrigger: { update: () => void; refresh: () => void };
  Lenis: new (options: Record<string, unknown>) => LenisInstance;
};

let activeLenis: LenisInstance | null = null;
export function setActiveLenis(instance: LenisInstance | null) {
  activeLenis = instance;
}
export function getActiveLenis(): LenisInstance | null {
  return activeLenis;
}

/** Scroll smoothly via Lenis when active, falling back to native scrolling. */
export function smoothScrollTo(
  target: number | HTMLElement,
  options?: { offset?: number; immediate?: boolean },
) {
  if (typeof window === "undefined") return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const immediate = Boolean(options?.immediate || reduced);
  const offset = options?.offset ?? 0;

  if (activeLenis) {
    activeLenis.scrollTo(target, { offset, immediate });
    return;
  }

  const top =
    typeof target === "number"
      ? target + offset
      : window.scrollY + target.getBoundingClientRect().top + offset;
  window.scrollTo({ top, left: 0, behavior: immediate ? "instant" : "smooth" });
}

/**
 * Logo links: already on the home page, a click would do nothing (same URL),
 * so glide back to the top and drop any #section from the address instead.
 * Elsewhere the link navigates home as usual; modified clicks open new tabs.
 */
export function homeLinkClick(event: ReactMouseEvent<HTMLAnchorElement>) {
  if (window.location.pathname !== "/") return;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (window.location.hash) window.history.replaceState(window.history.state, "", "/");
  smoothScrollTo(0);
}

/* ---------- Page-ready signal from the first-load preloader ---------- */
type ReadyWindow = Window & { __mfReady?: boolean };

/** Called by the preloader as it starts to fade out. */
export function markPageReady() {
  (window as ReadyWindow).__mfReady = true;
  window.dispatchEvent(new Event("mf:ready"));
}

/** Resolves once the preloader is lifting, or straight away if none is showing,
    so entrance animations play where visitors can see them. */
export function whenPageReady(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if ((window as ReadyWindow).__mfReady || !document.querySelector("[data-preloader]")) return Promise.resolve();
  return new Promise(resolve => window.addEventListener("mf:ready", () => resolve(), { once: true }));
}

const loads = new Map<string, Promise<void>>();
function script(src: string) {
  if (!loads.has(src)) {
    loads.set(src, new Promise<void>((resolve, reject) => {
      const element = document.createElement("script");
      element.src = src;
      element.async = true;
      const timeout = window.setTimeout(() => reject(new Error("Animation CDN timed out")), 12000);
      element.onload = () => { clearTimeout(timeout); resolve(); };
      element.onerror = () => { clearTimeout(timeout); reject(new Error("Animation CDN unavailable")); };
      document.head.appendChild(element);
    }));
  }
  return loads.get(src)!;
}

export async function loadHeroMotion(): Promise<AnimationLibraries> {
  await script("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js");
  await Promise.all([
    script("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"),
    script("https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"),
  ]);
  const libraries = window as unknown as AnimationLibraries;
  if (!libraries.gsap || !libraries.ScrollTrigger || !libraries.Lenis) throw new Error("Animation libraries unavailable");
  return libraries;
}
