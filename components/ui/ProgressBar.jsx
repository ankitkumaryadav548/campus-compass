// components/ui/ProgressBar.jsx
"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";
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

  const clampedValue = Math.min(100, Math.max(0, value));
  const heights = { sm: "h-1.5", md: "h-2.5", lg: "h-4" };

  return (
    <div ref={containerRef} className={cn("w-full", className)}>
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {label || "Progress"}
          </span>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            <CountUp value={Math.round(clampedValue)} suffix="%" />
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
          initial={{ scaleX: 0 }}
          animate={{ scaleX: isInView ? clampedValue / 100 : 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          style={{ width: "100%" }}
        />
      </div>
    </div>
  );
}

