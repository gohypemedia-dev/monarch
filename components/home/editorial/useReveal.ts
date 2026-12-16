"use client";

import { useEffect } from "react";

/**
 * Scroll reveal for the editorial home page. Elements marked `data-reveal`
 * fade and rise into place as they enter the viewport; an inline `--i`
 * staggers siblings. Only elements below the fold at load are hidden, and
 * only from JavaScript, so nothing stays invisible if scripts fail.
 */
export function useReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter(
      element => element.getBoundingClientRect().top > window.innerHeight * 0.92,
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          // Also reveal anything a fast scroll or anchor jump skipped past.
          const passed = entry.boundingClientRect.top < 0;
          if (!entry.isIntersecting && !passed) return;
          entry.target.removeAttribute("data-reveal-pending");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    elements.forEach(element => {
      element.setAttribute("data-reveal-pending", "");
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
      elements.forEach(element => element.removeAttribute("data-reveal-pending"));
    };
  }, []);
}
