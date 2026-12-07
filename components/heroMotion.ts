import type { MouseEvent as ReactMouseEvent } from "react";

// Narrow views of GSAP, ScrollTrigger and Lenis used by the hero and smooth
// scrolling. Content remains visible if they fail to load.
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

/* ---------- Intro "opened" signal: the arch has started to open out ---------- */
type OpenWindow = Window & { __mfOpen?: boolean };

/** Called by the preloader as its arch window opens to full screen. */
export function markIntroOpen() {
  (window as OpenWindow).__mfOpen = true;
  window.dispatchEvent(new Event("mf:open"));
}

/** Resolves once the intro's arch is opening (the whole page is coming into
    view), or straight away if no intro is showing. Use it for entrances of
    things outside the centre of the hero. */
export function whenIntroOpen(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if ((window as OpenWindow).__mfOpen || !document.querySelector("[data-preloader]")) return Promise.resolve();
  return new Promise(resolve => window.addEventListener("mf:open", () => resolve(), { once: true }));
}

// GSAP, ScrollTrigger and Lenis come from npm. They are imported lazily so the
// first paint does not wait on them, and every caller shares one GSAP instance
// (the same one the intro and the scroll text reveals use).
let libraries: Promise<AnimationLibraries> | null = null;

export function loadHeroMotion(): Promise<AnimationLibraries> {
  libraries ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("lenis")]).then(
    ([gsapModule, scrollTriggerModule, lenisModule]) => {
      const { gsap } = gsapModule;
      const { ScrollTrigger } = scrollTriggerModule;
      gsap.registerPlugin(ScrollTrigger);
      return {
        gsap: gsap as unknown as AnimationLibraries["gsap"],
        ScrollTrigger: ScrollTrigger as unknown as AnimationLibraries["ScrollTrigger"],
        Lenis: lenisModule.default as unknown as AnimationLibraries["Lenis"],
      };
    },
  );
  return libraries;
}
