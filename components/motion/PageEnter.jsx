// components/motion/PageEnter.jsx
// Route entrance wrapper that clears transform & will-change once settled so fixed/sticky children work cleanly.
"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { MOTION_CONFIG } from "@/lib/motion/config";

export default function PageEnter({ children, className }) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const [settled, setSettled] = useState(Boolean(shouldReduceMotion));
  const containerRef = useRef(null);

  useEffect(() => {
    setSettled(Boolean(shouldReduceMotion));
  }, [pathname, shouldReduceMotion]);

  useEffect(() => {
    if ((settled || shouldReduceMotion) && containerRef.current) {
      containerRef.current.style.transform = "none";
      containerRef.current.style.willChange = "auto";
    }
  }, [settled, shouldReduceMotion]);

  const targetY = shouldReduceMotion ? 0 : MOTION_CONFIG.distances.ySmall;

  return (
    <motion.div
      ref={containerRef}
      key={pathname}
      initial={shouldReduceMotion ? false : { opacity: 0, y: targetY }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: shouldReduceMotion ? 0.01 : MOTION_CONFIG.durations.base / 1000,
        ease: MOTION_CONFIG.easings.easeOut,
      }}
      onAnimationComplete={() => {
        setSettled(true);
        if (containerRef.current) {
          containerRef.current.style.transform = "none";
          containerRef.current.style.willChange = "auto";
        }
      }}
      style={
        settled || shouldReduceMotion
          ? { transform: "none", willChange: "auto" }
          : { willChange: "transform, opacity" }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}
