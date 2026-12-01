// components/modules/landing/PersonalizationDemo.jsx
"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Smartphone, Utensils, Users } from "lucide-react";
import { DEMO_COUNTRIES } from "@/lib/landing/content";
import { MOTION_CONFIG } from "@/lib/motion/config";
import Badge from "@/components/ui/Badge";
import Tilt3DCard from "@/components/ui/Tilt3DCard";
import { cn } from "@/lib/utils";

export default function PersonalizationDemo() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const tabRefs = useRef([]);
  const prefersReducedMotion = useReducedMotion();

  const handleKeyDown = (e, index) => {
    const lastIndex = DEMO_COUNTRIES.length - 1;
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
      setSelectedIndex(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const baseDuration = prefersReducedMotion ? 0.01 : MOTION_CONFIG.durations.base / 1000;

  return (
    <section className="py-20 bg-white dark:bg-slate-900 border-y border-slate-100 dark:border-slate-800">
      <div className="section-container">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3">
            See how the app adapts by country
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Select a country below to preview example SIM guidance, food suggestions, and buddy matches.
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <div
            role="tablist"
            aria-label="Country personalization examples"
            className="flex flex-wrap justify-center gap-2 mb-6"
          >
            {DEMO_COUNTRIES.map((entry, index) => {
              const isSelected = selectedIndex === index;
              const tabId = `demo-tab-${entry.id}`;
              const panelId = `demo-panel-${entry.id}`;

              return (
                <button
                  key={entry.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  id={tabId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={panelId}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setSelectedIndex(index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  className={cn(
                    "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors min-h-[44px]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900",
                    isSelected
                      ? "bg-primary-600 text-white border-primary-600 depth-1"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-primary-400"
                  )}
                >
                  <span aria-hidden="true">{entry.flag}</span>
                  <span>{entry.country}</span>
                </button>
              );
            })}
          </div>

          <Tilt3DCard maxTilt={6} glare className="w-full">
            <div className="rounded-2xl bg-slate-50/70 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 depth-2 edge-light p-6 sm:p-8">
              {/* Stack all panels in one grid cell so panel height stays stable across tab switches */}
              <div className="grid grid-cols-1 grid-rows-1">
                {DEMO_COUNTRIES.map((entry, index) => {
                  const isActive = selectedIndex === index;
                  const tabId = `demo-tab-${entry.id}`;
                  const panelId = `demo-panel-${entry.id}`;

                  return (
                    <motion.div
                      key={entry.id}
                      id={panelId}
                      role="tabpanel"
                      aria-labelledby={tabId}
                      aria-hidden={!isActive}
                      initial={false}
                      animate={{
                        opacity: isActive ? 1 : 0,
                        y: prefersReducedMotion ? 0 : isActive ? 0 : 6,
                      }}
                      transition={{
                        duration: baseDuration,
                        ease: MOTION_CONFIG.easings.easeOut,
                      }}
                      className={cn(
                        "col-start-1 row-start-1 space-y-5",
                        !isActive && "pointer-events-none select-none invisible"
                      )}
                    >
                      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl" aria-hidden="true">
                            {entry.flag}
                          </span>
                          <div>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                              {entry.country}
                            </h3>
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                              {entry.regionGroup}
                            </p>
                          </div>
                        </div>
                        <Badge variant="neutral">Example</Badge>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 shrink-0">
                            <Smartphone size={18} aria-hidden="true" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-0.5">
                              SIM guide
                            </p>
                            <p className="text-sm font-medium text-slate-900 dark:text-white">
                              {entry.simGuideTitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 shrink-0">
                            <Utensils size={18} aria-hidden="true" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-0.5">
                              Food suggestion
                            </p>
                            <p className="text-sm font-medium text-slate-900 dark:text-white">
                              {entry.foodSuggestion}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 shrink-0">
                            <Users size={18} aria-hidden="true" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-0.5">
                              Community suggestion
                            </p>
                            <p className="text-sm font-medium text-slate-900 dark:text-white">
                              {entry.communitySuggestion}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </div>
    </section>
  );
}
