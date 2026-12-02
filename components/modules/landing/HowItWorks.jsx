// components/modules/landing/HowItWorks.jsx
"use client";

import { motion, useReducedMotion } from "framer-motion";
import { HOW_IT_WORKS_STEPS } from "@/lib/landing/content";
import { MOTION_CONFIG } from "@/lib/motion/config";
import { useDepthParallax } from "@/components/modules/landing/InteractiveParallaxBackdrop";

export default function HowItWorks() {
  const prefersReducedMotion = useReducedMotion();
  const parallax = useDepthParallax({
    maxShift: 18,
    maxTilt: 2.5,
    spotlightColor: "rgba(99, 102, 241, 0.14)",
    spotlightRadius: 440,
  });

  return (
    <section
      id="how-it-works"
      ref={parallax.containerRef}
      onPointerMove={parallax.onPointerMove}
      onPointerLeave={parallax.onPointerLeave}
      className="relative overflow-hidden py-20 bg-gradient-hero dark:bg-gradient-hero-dark"
    >
      {/* Subtle 3D perspective stage */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="hidden sm:block absolute inset-x-0 bottom-0 h-52 opacity-40 dark:opacity-45 [mask-image:linear-gradient(to_top,black_18%,transparent_100%)]"
          style={{ perspective: "900px" }}
        >
          <div
            className="w-full h-full origin-bottom bg-[linear-gradient(to_right,rgba(99,102,241,0.14)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.14)_1px,transparent_1px)] bg-[size:48px_48px]"
            style={{ transform: "rotateX(68deg) scale(1.2)" }}
          />
        </div>
        <motion.div
          style={parallax.counterLayerStyle}
          className="hidden lg:block absolute top-10 right-16 w-28 h-28 rounded-full border border-indigo-300/45 dark:border-indigo-400/20 bg-white/25 dark:bg-indigo-950/30 will-change-transform"
        />
        {parallax.spotlightStyle && (
          <motion.div style={parallax.spotlightStyle} className="absolute inset-0" />
        )}
      </div>

      <div className="section-container relative z-10">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3">
            How it works
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Four steps to set up your arrival checklist, guides, and community matches.
          </p>
        </div>

        <div className="relative">
          {prefersReducedMotion ? (
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-8 left-[12.5%] right-[12.5%] h-0.5 bg-indigo-200 dark:bg-indigo-800"
            />
          ) : (
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={MOTION_CONFIG.inView}
              transition={{
                duration: MOTION_CONFIG.durations.slow / 1000,
                ease: MOTION_CONFIG.easings.easeOut,
              }}
              className="hidden lg:block origin-left absolute top-8 left-[12.5%] right-[12.5%] h-0.5 bg-indigo-300 dark:bg-indigo-700"
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div key={item.step} className="group flex flex-col items-center text-center perspective-1000">
                <div className="relative z-10 mb-5 preserve-3d">
                  <div
                    aria-hidden="true"
                    className="absolute -inset-2 rounded-full border border-indigo-300/60 dark:border-indigo-500/35 bg-white/30 dark:bg-indigo-950/35 transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="relative w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold text-xl depth-2 edge-light transition-transform duration-300 group-hover:-translate-y-1">
                    {item.step}
                  </div>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
