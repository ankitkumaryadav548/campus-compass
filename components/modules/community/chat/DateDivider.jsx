"use client";
// components/modules/community/chat/DateDivider.jsx
// Centered calendar day pill divider for chat conversations.

import { cn } from "@/lib/utils";

export default function DateDivider({ label, className }) {
  if (!label) return null;

  return (
    <div className={cn("flex justify-center my-3 select-none", className)}>
      <span className="px-3 py-1 rounded-full text-[11px] font-semibold text-teal-900 dark:text-teal-200 bg-gradient-to-r from-teal-100/90 to-sky-100/90 dark:from-teal-950/80 dark:to-indigo-950/80 border border-teal-200/80 dark:border-teal-800/70 shadow-xs">
        {label}
      </span>
    </div>
  );
}
