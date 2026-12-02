// components/modules/landing/ProblemStrip.jsx
// Interactive 3D arrival challenges strip with spatial backdrop and hover-floating module cards.
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Languages, Utensils, FileText, CreditCard, Users } from "lucide-react";
import { PROBLEM_ITEMS } from "@/lib/landing/content";
import { MOTION_CONFIG } from "@/lib/motion/config";
import {
  DepthBackgroundImage,
  useDepthParallax,
} from "@/components/modules/landing/InteractiveParallaxBackdrop";
import { cn } from "@/lib/utils";

const PROBLEM_STYLES = {
  language: {
    Icon: Languages,
    topBar: "bg-gradient-to-r from-indigo-500 to-violet-500",
    iconBox:
      "bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 ring-indigo-200/80 dark:ring-indigo-700/60",
    hoverBorder: "hover:border-indigo-400/80 dark:hover:border-indigo-500/70",
    glowHalo: "from-indigo-500/20 to-violet-500/20",
  },
  food: {
    Icon: Utensils,
    topBar: "bg-gradient-to-r from-amber-500 to-emerald-500",
    iconBox:
      "bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 ring-amber-200/80 dark:ring-amber-700/60",
    hoverBorder: "hover:border-amber-400/80 dark:hover:border-amber-500/70",
    glowHalo: "from-amber-500/20 to-emerald-500/20",
  },
  documents: {
    Icon: FileText,
    topBar: "bg-gradient-to-r from-sky-500 to-indigo-500",
    iconBox:
      "bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 ring-sky-200/80 dark:ring-sky-700/60",
    hoverBorder: "hover:border-sky-400/80 dark:hover:border-sky-500/70",
    glowHalo: "from-sky-500/20 to-indigo-500/20",
  },
  "banking-sim": {
    Icon: CreditCard,
    topBar: "bg-gradient-to-r from-violet-500 to-teal-500",
    iconBox:
      "bg-violet-50 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300 ring-violet-200/80 dark:ring-violet-700/60",
    hoverBorder: "hover:border-violet-400/80 dark:hover:border-violet-500/70",
    glowHalo: "from-violet-500/20 to-teal-500/20",
  },
  isolation: {
    Icon: Users,
    topBar: "bg-gradient-to-r from-teal-500 to-emerald-500",
    iconBox:
      "bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 ring-teal-200/80 dark:ring-teal-700/60",
    hoverBorder: "hover:border-teal-400/80 dark:hover:border-teal-500/70",
    glowHalo: "from-teal-500/20 to-emerald-500/20",
  },
};

export default function ProblemStrip() {
  const [hoveredId, setHoveredId] = useState(null);
  const parallax = useDepthParallax({
    maxShift: 20,
    maxTilt: 3,
    spotlightColor: "rgba(99, 102, 241, 0.16)",
    spotlightRadius: 440,
  });

  return (
    <section
      ref={parallax.containerRef}
      onPointerMove={parallax.onPointerMove}
      onPointerLeave={parallax.onPointerLeave}
      className="relative overflow-hidden py-16 sm:py-20 bg-gradient-to-b from-slate-50 via-indigo-50/45 to-white dark:from-slate-950 dark:via-indigo-950/35 dark:to-slate-900 border-y border-slate-200/70 dark:border-slate-800"
    >
      {/* Interactive 3D spatial backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <DepthBackgroundImage
          src="/images/landing/hero-depth-light.jpg"
          sizes="100vw"
          className="dark:hidden"
          layerStyle={parallax.layerStyle}
          spotlightStyle={parallax.spotlightStyle}
          imageClassName="opacity-45 [mask-image:radial-gradient(ellipse_85%_85%_at_50%_50%,black_25%,transparent_92%)]"
          scrimClassName="bg-white/45"
        />

        <DepthBackgroundImage
          src="/images/landing/hero-depth-scene.jpg"
          sizes="100vw"
          className="hidden dark:block"
          layerStyle={parallax.layerStyle}
          spotlightStyle={parallax.spotlightStyle}
          imageClassName="opacity-65 brightness-125 contrast-110 [mask-image:radial-gradient(ellipse_90%_90%_at_50%_50%,black_40%,transparent_95%)]"
          scrimClassName="bg-gradient-to-b from-slate-950/50 via-transparent to-slate-950/50"
        />

        {/* 3D perspective floor grid */}
        <div
          className="hidden sm:block absolute inset-x-0 bottom-0 h-44 opacity-40 dark:opacity-70 [mask-image:linear-gradient(to_top,black_18%,transparent_100%)]"
          style={{ perspective: "900px" }}
        >
          <div
            className="w-full h-full origin-bottom bg-[linear-gradient(to_right,rgba(99,102,241,0.14)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.14)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(129,140,248,0.28)_1px,transparent_1px),linear-gradient(to_bottom,rgba(45,212,191,0.22)_1px,transparent_1px)] bg-[size:48px_48px]"
            style={{ transform: "rotateX(68deg) scale(1.2)" }}
          />
        </div>

        {/* Floating background 3D geometric accents */}
        <motion.div
          style={parallax.counterLayerStyle}
          className="hidden lg:block absolute -top-16 left-10 w-56 h-56 rounded-full border border-indigo-300/45 dark:border-indigo-400/40 will-change-transform"
        />
        <motion.div
          style={parallax.frontLayerStyle}
          className="hidden lg:block absolute -bottom-12 right-12 w-36 h-36 rounded-3xl border border-teal-300/45 dark:border-teal-300/45 bg-white/25 dark:bg-teal-400/15 backdrop-blur-sm rotate-12 will-change-transform"
        />
      </div>

      <div className="section-container relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            What international students navigate on arrival
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 perspective-1000">
          {PROBLEM_ITEMS.map((item, idx) => {
            const style = PROBLEM_STYLES[item.id] || PROBLEM_STYLES.documents;
            const { Icon } = style;
            const isHovered = hoveredId === item.id;

            const hoverAnimate = parallax.prefersReducedMotion
              ? undefined
              : isHovered
              ? {
                  y: [-8, -14, -8],
                  rotateX: 5,
                  rotateY: idx % 2 === 0 ? -4 : 4,
                  scale: 1.03,
                }
              : {
                  y: 0,
                  rotateX: 0,
                  rotateY: 0,
                  scale: 1,
                };

            const hoverTransition =
              isHovered && !parallax.prefersReducedMotion
                ? {
                    y: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
                    rotateX: { duration: 0.25, ease: MOTION_CONFIG.easings.easeOut },
                    rotateY: { duration: 0.25, ease: MOTION_CONFIG.easings.easeOut },
                    scale: { duration: 0.25, ease: MOTION_CONFIG.easings.easeOut },
                  }
                : {
                    duration: 0.28,
                    ease: MOTION_CONFIG.easings.easeOut,
                  };

            return (
              <motion.div
                key={item.id}
                initial={
                  parallax.prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 18, rotateX: 10 }
                }
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={MOTION_CONFIG.inView}
                transition={{
                  duration: 0.35,
                  delay: idx * 0.06,
                  ease: MOTION_CONFIG.easings.easeOut,
                }}
                className="preserve-3d"
              >
                <motion.div
                  animate={hoverAnimate}
                  transition={hoverTransition}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                  onFocus={() => setHoveredId(item.id)}
                  onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                  className="relative h-full group preserve-3d will-change-transform"
                >
                {/* Hover ambient 3D shadow floor underneath lifted module */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-x-3 -bottom-2 h-5 rounded-full bg-gradient-to-r blur-md transition-opacity duration-300",
                    style.glowHalo,
                    isHovered ? "opacity-90" : "opacity-0"
                  )}
                />

                <div
                  className={cn(
                    "relative h-full overflow-hidden preserve-3d rounded-2xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm border border-slate-200/90 dark:border-slate-700/80 p-5 text-center transition-colors duration-200",
                    isHovered ? "depth-3 edge-light" : "depth-1 edge-light",
                    style.hoverBorder
                  )}
                >
                  <div
                    aria-hidden="true"
                    className={cn("absolute inset-x-4 top-0 h-1 rounded-b-full", style.topBar)}
                  />

                  <div
                    style={{ transform: "translateZ(26px)" }}
                    className={cn(
                      "mx-auto mt-1 mb-3.5 w-12 h-12 rounded-xl ring-1 flex items-center justify-center transition-transform duration-300 depth-1",
                      style.iconBox,
                      isHovered && "-translate-y-1 scale-110"
                    )}
                  >
                    <Icon size={22} aria-hidden="true" />
                  </div>

                  <div style={{ transform: "translateZ(16px)" }} className="preserve-3d">
                    <h3 className="font-semibold text-sm text-slate-900 dark:text-white mb-1.5">
                      {item.title}
                    </h3>
                  </div>

                    <div style={{ transform: "translateZ(10px)" }} className="preserve-3d">
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
