// components/layout/AppShellStage.jsx
// Interactive 3D landing backdrop shared across all authenticated AppShell modules.
"use client";

import {
  Spatial3DBackground,
  useDepthParallax,
} from "@/components/modules/landing/InteractiveParallaxBackdrop";

export default function AppShellStage({ children }) {
  const parallax = useDepthParallax({
    maxShift: 22,
    maxTilt: 3.5,
    spotlightColor: "rgba(99, 102, 241, 0.14)",
    spotlightRadius: 480,
  });

  return (
    <div
      ref={parallax.containerRef}
      onPointerMove={parallax.onPointerMove}
      onPointerLeave={parallax.onPointerLeave}
      className="relative flex-1 min-w-0 bg-gradient-hero dark:bg-gradient-hero-dark"
    >
      {/* Keep sticky 3D background fixed cleanly inside the workspace pane without breaking Sidebar sticky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-x-clip z-0"
      >
        <div className="sticky top-16 h-[calc(100vh-4rem)] w-full overflow-hidden">
          <Spatial3DBackground parallax={parallax} subtle />
        </div>
      </div>

      <div className="relative z-10 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-12 max-w-7xl mx-auto w-full">
        {children}
      </div>
    </div>
  );
}
