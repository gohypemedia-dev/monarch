"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useRef,
  type ElementType,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { whenIntroOpen, whenPageReady } from "@/components/heroMotion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Plain text of a node tree, for the screen-reader copy. */
export function textOf(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return node.type === "br" ? " " : textOf(node.props.children);
  }
  return "";
}

/** Splits text into letter spans, keeping each word on one line and keeping
    inline elements such as <em> and <br> (their styles still apply). */
export function split(node: ReactNode, key = "s"): ReactNode {
  if (node == null || typeof node === "boolean") return null;
  if (typeof node === "string" || typeof node === "number") {
    return String(node)
      .split(/(\s+)/)
      .map((word, w) =>
        !word ? null : /^\s+$/.test(word) ? " " : (
          <span key={`${key}-${w}`} className="inline-block whitespace-nowrap">
            {Array.from(word).map((char, c) => (
              <span key={c} data-char className="inline-block">{char}</span>
            ))}
          </span>
        ),
      );
  }
  if (Array.isArray(node)) return Children.map(node, (child, i) => split(child, `${key}-${i}`));
  if (isValidElement<{ children?: ReactNode }>(node)) {
    if (node.type === "br") return node;
    return cloneElement(node as ReactElement<{ children?: ReactNode }>, undefined, split(node.props.children, key));
  }
  return node;
}

type SplitRevealProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  children: ReactNode;
  /** "scroll": when it scrolls into view. "ready": as soon as the intro opens. */
  trigger?: "scroll" | "ready";
  /** Seconds to wait after the intro opens (only applies when the intro ran). */
  delay?: number;
};

/**
 * Text whose letters rise and settle into place, left to right, quickly,
 * the first time it comes into view. Without JavaScript, or with reduced
 * motion, the text is simply shown.
 */
export default function SplitReveal({ as: Tag = "span", children, trigger = "scroll", delay = 0, ...rest }: SplitRevealProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const element = root.current;
      if (!element) return;
      const chars = element.querySelectorAll<HTMLElement>("[data-char]");
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        let played = false;
        let cancelled = false;
        let scrollTrigger: ScrollTrigger | undefined;
        const introRan = Boolean(document.querySelector("[data-preloader]"));

        gsap.set(chars, {
          opacity: 0,
          filter: "blur(14px)",
          yPercent: 30,
          scaleY: 1.4,
          transformOrigin: "50% 100%",
        });
        const play = (wait = 0) => {
          if (played || cancelled) return;
          played = true;
          gsap.to(chars, {
            opacity: 1,
            filter: "blur(0px)",
            yPercent: 0,
            scaleY: 1,
            duration: 1.45,
            delay: wait,
            ease: "expo.out",
            stagger: { amount: Math.min(1.0, chars.length * 0.03), from: "random" },
            clearProps: "filter,transform",
          });
        };

        // "ready" text waits for the intro's arch to open; scroll text only
        // needs the intro to start lifting before its triggers are measured.
        (trigger === "ready" ? whenIntroOpen() : whenPageReady()).then(() => {
          if (cancelled) return;
          if (trigger === "ready") return play(introRan ? delay : 0.1);
          scrollTrigger = ScrollTrigger.create({
            trigger: element,
            start: "top 88%",
            onEnter: () => play(),
            onEnterBack: () => play(),
          });
          // Already scrolled past (e.g. a reload part-way down the page).
          if (scrollTrigger.progress > 0) play();
        });

        return () => {
          cancelled = true;
          scrollTrigger?.kill();
        };
      });
      return () => media.revert();
    },
    { scope: root, dependencies: [trigger, delay] },
  );

  return (
    <Tag ref={root} {...rest}>
      <span className="sr-only">{textOf(children)}</span>
      <span aria-hidden="true">{split(children)}</span>
    </Tag>
  );
}
