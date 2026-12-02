// components/motion/Stagger.jsx
"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MOTION_CONFIG } from "@/lib/motion/config";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: (staggerStep) => ({
    opacity: 1,
    transition: {
      staggerChildren: staggerStep,
    },
  }),
};

const itemVariants = {
  hidden: (y) => ({
    opacity: 0,
    y,
  }),
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_CONFIG.durations.base / 1000,
      ease: MOTION_CONFIG.easings.easeOut,
    },
  },
};

export function Stagger({
  children,
  staggerStep = MOTION_CONFIG.staggerStepMs / 1000,
  enabled = true,
  as = "div",
  className,
  ...props
}) {
  const shouldReduceMotion = useReducedMotion();
  const Component = motion[as] || motion.div;
  const effectiveStep = shouldReduceMotion || !enabled ? 0 : staggerStep;

  return (
    <Component
      initial={shouldReduceMotion || !enabled ? false : "hidden"}
      animate="visible"
      custom={effectiveStep}
      variants={containerVariants}
      className={className}
      {...props}
    >
      {children}
    </Component>
  );
}

export function StaggerItem({
  children,
  y = MOTION_CONFIG.distances.ySmall,
  enabled = true,
  as = "div",
  className,
  ...props
}) {
  const shouldReduceMotion = useReducedMotion();
  const Component = motion[as] || motion.div;
  const effectiveY = shouldReduceMotion || !enabled ? 0 : y;

  if (!enabled) {
    return (
      <div className={className} {...props}>
        {children}
      </div>
    );
  }

  return (
    <Component
      initial={shouldReduceMotion ? false : undefined}
      variants={itemVariants}
      custom={effectiveY}
      className={className}
      {...props}
    >
      {children}
    </Component>
  );
}
