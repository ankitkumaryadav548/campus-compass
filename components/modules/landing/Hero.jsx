// components/modules/landing/Hero.jsx
"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";
import { MOTION_CONFIG } from "@/lib/motion/config";
import { HERO_CONTENT } from "@/lib/landing/content";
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
  const { headline, subtext, primaryCta, secondaryCta, caption, globeCaption, exampleCard } = HERO_CONTENT;
  const globeDelaySec = (MOTION_CONFIG.staggerStepMs * 3) / 1000;

  return (
    <section className="relative lg:min-h-[85vh] lg:flex lg:items-center bg-gradient-hero dark:bg-gradient-hero-dark overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className="blob w-96 h-96 bg-indigo-300 dark:bg-indigo-700 top-10 -left-20" />
        <div
          className="blob w-80 h-80 bg-violet-300 dark:bg-violet-800 top-40 right-10"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="blob w-72 h-72 bg-teal-200 dark:bg-teal-900 bottom-10 left-1/3"
          style={{ animationDelay: "4s" }}
        />
      </div>

      <div className="section-container relative z-10 pt-5 pb-12 sm:py-16 lg:py-20 grid lg:grid-cols-2 gap-6 lg:gap-12 items-center">
        <Stagger>
          <StaggerItem>
            <h1 className="text-3xl sm:text-5xl lg:text-display-lg font-extrabold text-slate-900 dark:text-white leading-tight mb-3 sm:mb-5">
              {headline}
            </h1>
          </StaggerItem>

          <StaggerItem>
            <p className="text-sm sm:text-lg text-slate-700 dark:text-slate-200 mb-5 sm:mb-7 max-w-lg leading-relaxed">
              {subtext}
            </p>
          </StaggerItem>

          <StaggerItem>
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
              <Button
                as={Link}
                href={primaryCta.href}
                variant="primary"
                size="md"
                className="px-4 py-2.5 sm:px-6 sm:py-3 sm:text-base sm:min-h-[50px]"
              >
                {primaryCta.label}
              </Button>
              <Button
                as="a"
                href={secondaryCta.href}
                variant="secondary"
                size="md"
                className="px-4 py-2.5 sm:px-6 sm:py-3 sm:text-base sm:min-h-[50px]"
              >
                {secondaryCta.label}
              </Button>
            </div>
            <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">
              {caption}
            </p>
          </StaggerItem>
        </Stagger>

        <FadeIn
          delay={globeDelaySec}
          y={MOTION_CONFIG.distances.yMedium}
          className="relative flex flex-col items-center justify-center"
        >
          <div className="relative flex flex-col items-center justify-center">
            <Hero3DGlobe className={GLOBE_SIZE_CLASS} />

            <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-200 text-center">
              {globeCaption}
            </p>

            <div className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 px-3 py-1 text-[11px] font-medium text-slate-800 dark:text-slate-100 depth-1 whitespace-nowrap">
              Drag horizontally to rotate
            </div>
          </div>

          <div className="mt-4 lg:mt-0 lg:absolute lg:-bottom-6 lg:-right-2 z-10 w-full max-w-[290px]">
            <Tilt3DCard maxTilt={8} restX={4} restY={-8} glare className="w-full">
              <div className="relative preserve-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 depth-3 edge-light p-4">
                <div
                  style={{ transform: "translateZ(14px)" }}
                  className="flex items-center justify-between gap-2 mb-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center text-lg">
                      🇺🇬
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-900 dark:text-white">
                        {exampleCard.name}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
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
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
