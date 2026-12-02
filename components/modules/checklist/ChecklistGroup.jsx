"use client";
// components/modules/checklist/ChecklistGroup.jsx
// Collapsible group of checklist items revealing via opacity + y translate (never height).

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import { MOTION_CONFIG } from "@/lib/motion/config";
import { cn } from "@/lib/utils";
import ChecklistItemCard from "./ChecklistItemCard";

export default function ChecklistGroup({
  title,
  items,
  defaultCollapsed = false,
  onToggle,
  pendingId,
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const prefersReducedMotion = useReducedMotion();

  if (items.length === 0) return null;

  const durationSec = prefersReducedMotion ? 0.01 : MOTION_CONFIG.durations.base / 1000;
  const enterY = prefersReducedMotion ? 0 : -6;

  return (
    <div className="mb-5">
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className={cn(
          "w-full flex items-center justify-between px-1 py-2 mb-1.5 min-h-[44px]",
          "text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-lg"
        )}
        aria-expanded={!collapsed}
      >
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          {title}
          <span className="ml-2 font-medium text-slate-600 dark:text-slate-300 tabular-nums">
            ({items.length})
          </span>
        </span>
        {collapsed ? (
          <ChevronDown size={16} className="text-slate-600 dark:text-slate-300" aria-hidden="true" />
        ) : (
          <ChevronUp size={16} className="text-slate-600 dark:text-slate-300" aria-hidden="true" />
        )}
      </button>

      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, y: enterY }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: enterY }}
            transition={{ duration: durationSec, ease: MOTION_CONFIG.easings.easeOut }}
            className="flex flex-col gap-2"
          >
            {items.map((item) => (
              <ChecklistItemCard
                key={item._id}
                item={item}
                onToggle={onToggle}
                isPending={pendingId === item._id}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
