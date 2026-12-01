// components/motion/FadeIn.jsx
"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MOTION_CONFIG } from "@/lib/motion/config";

export default function FadeIn({
  children,
  delay = 0,
  y = MOTION_CONFIG.distances.ySmall,
  duration = MOTION_CONFIG.durations.base / 1000,
  once = true,
  inView = false,
  as = "div",
  className,
  ...props
}) {
  const shouldReduceMotion = useReducedMotion();
  const Component = motion[as] || motion.div;

  const targetY = shouldReduceMotion ? 0 : y;

  const variants = {
    hidden: {
      opacity: 0,
      y: targetY,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.01 : duration,
        delay: shouldReduceMotion ? 0 : delay,
        ease: MOTION_CONFIG.easings.easeOut,
      },
    },
  };

  if (inView) {
    return (
      <Component
        initial="hidden"
        whileInView="visible"
        viewport={{ once, margin: MOTION_CONFIG.inView.margin }}
        variants={variants}
        className={className}
        {...props}
      >
        {children}
      </Component>
    );
  }

  return (
    <Component
      initial="hidden"
      animate="visible"
      variants={variants}
      className={className}
      {...props}
    >
      {children}
    </Component>
  );
}
