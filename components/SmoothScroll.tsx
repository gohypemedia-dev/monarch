"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { loadHeroMotion, setActiveLenis, whenIntroOpen, type LenisInstance } from "./heroMotion";

export default function SmoothScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<LenisInstance | null>(null);

  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");

    const setup = () => {
      dispose?.();
      dispose = undefined;
      lenisRef.current = null;
      setActiveLenis(null);
      if (preference.matches) return;

      loadHeroMotion()
        .then(({ Lenis, gsap, ScrollTrigger }) => {
          if (cancelled || preference.matches || dispose) return;
          gsap.registerPlugin(ScrollTrigger);
          // Lenis wants no lag smoothing, but only once the intro has opened:
          // until then the intro keeps it on so start-up stalls don't make it jump.
          whenIntroOpen().then(() => gsap.ticker.lagSmoothing(0));

          // A slightly quicker lerp keeps wheel scrolling smooth without feeling
          // like it lags behind the hand; scroll-scrubbed scenes add their own easing.
          const lenis = new Lenis({
            lerp: 0.1,
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 1.5,
            syncTouch: false,
            prevent: (node: HTMLElement) => {
              if (!node) return false;
              try {
                const tag = node.tagName?.toLowerCase();
                if (tag === "select" || tag === "option" || tag === "textarea" || tag === "input") {
                  return true;
                }
                if (
                  node.closest &&
                  Boolean(
                    node.closest(
                      "[data-lenis-prevent], select, option, textarea, [role='listbox'], [role='combobox'], [role='dialog'], [role='menu']",
                    ),
                  )
                ) {
                  return true;
                }
                let el: HTMLElement | null = node;
                while (el && el !== document.body && el !== document.documentElement) {
                  if (el.hasAttribute?.("data-lenis-prevent")) return true;
                  const style = window.getComputedStyle(el);
                  const oy = style.overflowY;
                  if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight) {
                    return true;
                  }
                  el = el.parentElement;
                }
              } catch {
                return false;
              }
              return false;
            },
          });

          lenisRef.current = lenis;
          setActiveLenis(lenis);
          lenis.on("scroll", ScrollTrigger.update);

          let locked = false;
          const tick = (time: number) => {
            const shouldLock =
              document.body.style.overflow === "hidden" ||
              Boolean(document.querySelector("[data-scroll-modal]"));
            if (shouldLock !== locked) {
              locked = shouldLock;
              if (locked) lenis.stop();
              else lenis.start();
            }
            lenis.raf(time * 1000);
          };

          const anchor = (event: MouseEvent) => {
            if (
              event.defaultPrevented ||
              event.button !== 0 ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey ||
              locked
            ) {
              return;
            }
            const link = (event.target as Element)?.closest<HTMLAnchorElement>("a[href]");
            if (!link || link.target || link.hasAttribute("download")) return;
            const url = new URL(link.href, window.location.href);
            if (
              url.origin !== location.origin ||
              url.pathname !== location.pathname ||
              url.search !== location.search ||
              !url.hash
            ) {
              return;
            }
            let id: string;
            try {
              id = decodeURIComponent(url.hash.slice(1));
            } catch {
              return;
            }
            const target = document.getElementById(id);
            if (!target) return;
            event.preventDefault();
            history.pushState(null, "", url.hash);
            lenis.scrollTo(window.scrollY + target.getBoundingClientRect().top - 100);
          };

          gsap.ticker.add(tick);
          document.addEventListener("click", anchor);
          ScrollTrigger.refresh();

          // Late-loading images and web fonts change section heights; re-measure
          // pinned scenes once they settle so pins start and end where they should.
          let refreshTimer = 0;
          const refreshLayout = () => {
            window.clearTimeout(refreshTimer);
            refreshTimer = window.setTimeout(() => {
              lenis.resize?.();
              ScrollTrigger.refresh();
            }, 120);
          };
          if (document.readyState !== "complete") window.addEventListener("load", refreshLayout, { once: true });
          document.fonts?.ready.then(refreshLayout).catch(() => undefined);

          dispose = () => {
            window.clearTimeout(refreshTimer);
            window.removeEventListener("load", refreshLayout);
            gsap.ticker.remove(tick);
            document.removeEventListener("click", anchor);
            lenis.destroy();
            lenisRef.current = null;
            setActiveLenis(null);
          };
        })
        .catch(() => {
          /* Native scrolling remains available if the CDN is unavailable. */
        });
    };

    setup();
    preference.addEventListener("change", setup);
    return () => {
      cancelled = true;
      preference.removeEventListener("change", setup);
      dispose?.();
    };
  }, []);

  // Keep Lenis & ScrollTrigger measurements synced across route transitions.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      lenisRef.current?.resize?.();
      const win = window as unknown as { ScrollTrigger?: { refresh: () => void } };
      win.ScrollTrigger?.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
