"use client";
// components/modules/checklist/ChecklistItemCard.jsx
// Flat checklist row with DrawCheckbox, layout position transition across groups, and description toggle.

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronUp, BookOpen, MapPin } from "lucide-react";
import { MOTION_CONFIG } from "@/lib/motion/config";
import { cn } from "@/lib/utils";
import Badge from "@/components/ui/Badge";
import DrawCheckbox from "@/components/ui/DrawCheckbox";

function DeadlineBadge({ deadlineDate, deadlineBadgeVariant, isOverdue, daysLeft }) {
  if (!deadlineDate) return null;

  const date = new Date(deadlineDate);
  const formatted = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  let relativeText;
  if (isOverdue) {
    const days = Math.abs(daysLeft);
    relativeText = `Overdue · ${days} ${days === 1 ? "day" : "days"}`;
  } else if (daysLeft === 0) {
    relativeText = "Due soon · today";
  } else if (daysLeft <= 7) {
    relativeText = `Due soon · ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`;
  } else {
    relativeText = `Due ${formatted}`;
  }

  return (
    <Badge variant={deadlineBadgeVariant} className="shrink-0">
      {relativeText}
    </Badge>
  );
}

export default function ChecklistItemCard({ item, onToggle, isPending: externalPending }) {
  const [expanded, setExpanded] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const isDone = item.status === "done";
  const displayTitle = item.title.replace(/^\[SAMPLE\]\s*/i, "");
  const displayDescription = item.description ? item.description.replace(/^\[SAMPLE\]\s*/i, "") : "";
  const hasLongDescription = displayDescription.length > 100;

  return (
    <motion.div
      layout={prefersReducedMotion ? false : "position"}
      transition={{
        duration: MOTION_CONFIG.durations.base / 1000,
        ease: MOTION_CONFIG.easings.easeOut,
      }}
      className={cn(
        "group relative flex gap-4 p-4 rounded-xl border transition-colors duration-fast",
        isDone
          ? "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/60 opacity-85"
          : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
      )}
    >
      <div className="flex items-start pt-0.5 shrink-0">
        <DrawCheckbox
          checked={isDone}
          disabled={externalPending}
          onToggle={() => onToggle(item._id, isDone ? "pending" : "done")}
          ariaLabel={isDone ? `Mark "${displayTitle}" as pending` : `Mark "${displayTitle}" as done`}
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-start gap-2 mb-1">
          <span
            className={cn(
              "font-semibold text-sm leading-snug",
              isDone
                ? "line-through text-slate-600 dark:text-slate-400"
                : "text-slate-900 dark:text-slate-100"
            )}
          >
            {displayTitle}
          </span>

          {item.isCountrySpecific && (
            <Badge variant="info" className="shrink-0 flex items-center gap-1">
              <MapPin size={10} aria-hidden="true" />
              For {item.countryLabel}
            </Badge>
          )}
        </div>

        {displayDescription && (
          <div className="mb-2">
            {hasLongDescription ? (
              <>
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
                    {displayDescription}
                  </motion.p>
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => setExpanded(!expanded)}
                  aria-expanded={expanded}
                  className="mt-1 text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline inline-flex items-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded min-h-[28px]"
                >
                  {expanded ? (
                    <>Show less <ChevronUp size={12} aria-hidden="true" /></>
                  ) : (
                    <>Show more <ChevronDown size={12} aria-hidden="true" /></>
                  )}
                </button>
              </>
            ) : (
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {displayDescription}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 mt-1">
          <DeadlineBadge
            deadlineDate={item.deadlineDate}
            deadlineBadgeVariant={item.deadlineBadgeVariant}
            isOverdue={item.isOverdue}
            daysLeft={item.daysLeft}
          />

          {item.guideCategory && (
            <Link
              href={`/guides/${item.guideCategory}`}
              className={cn(
                "inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full border",
                "text-primary-700 dark:text-primary-300 border-primary-200 dark:border-primary-700",
                "hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              )}
            >
              <BookOpen size={11} aria-hidden="true" />
              Open guide
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
}
