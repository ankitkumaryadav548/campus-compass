// components/ui/Card.jsx
// Flexible card container used throughout the app.

import { isValidElement } from "react";
import { cn } from "@/lib/utils";

/**
 * Card – rounded-2xl container with optional:
 *   - interactive: boolean prop applying hover-lift (translateY -2px, stronger border & shadow)
 *   - hover: alias for interactive
 *   - gradient top border (pass gradientBorder prop)
 *   - icon badge (pass icon prop)
 *   - padding override
 */
export default function Card({
  children,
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
        // Base styles
        "relative rounded-2xl bg-white dark:bg-slate-800/95",
        "border border-slate-200/90 dark:border-slate-700/80",
        "shadow-card",
<<<<<<< Updated upstream
        // Optional hover lift
        hover && [
          "transition-all duration-200 cursor-pointer",
          "hover:-translate-y-1 hover:shadow-card-hover hover:border-primary-200 dark:hover:border-slate-600",
        ],
        // Optional gradient top border
=======
        // Interactive hover lift
        isInteractive && "hover-lift cursor-pointer",
        // Optional gradient top border via pseudo element via inline style
>>>>>>> Stashed changes
        gradientBorder && "overflow-hidden",
        padding,
        className
      )}
      {...props}
    >
      {/* Gradient top border stripe */}
      {gradientBorder && (
        <div
          className={cn("absolute inset-x-0 top-0 h-1 rounded-t-2xl", accentClass)}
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

