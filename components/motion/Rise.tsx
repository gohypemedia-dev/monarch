"use client";

import type { ReactNode } from "react";
import { MotionConfig, motion } from "framer-motion";

type RiseProps = {
  as?: "div" | "article";
  children: ReactNode;
  className?: string;
  /** Position in a row of items; each one starts a little after the last. */
  index?: number;
};

/**
 * A card or image that floats up into place the first time it scrolls into
 * view (framer-motion). Reduced motion keeps the fade but drops the movement.
 */
export default function Rise({ as = "div", children, className, index = 0 }: RiseProps) {
  const Tag = motion[as];
  return (
    <MotionConfig reducedMotion="user">
      <Tag
        className={className}
        initial={{ opacity: 0, y: 70, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "0px 0px -8% 0px" }}
        transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1], delay: (index % 4) * 0.12 }}
      >
        {children}
      </Tag>
    </MotionConfig>
  );
}
