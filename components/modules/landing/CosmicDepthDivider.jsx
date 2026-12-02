// components/modules/landing/CosmicDepthDivider.jsx
// Interactive 3D vanishing-point moon & starfield transition band between landing sections.
"use client";

import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useTheme } from "@/components/layout/ThemeProvider";
import { useMotionDevOverrides } from "@/components/motion/MotionProvider";
import {
  DepthBackgroundImage,
  useDepthParallax,
} from "@/components/modules/landing/InteractiveParallaxBackdrop";
import { cn } from "@/lib/utils";

const STAR_COUNT = 56;
const FRAME_INTERVAL_MS = 1000 / 30;
const RING_SCALES = [
  { sizeClass: "w-32 h-20 sm:w-44 sm:h-28", opacity: "opacity-30 dark:opacity-35", depth: "far" },
  { sizeClass: "w-56 h-36 sm:w-80 sm:h-48", opacity: "opacity-40 dark:opacity-45", depth: "mid" },
  { sizeClass: "w-80 h-52 sm:w-[32rem] sm:h-72", opacity: "opacity-50 dark:opacity-55", depth: "near" },
];

function createStars() {
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    const angle = (i * 2.399963) % (Math.PI * 2);
    const radius = 0.12 + ((i * 37) % 100) / 100;
    const z = 0.08 + ((i * 53) % 92) / 100;
    const hueIndex = i % 3;
    stars.push({ angle, radius, z, hueIndex });
  }
  return stars;
}

export default function CosmicDepthDivider({ variant = "moon" }) {
  const isMoon = variant === "moon";
  const canvasRef = useRef(null);
  const pointerTargetRef = useRef({ x: 0.5, y: 0.5 });
  const { theme } = useTheme();
  const { simulateReducedMotion } = useMotionDevOverrides();

  const parallax = useDepthParallax({
    maxShift: 26,
    maxTilt: 6,
    spotlightColor:
      theme === "dark" ? "rgba(167, 139, 250, 0.22)" : "rgba(99, 102, 241, 0.16)",
    spotlightRadius: 420,
  });

  const disabled = Boolean(parallax.prefersReducedMotion || simulateReducedMotion);

  const { scrollYProgress } = useScroll({
    target: parallax.containerRef,
    offset: ["start end", "end start"],
  });

  const scrollScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.12, 1.0, 0.86]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext?.("2d");
    if (!ctx) return undefined;

    const stars = createStars();
    const smoothVanish = { x: 0.5, y: 0.5 };
    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;
    let lastTime = 0;

    const starPalette =
      theme === "dark"
        ? ["#e0e7ff", "#c4b5fd", "#5eead4"]
        : ["#4f46e5", "#7c3aed", "#0d9488"];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (now) => {
      const dt = lastTime ? Math.min(now - lastTime, 64) : 33.3;
      lastTime = now;

      smoothVanish.x += (pointerTargetRef.current.x - smoothVanish.x) * 0.08;
      smoothVanish.y += (pointerTargetRef.current.y - smoothVanish.y) * 0.08;

      const vx = width * (0.42 + smoothVanish.x * 0.16);
      const vy = height * (0.42 + smoothVanish.y * 0.16);
      const spread = Math.max(width, height) * 0.55;

      ctx.clearRect(0, 0, width, height);

      const speed = disabled ? 0 : (dt / 1000) * 0.16;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!disabled) {
          s.z += speed * (0.65 + s.radius * 0.55);
          if (s.z > 1) s.z = 0.06;
        }

        // Perspective projection from distant center outward (or receding smoothly)
        const depth = 1 - s.z;
        const proj = 1 / (depth * 3.4 + 0.18);
        const dist = s.radius * spread * proj * 0.24;
        const px = vx + Math.cos(s.angle) * dist;
        const py = vy + Math.sin(s.angle) * dist * 0.68;

        if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;

        const alpha = Math.min(0.92, s.z * 0.95);
        const starR = 0.8 + s.z * 2.1;

        // Subtle perspective streak pointing from vanishing center
        const prevDist = s.radius * spread * (1 / (Math.min(1, depth + 0.07) * 3.4 + 0.18)) * 0.24;
        const tailX = vx + Math.cos(s.angle) * prevDist;
        const tailY = vy + Math.sin(s.angle) * prevDist * 0.68;

        ctx.strokeStyle = starPalette[s.hueIndex];
        ctx.globalAlpha = alpha * (theme === "dark" ? 0.52 : 0.35);
        ctx.lineWidth = Math.max(0.7, starR * 0.55);
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(px, py);
        ctx.stroke();

        ctx.fillStyle = starPalette[s.hueIndex];
        ctx.globalAlpha = alpha * (theme === "dark" ? 0.9 : 0.7);
        ctx.beginPath();
        ctx.arc(px, py, starR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const render = (now) => {
      if (disabled || !isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      if (now - lastTime >= FRAME_INTERVAL_MS) {
        drawFrame(now);
      }
      rafId = window.requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (rafId || disabled || !isVisible || document.hidden) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(render);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    resize();
    drawFrame(performance.now());
    startLoop();

    const ro = new ResizeObserver(() => {
      resize();
      if (disabled) drawFrame(performance.now());
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [disabled, theme]);

  const handlePointerMove = (e) => {
    parallax.onPointerMove(e);
    if (disabled || e.pointerType === "touch") return;
    const rect = parallax.containerRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    pointerTargetRef.current.x = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    pointerTargetRef.current.y = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
  };

  const handlePointerLeave = () => {
    parallax.onPointerLeave();
    pointerTargetRef.current = { x: 0.5, y: 0.5 };
  };

  return (
    <div
      ref={parallax.containerRef}
      aria-hidden="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "group relative overflow-hidden perspective-1000 border-y border-indigo-200/70 dark:border-indigo-900/70",
        isMoon
          ? "h-56 sm:h-72 lg:h-80 bg-indigo-50 dark:bg-slate-950"
          : "h-40 sm:h-52 bg-gradient-to-b from-indigo-50/80 via-violet-50/70 to-white dark:from-slate-950 dark:via-indigo-950/80 dark:to-slate-900"
      )}
    >
      {/* Distant 3D crescent moon & infinite corridor images */}
      {isMoon ? (
        <>
          <DepthBackgroundImage
            src="/images/landing/cosmic-moon-light.jpg"
            sizes="100vw"
            className="dark:hidden"
            layerStyle={parallax.layerStyle}
            spotlightStyle={parallax.spotlightStyle}
            imageClassName="opacity-95 transition-transform duration-500 group-hover:scale-[1.03]"
            scrimClassName="bg-gradient-to-b from-slate-50/45 via-transparent to-white/45"
          />
          <DepthBackgroundImage
            src="/images/landing/cosmic-moon-depth.jpg"
            sizes="100vw"
            className="hidden dark:block"
            layerStyle={parallax.layerStyle}
            spotlightStyle={parallax.spotlightStyle}
            imageClassName="opacity-95 brightness-110 transition-transform duration-500 group-hover:scale-[1.03]"
            scrimClassName="bg-gradient-to-b from-slate-950/45 via-transparent to-slate-900/45"
          />
        </>
      ) : (
        <>
          <DepthBackgroundImage
            src="/images/landing/hero-depth-light.jpg"
            sizes="100vw"
            className="dark:hidden"
            layerStyle={parallax.layerStyle}
            spotlightStyle={parallax.spotlightStyle}
            imageClassName="opacity-65 [mask-image:radial-gradient(ellipse_90%_90%_at_50%_50%,black_35%,transparent_95%)]"
          />
          <DepthBackgroundImage
            src="/images/landing/hero-depth-scene.jpg"
            sizes="100vw"
            className="hidden dark:block"
            layerStyle={parallax.layerStyle}
            spotlightStyle={parallax.spotlightStyle}
            imageClassName="opacity-80 brightness-125 [mask-image:radial-gradient(ellipse_90%_90%_at_50%_50%,black_40%,transparent_95%)]"
          />
        </>
      )}

      {/* Live perspective warp starfield */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ width: "100%", height: "100%" }}
        className="pointer-events-none absolute inset-0 w-full h-full"
      />

      {/* Concentric shrinking 3D perspective portal rings + scroll-linked vanishing zoom */}
      <motion.div
        style={disabled ? undefined : { scale: scrollScale }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center preserve-3d"
      >
        {RING_SCALES.map((ring) => {
          const styleProp =
            ring.depth === "far"
              ? parallax.layerStyle
              : ring.depth === "mid"
                ? parallax.counterLayerStyle
                : parallax.frontLayerStyle;

          return (
            <motion.div
              key={ring.sizeClass}
              style={styleProp}
              className={cn(
                "absolute rounded-full border border-indigo-400/50 dark:border-indigo-300/35 will-change-transform",
                ring.sizeClass,
                ring.opacity
              )}
            />
          );
        })}

        {/* Floating glowing crescent/star vanishing focal halo */}
        <motion.div
          style={parallax.frontLayerStyle}
          className={cn(
            "rounded-full blur-md transition-transform duration-300 group-hover:scale-125",
            isMoon
              ? "w-14 h-14 bg-indigo-300/30 dark:bg-violet-400/30"
              : "w-10 h-10 bg-teal-300/35 dark:bg-indigo-400/35"
          )}
        />
      </motion.div>
    </div>
  );
}
