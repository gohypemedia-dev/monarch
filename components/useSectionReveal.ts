"use client";

import { useEffect } from "react";

/**
 * Fades section headers marked `data-section-reveal` up into place as they
 * scroll into view. Call it once from a page component: its effect runs after
 * the whole page has hydrated, so no server-rendered attribute is changed
 * before React takes over. Elements already on screen are left untouched.
 */
export function useSectionReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-section-reveal]"),
    ).filter(element => element.getBoundingClientRect().top > window.innerHeight);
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
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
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
