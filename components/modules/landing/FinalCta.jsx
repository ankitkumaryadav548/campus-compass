// components/modules/landing/FinalCta.jsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CTA_CONTENT } from "@/lib/landing/content";
import {
  DepthBackgroundImage,
  useDepthParallax,
} from "@/components/modules/landing/InteractiveParallaxBackdrop";
import Button from "@/components/ui/Button";

export default function FinalCta() {
  const parallax = useDepthParallax({
    maxShift: 26,
    maxTilt: 5,
    spotlightColor: "rgba(199, 210, 254, 0.22)",
    spotlightRadius: 380,
  });

  return (
    <section className="py-20 bg-white dark:bg-slate-900">
      <div className="section-container">
        <div
          ref={parallax.containerRef}
          onPointerMove={parallax.onPointerMove}
          onPointerLeave={parallax.onPointerLeave}
          className="relative overflow-hidden rounded-3xl bg-indigo-900 dark:bg-indigo-950 p-10 md:p-14 text-center depth-3 edge-light"
        >
          <DepthBackgroundImage
            src="/images/landing/cta-campus-3d.jpg"
            sizes="(max-width: 1280px) 100vw, 1200px"
            layerStyle={parallax.layerStyle}
            spotlightStyle={parallax.spotlightStyle}
            imageClassName="opacity-95"
            scrimClassName="bg-[radial-gradient(ellipse_62%_70%_at_50%_50%,rgba(30,27,75,0.78)_0%,rgba(49,46,129,0.52)_58%,rgba(49,46,129,0.34)_100%)]"
          />

          <motion.div
            aria-hidden="true"
            style={parallax.counterLayerStyle}
            className="pointer-events-none hidden md:block absolute -top-12 right-12 w-32 h-32 rounded-full border border-white/25 bg-white/10 backdrop-blur-sm will-change-transform"
          />
          <motion.div
            aria-hidden="true"
            style={parallax.frontLayerStyle}
            className="pointer-events-none hidden md:block absolute -bottom-10 left-10 w-24 h-24 rounded-2xl border border-teal-200/30 bg-teal-400/10 backdrop-blur-sm rotate-12 will-change-transform"
          />

          <div className="relative z-10 max-w-xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
              {CTA_CONTENT.heading}
            </h2>
            <p className="text-indigo-50 mb-8">
              {CTA_CONTENT.subtext}
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button
                as={Link}
                href={CTA_CONTENT.primaryHref}
                variant="ghost"
                size="lg"
                className="bg-white text-primary-700 hover:bg-indigo-50 dark:text-primary-700 dark:hover:bg-indigo-50 border-0 depth-1"
              >
                {CTA_CONTENT.primaryLabel}
              </Button>
              <Button
                as={Link}
                href={CTA_CONTENT.secondaryHref}
                variant="ghost"
                size="lg"
                className="border-2 border-white/60 text-white hover:bg-white/10 dark:text-white dark:hover:bg-white/10"
              >
                {CTA_CONTENT.secondaryLabel}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
