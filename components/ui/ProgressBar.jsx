// components/ui/ProgressBar.jsx
"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { MOTION_CONFIG } from "@/lib/motion/config";
import CountUp from "@/components/motion/CountUp";

const colorMap = {
  primary: "bg-gradient-primary",
  success: "bg-success-500",
  warning: "bg-warning-500",
  danger:  "bg-danger-500",
};

/**
 * ProgressBar – animated horizontal progress indicator.
 * Fill animates on viewport entry using scaleX with origin-left (never width).
 * Percentage label uses CountUp for smooth numerical animation.
 *
 * @param {number} value        0–100
 * @param {string} color        primary | success | warning | danger
 * @param {boolean} showLabel   Show percentage on the right
 * @param {string} label        Custom label instead of percentage
 * @param {string} size         sm | md | lg (bar height)
 */
export default function ProgressBar({
  value = 0,
  color = "primary",
  showLabel = true,
  label,
  size = "md",
  className,
}) {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, margin: "0px 0px -40px 0px" });
  const prefersReducedMotion = useReducedMotion();

  const clampedValue = Math.min(100, Math.max(0, value));
  const heights = { sm: "h-1.5", md: "h-2.5", lg: "h-4" };
  const targetScale = clampedValue / 100;

  return (
    <div ref={containerRef} className={cn("w-full", className)}>
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-slate-600 dark:text-slate-300">
            {label || "Progress"}
          </span>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            <CountUp
              value={Math.round(clampedValue)}
              duration={MOTION_CONFIG.durations.countUpChange}
              changeDuration={MOTION_CONFIG.durations.countUpChange}
              suffix="%"
            />
          </span>
        </div>
      )}
      <div
        className={cn(
          "w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden",
          heights[size]
        )}
        role="progressbar"
        aria-valuenow={Math.round(clampedValue)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          className={cn(
            "h-full rounded-full origin-left",
            colorMap[color] || colorMap.primary
          )}
          initial={prefersReducedMotion ? false : { scaleX: 0 }}
          animate={{ scaleX: prefersReducedMotion || isInView ? targetScale : 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : MOTION_CONFIG.durations.countUpChange / 1000,
            ease: MOTION_CONFIG.easings.easeOut,
          }}
          style={{ width: "100%" }}
        />
      </div>
    </div>
  );
}

