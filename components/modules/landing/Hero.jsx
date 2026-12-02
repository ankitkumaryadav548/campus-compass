// components/modules/landing/Hero.jsx
"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Clock } from "lucide-react";
import { MOTION_CONFIG } from "@/lib/motion/config";
import { HERO_CONTENT } from "@/lib/landing/content";
import {
  Spatial3DBackground,
  useDepthParallax,
} from "@/components/modules/landing/InteractiveParallaxBackdrop";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import FadeIn from "@/components/motion/FadeIn";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Tilt3DCard from "@/components/ui/Tilt3DCard";

const GLOBE_SIZE_CLASS = "w-[250px] h-[250px] sm:w-[350px] sm:h-[350px] lg:w-[420px] lg:h-[420px]";

function GlobePlaceholder() {
  return (
    <div
      aria-hidden="true"
      className={`${GLOBE_SIZE_CLASS} flex items-center justify-center`}
    >
      <div className="w-[74%] h-[74%] rounded-full bg-indigo-100/80 dark:bg-indigo-950/80 border border-indigo-200/80 dark:border-indigo-800/60" />
    </div>
  );
}

const Hero3DGlobe = dynamic(() => import("@/components/ui/Hero3DGlobe"), {
  ssr: false,
  loading: () => <GlobePlaceholder />,
});

export default function Hero() {
  const { headline, subtext, primaryCta, secondaryCta, caption, exampleCard } = HERO_CONTENT;
  const globeDelaySec = (MOTION_CONFIG.staggerStepMs * 3) / 1000;
  const parallax = useDepthParallax({
    maxShift: 26,
    maxTilt: 4,
    spotlightColor: "rgba(99, 102, 241, 0.16)",
    spotlightRadius: 480,
  });

  return (
    <section
      ref={parallax.containerRef}
      onPointerMove={parallax.onPointerMove}
      onPointerLeave={parallax.onPointerLeave}
      className="relative lg:min-h-[85vh] lg:flex lg:items-center bg-gradient-hero dark:bg-gradient-hero-dark overflow-hidden"
    >
      <Spatial3DBackground parallax={parallax} priority />

      <div className="section-container relative z-10 pt-5 pb-12 sm:py-16 lg:py-20 grid lg:grid-cols-2 gap-6 lg:gap-12 items-center">
        <div className="perspective-1000">
          <motion.div
            style={parallax.tiltStyle}
            className="preserve-3d"
          >
            <Stagger className="preserve-3d">
              <StaggerItem className="preserve-3d">
                <div style={{ transform: "translateZ(42px)" }} className="preserve-3d">
                  <motion.div
                    animate={parallax.prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
                    transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
                    className="will-change-transform"
                  >
                    <h1 className="text-3xl sm:text-5xl lg:text-display-lg font-extrabold leading-tight mb-3 sm:mb-5 bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 via-violet-700 to-teal-700 dark:from-indigo-300 dark:via-violet-300 dark:to-teal-300 hover:from-teal-700 hover:via-indigo-700 hover:to-violet-700 dark:hover:from-teal-200 dark:hover:via-indigo-200 dark:hover:to-violet-300 transition-colors duration-300 drop-shadow-[0_10px_22px_rgba(79,70,229,0.16)] dark:drop-shadow-[0_12px_26px_rgba(15,10,45,0.65)]">
                      {headline}
                    </h1>
                  </motion.div>
                </div>
              </StaggerItem>

              <StaggerItem className="preserve-3d">
                <div style={{ transform: "translateZ(20px)" }} className="preserve-3d">
                  <motion.div
                    animate={parallax.prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
                    transition={{ duration: 4.4, delay: 0.35, repeat: Infinity, ease: "easeInOut" }}
                    className="will-change-transform"
                  >
                    <p className="text-sm sm:text-lg font-medium mb-5 sm:mb-7 max-w-lg leading-relaxed bg-clip-text text-transparent bg-gradient-to-r from-emerald-700 via-purple-700 to-violet-800 dark:from-emerald-300 dark:via-white dark:to-purple-300 hover:from-purple-700 hover:via-emerald-700 hover:to-purple-800 dark:hover:from-white dark:hover:via-emerald-200 dark:hover:to-purple-200 drop-shadow-[0_1px_1px_rgba(255,255,255,0.95)] dark:drop-shadow-[0_2px_10px_rgba(15,10,45,0.65)] transition-colors duration-200">
                      {subtext}
                    </p>
                  </motion.div>
                </div>
              </StaggerItem>

              <StaggerItem className="preserve-3d">
                <div style={{ transform: "translateZ(52px)" }} className="preserve-3d">
                  <motion.div
                    animate={parallax.prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
                    transition={{ duration: 4.4, delay: 0.65, repeat: Infinity, ease: "easeInOut" }}
                    className="will-change-transform preserve-3d"
                  >
                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
                      <Button
                        as={Link}
                        href={primaryCta.href}
                        variant="primary"
                        size="md"
                        className="px-4 py-2.5 sm:px-6 sm:py-3 sm:text-base sm:min-h-[50px] bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 hover:from-teal-600 hover:via-indigo-600 hover:to-violet-600 depth-3 edge-light"
                      >
                        {primaryCta.label}
                      </Button>
                      <Button
                        as="a"
                        href={secondaryCta.href}
                        variant="secondary"
                        size="md"
                        className="px-4 py-2.5 sm:px-6 sm:py-3 sm:text-base sm:min-h-[50px] bg-white/85 dark:bg-slate-900/80 border-indigo-400 dark:border-indigo-500/70 text-indigo-800 dark:text-indigo-200 hover:border-teal-600 hover:text-teal-800 hover:bg-teal-50/95 dark:hover:border-teal-400 dark:hover:text-teal-200 dark:hover:bg-teal-950/60 depth-2 edge-light"
                      >
                        {secondaryCta.label}
                      </Button>
                    </div>

                    <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-100/95 via-white/95 to-purple-100/95 dark:from-emerald-950/90 dark:via-slate-900/90 dark:to-purple-950/90 backdrop-blur-md border border-emerald-300/85 dark:border-purple-400/55 hover:border-purple-400 dark:hover:border-emerald-400 px-3.5 py-1.5 text-xs font-semibold text-purple-950 dark:text-white depth-1 edge-light transition-all duration-200 hover:-translate-y-0.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
                      <span>{caption}</span>
                    </div>
                  </motion.div>
                </div>
              </StaggerItem>
            </Stagger>
          </motion.div>
        </div>

        <FadeIn
          delay={globeDelaySec}
          y={MOTION_CONFIG.distances.yMedium}
          className="relative flex flex-col items-center justify-center"
        >
          <div className="relative flex flex-col items-center justify-center">
            <Hero3DGlobe className={GLOBE_SIZE_CLASS} />
          </div>

          <div className="mt-4 lg:mt-0 lg:absolute lg:-bottom-6 lg:-right-2 z-10 w-full max-w-[290px]">
            <motion.div
              animate={parallax.prefersReducedMotion ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="will-change-transform"
            >
              <Tilt3DCard maxTilt={8} restX={4} restY={-8} glare className="w-full">
                <div className="relative overflow-hidden preserve-3d rounded-2xl bg-white dark:bg-slate-900 border border-indigo-200/90 dark:border-indigo-700/70 hover:border-teal-400 dark:hover:border-teal-500 transition-colors duration-200 depth-3 edge-light p-4">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-4 top-0 h-1 rounded-b-full bg-gradient-to-r from-indigo-500 via-teal-500 to-amber-500"
                  />
                  <div
                    style={{ transform: "translateZ(14px)" }}
                    className="flex items-center justify-between gap-2 mb-3 pt-1"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/60 dark:to-orange-900/50 ring-1 ring-amber-300/60 dark:ring-amber-700/50 flex items-center justify-center text-lg">
                        🇺🇬
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-900 dark:text-white">
                          {exampleCard.name}
                        </p>
                        <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
                          {exampleCard.subtitle}
                        </p>
                      </div>
                    </div>
                    <Badge variant="neutral">{exampleCard.badge}</Badge>
                  </div>

                  {exampleCard.tasks.map((task) => {
                    const isMatched = task.status === "matched";
                    return (
                      <div
                        key={task.label}
                        className="flex items-center gap-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0"
                      >
                        {isMatched ? (
                          <CheckCircle2 size={14} className="text-teal-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
                        ) : (
                          <Clock size={14} className="text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                        )}
                        <span className="flex-1 text-xs text-slate-800 dark:text-slate-100">
                          {task.label}
                        </span>
                        <Badge variant={isMatched ? "info" : "warning"}>
                          {task.status}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </Tilt3DCard>
            </motion.div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
