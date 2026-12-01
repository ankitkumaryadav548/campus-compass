// components/ui/Card.jsx
// Flexible card container used throughout the app.

import { isValidElement } from "react";
import { cn } from "@/lib/utils";

const VARIANT_CLASSES = {
  default: "bg-white dark:bg-slate-800/95 border border-slate-200/90 dark:border-slate-700/80 depth-1 edge-light",
  raised: "bg-white dark:bg-slate-800/95 border border-slate-200 dark:border-slate-700 depth-2 edge-light",
  flat: "bg-white dark:bg-slate-800/95 border border-slate-200 dark:border-slate-700/80 shadow-none",
};

/**
 * Card – rounded-2xl container supporting:
 *   - variant: "default" (depth-1) | "raised" (depth-2) | "flat" (no elevation)
 *   - interactive / hover: applies hover-lift (translateY -2px + pseudo-element shadow fade)
 *   - gradientBorder + accentClass: thin 1px/4px top accent edge
 *   - icon / iconBg / iconColor: optional icon badge
 */
export default function Card({
  children,
  variant = "default",
  className,
  hover = false,
  interactive = false,
  gradientBorder = false,
  accentClass = "bg-gradient-primary",
  icon: Icon,
  iconColor = "text-primary-600 dark:text-primary-400",
  iconBg = "bg-primary-50 dark:bg-primary-900/30",
  padding = "p-6",
  ...props
}) {
  const isInteractive = interactive || hover;

  return (
    <div
      className={cn(
        "relative rounded-2xl",
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.default,
        isInteractive && "hover-lift",
        padding,
        className
      )}
      {...props}
    >
      {/* Thin top accent stripe */}
      {gradientBorder && (
        <div
          className={cn("absolute inset-x-4 top-0 h-1 rounded-b-full", accentClass)}
          aria-hidden="true"
        />
      )}

      {/* Optional icon badge */}
      {Icon && (
        <div
          className={cn(
            "mb-4 inline-flex items-center justify-center",
            "w-11 h-11 rounded-xl",
            iconBg,
            iconColor
          )}
        >
          {isValidElement(Icon) ? Icon : <Icon size={22} aria-hidden="true" />}
        </div>
      )}

      {children}
    </div>
  );
}

