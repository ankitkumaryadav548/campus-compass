"use client";
// components/ui/StepCard.jsx
// Used in Guides module to show individual steps with DrawCheckbox completion tracking.

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import { MOTION_CONFIG } from "@/lib/motion/config";
import { cn } from "@/lib/utils";
import DrawCheckbox from "@/components/ui/DrawCheckbox";

/**
 * StepCard – numbered step with DrawCheckbox, title, expandable description, done state.
 */
export default function StepCard({
  stepNumber,
  title,
  description,
  done = false,
  disabled = false,
  onToggle,
  className,
}) {
  const [expanded, setExpanded] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const hasLongDescription = Boolean(description && description.length > 140);

  return (
    <div
      className={cn(
        "flex items-start gap-4 p-5 rounded-2xl border transition-colors duration-fast",
        done
          ? "bg-success-50/60 border-success-200 dark:bg-success-950/20 dark:border-success-800/60"
          : "bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700",
        className
      )}
    >
      <div
        className={cn(
          "flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold mt-0.5 tabular-nums",
          done
            ? "bg-success-600 text-white"
            : "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
        )}
        aria-hidden="true"
      >
        {stepNumber}
      </div>

      <div className="flex-1 min-w-0">
        <h4
          className={cn(
            "text-sm font-semibold mb-1 leading-snug",
            done
              ? "line-through text-slate-600 dark:text-slate-400"
              : "text-slate-900 dark:text-slate-100"
          )}
        >
          {title}
        </h4>

        {description &&
          (hasLongDescription ? (
            <div>
              <AnimatePresence initial={false} mode="wait">
                <motion.p
                  key={expanded ? "full" : "short"}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.01 : MOTION_CONFIG.durations.fast / 1000,
                    ease: MOTION_CONFIG.easings.easeOut,
                  }}
                  className={cn(
                    "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
                    !expanded && "line-clamp-2"
                  )}
                >
                  {description}
                </motion.p>
              </AnimatePresence>

              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="mt-1 text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline inline-flex items-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded min-h-[28px]"
              >
                {expanded ? (
                  <>Show less <ChevronUp size={12} aria-hidden="true" /></>
                ) : (
                  <>Show more <ChevronDown size={12} aria-hidden="true" /></>
                )}
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {description}
            </p>
          ))}
      </div>

      {onToggle && (
        <div className="flex items-center pt-1 shrink-0">
          <DrawCheckbox
            checked={done}
            disabled={disabled}
            onToggle={onToggle}
            ariaLabel={
              done
                ? `Mark step ${stepNumber} as incomplete`
                : `Mark step ${stepNumber} as complete`
            }
          />
        </div>
      )}
    </div>
  );
}
