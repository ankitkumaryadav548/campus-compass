"use client";
// components/modules/checklist/FilterTabs.jsx
// All / Pending / Done / Overdue filter tabs with sliding underline and arrow-key navigation.

import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MOTION_CONFIG } from "@/lib/motion/config";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "all",     label: "All" },
  { id: "pending", label: "Pending" },
  { id: "done",    label: "Done" },
  { id: "overdue", label: "Overdue" },
];

export default function FilterTabs({ activeTab, counts, onTabChange }) {
  const tabRefs = useRef([]);
  const prefersReducedMotion = useReducedMotion();

  const handleKeyDown = (e, index) => {
    const lastIndex = TABS.length - 1;
    let nextIndex = null;

    if (e.key === "ArrowRight") {
      nextIndex = index === lastIndex ? 0 : index + 1;
    } else if (e.key === "ArrowLeft") {
      nextIndex = index === 0 ? lastIndex : index - 1;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = lastIndex;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      onTabChange(TABS[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Filter checklist items"
      className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 w-full overflow-x-auto"
    >
      {TABS.map((tab, index) => {
        const count = counts[tab.id] ?? 0;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onTabChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={cn(
              "relative flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium transition-colors duration-fast min-h-[44px] shrink-0",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-t-lg",
              isActive
                ? "text-primary-700 dark:text-primary-300 font-semibold"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            )}
          >
            <span>{tab.label}</span>
            {count > 0 && (
              <span
                className={cn(
                  "text-xs rounded-full px-1.5 py-0.5 font-semibold leading-none tabular-nums",
                  isActive
                    ? "bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-200"
                    : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                )}
              >
                {count}
              </span>
            )}

            {isActive &&
              (prefersReducedMotion ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-1 bottom-0 h-0.5 bg-primary-600 dark:bg-primary-400 rounded-full"
                />
              ) : (
                <motion.span
                  layoutId="checklist-filter-underline"
                  aria-hidden="true"
                  transition={MOTION_CONFIG.springs.indicator}
                  className="absolute inset-x-1 bottom-0 h-0.5 bg-primary-600 dark:bg-primary-400 rounded-full"
                />
              ))}
          </button>
        );
      })}
    </div>
  );
}
