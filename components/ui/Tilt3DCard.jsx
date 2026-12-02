// components/ui/Tilt3DCard.jsx
"use client";

import { useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

const SPRING_CONFIG = { stiffness: 220, damping: 24, mass: 0.6 };

/**
 * Interactive 3D perspective tilt container powered by Framer Motion.
 * Child elements can set `style={{ transform: "translateZ(24px)" }}` for layered depth.
 */
export default function Tilt3DCard({
  children,
  maxTilt = 7,
  restX = 0,
  restY = 0,
  glare = true,
  className,
  innerClassName,
}) {
  const cardRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, SPRING_CONFIG);
  const smoothY = useSpring(mouseY, SPRING_CONFIG);

  const rotateX = useTransform(smoothY, [0, 1], [restX + maxTilt, restX - maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [restY - maxTilt, restY + maxTilt]);

  const glareX = useTransform(smoothX, [0, 1], [0, 100]);
  const glareY = useTransform(smoothY, [0, 1], [0, 100]);
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.22), transparent 62%)`;

  const handlePointerMove = (e) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    const y = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
    mouseX.set(x);
    mouseY.set(y);
  };

  const handlePointerEnter = (e) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    setIsHovered(true);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={cn("perspective-1000", className)}
    >
      <motion.div
        style={{ rotateX, rotateY }}
        className={cn("relative preserve-3d h-full will-change-transform", innerClassName)}
      >
        {children}

        {glare && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBackground }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none absolute inset-0 rounded-2xl z-20"
          />
        )}
      </motion.div>
    </div>
  );
}
