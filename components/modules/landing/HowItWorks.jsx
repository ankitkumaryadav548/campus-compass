// components/modules/landing/HowItWorks.jsx
"use client";

import { motion, useReducedMotion } from "framer-motion";
import { HOW_IT_WORKS_STEPS } from "@/lib/landing/content";
import { MOTION_CONFIG } from "@/lib/motion/config";

export default function HowItWorks() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="how-it-works" className="py-20 bg-gradient-hero dark:bg-gradient-hero-dark">
      <div className="section-container">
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
              <div key={item.step} className="flex flex-col items-center text-center">
                <div className="relative z-10 w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold text-xl depth-2 edge-light mb-5">
                  {item.step}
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
