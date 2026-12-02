// components/modules/landing/PersonalizationDemo.jsx
"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Smartphone, Utensils, Users } from "lucide-react";
import { DEMO_COUNTRIES } from "@/lib/landing/content";
import { MOTION_CONFIG } from "@/lib/motion/config";
import {
  DepthBackgroundImage,
  useDepthParallax,
} from "@/components/modules/landing/InteractiveParallaxBackdrop";
import Badge from "@/components/ui/Badge";
import Tilt3DCard from "@/components/ui/Tilt3DCard";
import { cn } from "@/lib/utils";

export default function PersonalizationDemo() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const tabRefs = useRef([]);
  const prefersReducedMotion = useReducedMotion();
  const parallax = useDepthParallax({
    maxShift: 20,
    maxTilt: 3.5,
    spotlightColor: "rgba(99, 102, 241, 0.15)",
    spotlightRadius: 460,
  });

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
    <section
      ref={parallax.containerRef}
      onPointerMove={parallax.onPointerMove}
      onPointerLeave={parallax.onPointerLeave}
      className="relative overflow-hidden py-20 bg-white dark:bg-slate-900 border-y border-slate-100 dark:border-slate-800"
    >
      {/* Subtle interactive 3D background stage with orbital depth planes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <DepthBackgroundImage
          src="/images/landing/cta-campus-3d.jpg"
          sizes="100vw"
          layerStyle={parallax.layerStyle}
          spotlightStyle={parallax.spotlightStyle}
          imageClassName="opacity-[0.07] dark:opacity-[0.18] [mask-image:radial-gradient(ellipse_75%_80%_at_50%_50%,black_25%,transparent_92%)]"
        />
        <motion.div
          style={parallax.counterLayerStyle}
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full border border-indigo-200/70 dark:border-indigo-500/25 will-change-transform"
        />
        <motion.div
          style={parallax.frontLayerStyle}
          className="absolute -bottom-24 -left-20 w-72 h-72 rounded-full border border-teal-200/70 dark:border-teal-500/25 bg-gradient-to-tr from-indigo-100/30 via-transparent to-teal-100/25 dark:from-indigo-950/35 dark:to-teal-950/20 will-change-transform"
        />
      </div>

      <div className="section-container relative z-10">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3">
            See how the app adapts by country
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Select a country below to preview example SIM guidance, food suggestions, and buddy matches.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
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
            <div className="rounded-2xl bg-slate-50/75 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 depth-2 edge-light p-6 sm:p-8 preserve-3d">
              {/* Stack all panels in one grid cell so panel height stays stable across tab switches */}
              <div className="grid grid-cols-1 grid-rows-1 preserve-3d">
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
                        "col-start-1 row-start-1 space-y-5 preserve-3d",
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

                      <div className="grid sm:grid-cols-[205px_1fr] gap-6 items-center preserve-3d">
                        {/* Multi-plane 3D isometric showcase inside tilting card */}
                        <div className="relative w-full max-w-[220px] mx-auto sm:max-w-none preserve-3d group">
                          <div
                            aria-hidden="true"
                            style={{ transform: "translateZ(8px)" }}
                            className="absolute -inset-2 rounded-2xl bg-gradient-to-br from-indigo-500/25 via-violet-500/15 to-teal-500/25 blur-md"
                          />
                          <div
                            style={{ transform: "translateZ(24px)" }}
                            className="relative aspect-square overflow-hidden rounded-xl border border-indigo-400/35 dark:border-indigo-400/40 bg-indigo-950 depth-3 edge-light"
                          >
                            <Image
                              src={entry.imageSrc}
                              alt={entry.imageAlt}
                              fill
                              priority={index === 0}
                              sizes="(max-width: 640px) 220px, 205px"
                              className="object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-white/10"
                            />
                          </div>
                          <div
                            style={{ transform: "translateZ(42px)" }}
                            className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-slate-950/90 border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white depth-2"
                          >
                            <span aria-hidden="true">{entry.flag}</span>
                            <span>{entry.regionGroup}</span>
                          </div>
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
