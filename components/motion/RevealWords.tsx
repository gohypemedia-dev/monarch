"use client";

import { MotionConfig, motion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

const line: Variants = {
  hidden: {},
  show: (delay: number) => ({ transition: { staggerChildren: 0.055, delayChildren: delay } }),
};
const word: Variants = {
  hidden: { y: "110%", opacity: 0 },
  show: { y: "0%", opacity: 1, transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] } },
};

type RevealWordsProps = {
  as?: "p" | "span" | "div";
  children: string;
  className?: string;
  /** Seconds before the first word moves. */
  delay?: number;
};

/**
 * A line of copy whose words slide up out of a mask, one after another, the
 * first time it scrolls into view (framer-motion). Reduced motion keeps the
 * fade but drops the movement.
 */
export default function RevealWords({ as = "p", children, className, delay = 0.15 }: RevealWordsProps) {
  const Tag = motion[as];
  const words = children.split(/\s+/).filter(Boolean);
  return (
    <MotionConfig reducedMotion="user">
      <Tag
        className={className}
        variants={line}
        custom={delay}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      >
        {words.map((text, i) => (
          <span key={i}>
            <span className={cn("inline-block overflow-hidden align-bottom", "pb-[0.12em] -mb-[0.12em]")}>
              <motion.span className="inline-block will-change-transform" variants={word}>
                {text}
              </motion.span>
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </Tag>
    </MotionConfig>
  );
}
