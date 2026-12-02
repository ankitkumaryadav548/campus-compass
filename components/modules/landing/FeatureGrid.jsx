// components/modules/landing/FeatureGrid.jsx
"use client";

import { motion } from "framer-motion";
import { CheckSquare, Smartphone, Utensils, Users, Languages, MessageSquare } from "lucide-react";
import { FEATURE_ITEMS } from "@/lib/landing/content";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { useDepthParallax } from "@/components/modules/landing/InteractiveParallaxBackdrop";
import { cn } from "@/lib/utils";

const FEATURE_ICONS = {
  checklist: CheckSquare,
  guides: Smartphone,
  food: Utensils,
  community: Users,
  language: Languages,
  chat: MessageSquare,
};

export default function FeatureGrid() {
  const parallax = useDepthParallax({
    maxShift: 16,
    maxTilt: 2,
    spotlightColor: "rgba(99, 102, 241, 0.14)",
    spotlightRadius: 460,
  });

  return (
    <section
      id="features"
      ref={parallax.containerRef}
      onPointerMove={parallax.onPointerMove}
      onPointerLeave={parallax.onPointerLeave}
      className="relative overflow-hidden py-20 bg-slate-50 dark:bg-slate-950"
    >
      {/* Subtle pointer-reactive 3D architectural depth background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-x-0 bottom-0 h-64 opacity-45 dark:opacity-35 [mask-image:radial-gradient(ellipse_75%_80%_at_50%_100%,black_20%,transparent_90%)]"
          style={{ perspective: "900px" }}
        >
          <div
            className="w-full h-full origin-bottom bg-[linear-gradient(to_right,rgba(99,102,241,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.12)_1px,transparent_1px)] bg-[size:52px_52px]"
            style={{ transform: "rotateX(68deg) scale(1.25)" }}
          />
        </div>
        <motion.div
          style={parallax.counterLayerStyle}
          className="hidden lg:block absolute -top-24 left-12 w-72 h-72 rounded-full border border-indigo-200/60 dark:border-indigo-500/20 will-change-transform"
        />
        <motion.div
          style={parallax.frontLayerStyle}
          className="hidden lg:block absolute bottom-10 right-12 w-44 h-44 rounded-3xl border border-teal-300/45 dark:border-teal-500/20 bg-white/30 dark:bg-teal-950/20 rotate-12 will-change-transform"
        />
        {parallax.spotlightStyle && (
          <motion.div style={parallax.spotlightStyle} className="absolute inset-0" />
        )}
      </div>

      <div className="section-container relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3">
            Everything organized for your arrival
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Guides, checklists, nearby dining, and peer connections in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURE_ITEMS.map((item) => {
            const Icon = FEATURE_ICONS[item.id] || CheckSquare;
            const accent = MODULE_ACCENTS[item.accentKey] || MODULE_ACCENTS.guides;

            return (
              <div
                key={item.id}
                className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 depth-1 edge-light hover-lift p-6"
              >
                <div
                  aria-hidden="true"
                  className={cn("absolute inset-x-4 top-0 h-1 rounded-b-full", accent.topEdge)}
                />

                <div
                  className={cn(
                    "mb-4 inline-flex items-center justify-center w-11 h-11 rounded-xl",
                    accent.iconBg,
                    accent.iconText,
                    accent.iconRing
                  )}
                >
                  <Icon size={20} aria-hidden="true" />
                </div>

                <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
