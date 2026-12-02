// components/ui/DrawCheckbox.jsx
"use client";

import { useReducedMotion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { MOTION_CONFIG } from "@/lib/motion/config";

/**
 * Accessible custom checkbox with a smooth SVG draw-check transition.
 * Animates stroke-dashoffset via CSS transition so ticks and rollbacks never jump.
 */
export default function DrawCheckbox({
  checked = false,
  disabled = false,
  onToggle,
  ariaLabel,
  className,
}) {
  const prefersReducedMotion = useReducedMotion();
  const transitionMs = prefersReducedMotion ? 0 : MOTION_CONFIG.durations.fast;

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onToggle}
      className={cn(
        "relative w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0",
        "transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900",
        "disabled:cursor-not-allowed",
        // Expand touch target to at least 44x44px
        "before:absolute before:inset-[-10px] before:content-['']",
        checked
          ? "bg-primary-600 border-primary-600 text-white"
          : "border-slate-300 dark:border-slate-500 hover:border-primary-500 dark:hover:border-primary-400 bg-white dark:bg-slate-800",
        disabled && "opacity-70",
        className
      )}
    >
      {disabled && !checked ? (
        <Loader2 size={14} className="animate-spin text-primary-500" aria-hidden="true" />
      ) : (
        <svg
          className="w-3.5 h-3.5 text-white"
          viewBox="0 0 14 12"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M1.5 6.2L5.2 9.8L12.5 1.8"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="18"
            strokeDashoffset={checked ? 0 : 18}
            style={{
              opacity: checked ? 1 : 0,
              transition: `stroke-dashoffset ${transitionMs}ms cubic-bezier(0.16, 1, 0.3, 1), opacity ${transitionMs}ms ease-out`,
            }}
          />
        </svg>
      )}
    </button>
  );
}
