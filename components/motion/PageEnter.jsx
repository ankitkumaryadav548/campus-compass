// components/motion/PageEnter.jsx
"use client";

import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { MOTION_CONFIG } from "@/lib/motion/config";

export default function PageEnter({ children, className }) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  const targetY = shouldReduceMotion ? 0 : MOTION_CONFIG.distances.ySmall;

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: targetY }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: shouldReduceMotion ? 0.01 : MOTION_CONFIG.durations.base / 1000,
        ease: MOTION_CONFIG.easings.easeOut,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
