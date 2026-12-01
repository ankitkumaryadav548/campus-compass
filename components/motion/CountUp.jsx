// components/motion/CountUp.jsx
"use client";

import { useState, useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { MOTION_CONFIG } from "@/lib/motion/config";
import { cn } from "@/lib/utils";

export default function CountUp({
  value = 0,
  duration = MOTION_CONFIG.durations.countUp,
  changeDuration = MOTION_CONFIG.durations.countUpChange,
  prefix = "",
  suffix = "",
  className,
}) {
  const shouldReduceMotion = useReducedMotion();
  const targetNumber = typeof value === "number" ? value : parseFloat(value) || 0;

  // Server renders final value immediately to prevent hydration mismatches and allow SSR readability
  const [displayValue, setDisplayValue] = useState(targetNumber);
  const prevValueRef = useRef(targetNumber);
  const isInitialMountRef = useRef(true);
  const animFrameRef = useRef(null);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(targetNumber);
      prevValueRef.current = targetNumber;
      return;
    }

    const startValue = isInitialMountRef.current ? 0 : prevValueRef.current;
    const animDuration = isInitialMountRef.current ? duration : changeDuration;
    isInitialMountRef.current = false;

    // No animation needed if value has not changed
    if (startValue === targetNumber) {
      setDisplayValue(targetNumber);
      return;
    }

    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / animDuration, 1);

      // Ease-out cubic curve: 1 - (1 - t)^3
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.round(startValue + (targetNumber - startValue) * easeProgress);

      setDisplayValue(currentVal);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayValue(targetNumber);
        prevValueRef.current = targetNumber;
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [targetNumber, duration, changeDuration, shouldReduceMotion]);

  return (
    <span className={cn("tabular-nums", className)}>
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
}
