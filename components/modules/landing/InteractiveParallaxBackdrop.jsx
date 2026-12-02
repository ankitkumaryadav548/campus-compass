// components/modules/landing/InteractiveParallaxBackdrop.jsx
// Shared cursor-reactive 3D parallax hook, spotlight, and background image stage for landing sections.
"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

const PARALLAX_SPRING = { stiffness: 165, damping: 24, mass: 0.65 };

export function useDepthParallax({
  maxShift = 22,
  maxTilt = 4.5,
  spotlightColor = "rgba(99, 102, 241, 0.16)",
  spotlightRadius = 420,
} = {}) {
  const containerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [isActive, setIsActive] = useState(false);

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);

  const smoothX = useSpring(pointerX, PARALLAX_SPRING);
  const smoothY = useSpring(pointerY, PARALLAX_SPRING);

  // Back plane (moves opposite cursor for authentic depth)
  const shiftX = useTransform(smoothX, [0, 1], [maxShift, -maxShift]);
  const shiftY = useTransform(smoothY, [0, 1], [maxShift * 0.72, -maxShift * 0.72]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);

  // Mid & front floating planes (counter-move for multi-plane 3D separation)
  const midX = useTransform(smoothX, [0, 1], [-maxShift * 0.6, maxShift * 0.6]);
  const midY = useTransform(smoothY, [0, 1], [-maxShift * 0.45, maxShift * 0.45]);
  const frontX = useTransform(smoothX, [0, 1], [-maxShift * 1.15, maxShift * 1.15]);
  const frontY = useTransform(smoothY, [0, 1], [-maxShift * 0.9, maxShift * 0.9]);

  // Interactive 3D radial cursor spotlight
  const spotX = useTransform(smoothX, [0, 1], [0, 100]);
  const spotY = useTransform(smoothY, [0, 1], [0, 100]);
  const spotlightBg = useMotionTemplate`radial-gradient(${spotlightRadius}px circle at ${spotX}% ${spotY}%, ${spotlightColor}, transparent 72%)`;

  const onPointerMove = (e) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;

    const nx = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    const ny = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
    pointerX.set(nx);
    pointerY.set(ny);
    if (!isActive) setIsActive(true);
  };

  const onPointerLeave = () => {
    setIsActive(false);
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  return {
    containerRef,
    prefersReducedMotion,
    isActive,
    onPointerMove,
    onPointerLeave,
    layerStyle: prefersReducedMotion
      ? undefined
      : {
          x: shiftX,
          y: shiftY,
          rotateX,
          rotateY,
        },
    counterLayerStyle: prefersReducedMotion
      ? undefined
      : {
          x: midX,
          y: midY,
          rotateX,
          rotateY,
        },
    frontLayerStyle: prefersReducedMotion
      ? undefined
      : {
          x: frontX,
          y: frontY,
        },
    tiltStyle: prefersReducedMotion
      ? undefined
      : {
          rotateX,
          rotateY,
        },
    spotlightStyle: prefersReducedMotion
      ? undefined
      : {
          backgroundImage: spotlightBg,
          opacity: isActive ? 1 : 0.35,
          transition: "opacity 250ms ease-out",
        },
  };
}

export function DepthBackgroundImage({
  src,
  sizes = "100vw",
  priority = false,
  layerStyle,
  spotlightStyle,
  className,
  imageClassName,
  scrimClassName,
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden perspective-1000", className)}
    >
      <motion.div
        style={layerStyle}
        className="absolute -inset-8 will-change-transform preserve-3d"
      >
        <Image
          src={src}
          alt=""
          fill
          priority={priority}
          sizes={sizes}
          className={cn("object-cover select-none", imageClassName)}
        />
      </motion.div>

      {scrimClassName && <div className={cn("absolute inset-0", scrimClassName)} />}

      {spotlightStyle && (
        <motion.div
          style={spotlightStyle}
          className="absolute inset-0"
        />
      )}
    </div>
  );
}

export function Spatial3DBackground({
  parallax,
  priority = false,
  subtle = false,
}) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Light-mode 3D spatial orbital rings & glass cubes background */}
      <DepthBackgroundImage
        src="/images/landing/hero-depth-light.jpg"
        priority={priority}
        sizes="100vw"
        className="dark:hidden"
        layerStyle={parallax.layerStyle}
        spotlightStyle={parallax.spotlightStyle}
        imageClassName={cn("object-right", subtle ? "opacity-75" : "opacity-90")}
        scrimClassName={
          subtle
            ? "bg-gradient-to-r from-indigo-50/85 via-indigo-50/55 to-white/25"
            : "bg-gradient-to-r from-indigo-50/88 via-indigo-50/42 to-transparent"
        }
      />

      {/* Dark-mode deep indigo 3D spatial backdrop */}
      <DepthBackgroundImage
        src="/images/landing/hero-depth-scene.jpg"
        priority={priority}
        sizes="100vw"
        className="hidden dark:block"
        layerStyle={parallax.layerStyle}
        spotlightStyle={parallax.spotlightStyle}
        imageClassName={cn(
          "brightness-125 contrast-110 [mask-image:radial-gradient(ellipse_88%_92%_at_70%_50%,black_55%,transparent_98%)]",
          subtle ? "opacity-75" : "opacity-90"
        )}
        scrimClassName={
          subtle
            ? "bg-gradient-to-r from-slate-950/75 via-slate-950/35 to-slate-950/15"
            : "bg-gradient-to-r from-slate-950/70 via-slate-950/15 to-transparent"
        }
      />

      {/* Luminous dark-mode 3D radial aura */}
      <div className="hidden dark:flex items-center justify-end absolute inset-y-0 right-[6%]">
        <motion.div
          style={parallax.counterLayerStyle}
          className="w-[360px] h-[360px] lg:w-[500px] lg:h-[500px] rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.34)_0%,rgba(20,184,166,0.16)_42%,transparent_72%)] blur-2xl will-change-transform"
        />
      </div>

      {/* Subtle 3D architectural perspective floor grid */}
      <div
        className="hidden sm:block absolute inset-x-0 bottom-0 h-56 [mask-image:linear-gradient(to_top,black_22%,transparent_100%)]"
        style={{ perspective: "900px" }}
      >
        <div
          className="w-full h-full origin-bottom opacity-35 dark:opacity-75 bg-[linear-gradient(to_right,rgba(99,102,241,0.16)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.16)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(129,140,248,0.32)_1px,transparent_1px),linear-gradient(to_bottom,rgba(45,212,191,0.26)_1px,transparent_1px)] bg-[size:48px_48px]"
          style={{ transform: "rotateX(68deg) scale(1.25)" }}
        />
      </div>

      {/* Multi-plane floating frosted 3D depth accents */}
      <motion.div
        style={parallax.counterLayerStyle}
        className={cn(
          "hidden lg:block absolute top-16 right-[10%] w-24 h-24 rounded-2xl border border-indigo-300/50 dark:border-indigo-300/55 bg-white/35 dark:bg-indigo-400/15 rotate-12 depth-1 dark:shadow-[0_0_24px_rgba(129,140,248,0.28)] will-change-transform",
          !subtle && "backdrop-blur-sm"
        )}
      />
      <motion.div
        style={parallax.frontLayerStyle}
        className={cn(
          "hidden lg:block absolute bottom-20 left-[46%] w-16 h-16 rounded-2xl border border-teal-300/55 dark:border-teal-300/60 bg-white/30 dark:bg-teal-400/15 -rotate-12 depth-2 dark:shadow-[0_0_22px_rgba(45,212,191,0.28)] will-change-transform",
          !subtle && "backdrop-blur-sm"
        )}
      />
      <motion.div
        style={parallax.frontLayerStyle}
        className={cn(
          "hidden lg:block absolute top-1/3 left-[49%] w-12 h-12 rounded-full border border-violet-300/50 dark:border-violet-300/55 bg-white/25 dark:bg-violet-400/15 depth-1 dark:shadow-[0_0_20px_rgba(167,139,250,0.28)] will-change-transform",
          !subtle && "backdrop-blur-sm"
        )}
      />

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
  );
}
