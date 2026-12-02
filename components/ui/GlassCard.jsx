// components/ui/GlassCard.jsx
"use client";

import { cn } from "@/lib/utils";

const variantClasses = {
  bar: "glass-bar",
  panel: "glass-panel",
  float: "glass-float",
};

export default function GlassCard({
  variant = "panel",
  as: Component = "div",
  className,
  children,
  ...props
}) {
  const glassClass = variantClasses[variant] || variantClasses.panel;

  return (
    <Component
      className={cn("rounded-2xl p-6", glassClass, className)}
      {...props}
    >
      {children}
    </Component>
  );
}
