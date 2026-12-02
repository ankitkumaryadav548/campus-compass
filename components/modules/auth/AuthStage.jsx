"use client";
// components/modules/auth/AuthStage.jsx
// Wraps authentication pages with the interactive 3D landing backdrop and color palette.

import {
  Spatial3DBackground,
  useDepthParallax,
} from "@/components/modules/landing/InteractiveParallaxBackdrop";

export default function AuthStage({ children }) {
  const parallax = useDepthParallax({
    maxShift: 24,
    maxTilt: 3.5,
    spotlightColor: "rgba(99, 102, 241, 0.16)",
    spotlightRadius: 480,
  });

  return (
    <div
      ref={parallax.containerRef}
      onPointerMove={parallax.onPointerMove}
      onPointerLeave={parallax.onPointerLeave}
      className="relative min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row bg-gradient-hero dark:bg-gradient-hero-dark overflow-hidden"
    >
      <Spatial3DBackground parallax={parallax} priority />
      <div className="relative z-10 flex-1 flex flex-col lg:flex-row w-full">
        {children}
      </div>
    </div>
  );
}
