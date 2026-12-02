// components/motion/GlobalCursorTrail.jsx
// App-wide compact red dragon spring-chain cursor trail for fine pointers (stops RAF when idle).
"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useTheme } from "@/components/layout/ThemeProvider";
import { useMotionDevOverrides } from "@/components/motion/MotionProvider";

const CHAIN_LENGTH = 15;
const SEGMENT_EASE = 0.52;
const MAX_SEGMENT_GAP = 5.2;
const SETTLE_THRESHOLD_SQ = 0.25;
const RIPPLE_LIFETIME_MS = 340;

const PALETTES = {
  light: {
    head: "#dc2626",
    headAccent: "#d97706",
    eye: "#fef08a",
    glow: "rgba(220, 38, 38, 0.28)",
    belly: "rgba(245, 158, 11, 0.72)",
    bodyHead: "rgba(220, 38, 38, 0.86)",
    bodyMid: "rgba(234, 88, 12, 0.74)",
    bodyTail: "rgba(159, 18, 57, 0.55)",
    fin: "rgba(217, 119, 6, 0.78)",
    fadeEnd: "rgba(220, 38, 38, 0)",
    ripple: "rgba(220, 38, 38, 0.42)",
  },
  dark: {
    head: "#ef4444",
    headAccent: "#fbbf24",
    eye: "#fef9c3",
    glow: "rgba(239, 68, 68, 0.34)",
    belly: "rgba(251, 191, 36, 0.80)",
    bodyHead: "rgba(239, 68, 68, 0.90)",
    bodyMid: "rgba(249, 115, 22, 0.78)",
    bodyTail: "rgba(190, 18, 60, 0.60)",
    fin: "rgba(251, 191, 36, 0.85)",
    fadeEnd: "rgba(239, 68, 68, 0)",
    ripple: "rgba(251, 146, 60, 0.48)",
  },
};

export default function GlobalCursorTrail() {
  const canvasRef = useRef(null);
  const { theme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const { simulateReducedMotion } = useMotionDevOverrides();
  const [isFinePointer, setIsFinePointer] = useState(false);

  const disabled = Boolean(prefersReducedMotion || simulateReducedMotion);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(pointer: fine)");
    const update = () => setIsFinePointer(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (disabled || !isFinePointer) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext?.("2d");
    if (!ctx) return undefined;

    const palette = theme === "dark" ? PALETTES.dark : PALETTES.light;
    const target = { x: 0, y: 0, active: false };
    const nodes = Array.from({ length: CHAIN_LENGTH }, () => ({ x: 0, y: 0 }));
    const ripples = [];
    let headingAngle = -Math.PI / 4;
    let rafId = null;
    let lastTime = 0;
    let width = 0;
    let height = 0;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    };

    const drawDragonHead = (hx, hy, angle, motionScale) => {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(angle);

      // Swept-back crimson-gold horns
      ctx.strokeStyle = palette.headAccent;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-2, side * 2.4);
        ctx.quadraticCurveTo(-6.5, side * (5.2 + motionScale * 1.2), -10.5, side * (4.2 + motionScale * 1.4));
        ctx.stroke();

        // Delicate fiery whiskers
        ctx.strokeStyle = palette.belly;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(2, side * 1.8);
        ctx.quadraticCurveTo(-1, side * 6.5, -5.5, side * 7.8);
        ctx.stroke();
        ctx.strokeStyle = palette.headAccent;
        ctx.lineWidth = 1.6;
      }

      // Stylized snout & crest
      ctx.fillStyle = palette.head;
      ctx.beginPath();
      ctx.moveTo(6.2, 0);
      ctx.lineTo(-1.2, -3.8);
      ctx.lineTo(-4.8, 0);
      ctx.lineTo(-1.2, 3.8);
      ctx.closePath();
      ctx.fill();

      // Glowing amber eyes
      ctx.fillStyle = palette.eye;
      ctx.beginPath();
      ctx.arc(1.2, -1.6, 0.95, 0, Math.PI * 2);
      ctx.arc(1.2, 1.6, 0.95, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawFrame = (now) => {
      const dt = lastTime ? Math.min(now - lastTime, 48) : 16.67;
      lastTime = now;
      const frameScale = dt / 16.67;
      const segLerp = 1 - Math.pow(1 - SEGMENT_EASE, frameScale);

      ctx.clearRect(0, 0, width, height);

      while (ripples.length > 0 && now - ripples[0].t > RIPPLE_LIFETIME_MS) {
        ripples.shift();
      }

      if (!target.active) {
        stopLoop();
        return;
      }

      const prevHeadDx = target.x - nodes[2].x;
      const prevHeadDy = target.y - nodes[2].y;
      if (prevHeadDx * prevHeadDx + prevHeadDy * prevHeadDy > 1.5) {
        const desiredAngle = Math.atan2(prevHeadDy, prevHeadDx);
        let diff = desiredAngle - headingAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        headingAngle += diff * 0.35;
      }

      // Pin head directly onto cursor tip; body segments chase closely
      nodes[0].x = target.x;
      nodes[0].y = target.y;

      let maxSpreadSq = 0;

      for (let i = 1; i < CHAIN_LENGTH; i++) {
        const prev = nodes[i - 1];
        const curr = nodes[i];
        curr.x += (prev.x - curr.x) * segLerp;
        curr.y += (prev.y - curr.y) * segLerp;

        const dx = curr.x - prev.x;
        const dy = curr.y - prev.y;
        const distSq = dx * dx + dy * dy;
        if (distSq > MAX_SEGMENT_GAP * MAX_SEGMENT_GAP) {
          const dist = Math.sqrt(distSq);
          const ratio = MAX_SEGMENT_GAP / dist;
          curr.x = prev.x + dx * ratio;
          curr.y = prev.y + dy * ratio;
        }
        if (distSq > maxSpreadSq) {
          maxSpreadSq = distSq;
        }
      }

      const motionScale = Math.min(1, Math.sqrt(maxSpreadSq) / MAX_SEGMENT_GAP);

      // Tapered segmented dragon body + glowing dorsal belly spine
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let i = CHAIN_LENGTH - 1; i >= 1; i--) {
        const curr = nodes[i];
        const next = nodes[i - 1];
        const progress = 1 - i / CHAIN_LENGTH;
        const segX = next.x - curr.x;
        const segY = next.y - curr.y;
        const segLen = Math.hypot(segX, segY);

        ctx.beginPath();
        ctx.moveTo(curr.x, curr.y);
        ctx.lineTo(next.x, next.y);
        ctx.strokeStyle =
          i <= 4 ? palette.bodyHead : i <= 9 ? palette.bodyMid : palette.bodyTail;
        ctx.globalAlpha = 0.38 + progress * 0.56;
        ctx.lineWidth = Math.max(1.2, progress * 6.8);
        ctx.stroke();

        // Warm gold ember core along upper dragon spine
        if (i <= 10) {
          ctx.beginPath();
          ctx.moveTo(curr.x, curr.y);
          ctx.lineTo(next.x, next.y);
          ctx.strokeStyle = palette.belly;
          ctx.globalAlpha = progress * 0.58;
          ctx.lineWidth = Math.max(0.8, progress * 2.2);
          ctx.stroke();
        }

        // Dorsal dragon spikes on alternate moving segments
        if (segLen > 0.6 && i >= 2 && i <= 11 && i % 2 === 0) {
          const nx = -segY / segLen;
          const ny = segX / segLen;
          const wave = Math.sin(now * 0.015 + i * 0.9) * 0.4;
          const sideSign = i % 4 === 0 ? 1 : -1;
          const finHeight = (2.8 + progress * 3.8) * motionScale;

          if (finHeight > 0.7) {
            ctx.fillStyle = palette.fin;
            ctx.globalAlpha = progress * 0.82;
            ctx.beginPath();
            ctx.moveTo(next.x, next.y);
            ctx.lineTo(
              (curr.x + next.x) * 0.5 + nx * sideSign * (finHeight + wave),
              (curr.y + next.y) * 0.5 + ny * sideSign * (finHeight + wave)
            );
            ctx.lineTo(curr.x, curr.y);
            ctx.closePath();
            ctx.fill();
          }
        }
      }

      // Fiery crimson tail barb tip when extended
      if (motionScale > 0.15) {
        const tip = nodes[CHAIN_LENGTH - 1];
        const prevTip = nodes[CHAIN_LENGTH - 2];
        const tAngle = Math.atan2(tip.y - prevTip.y, tip.x - prevTip.x);
        ctx.save();
        ctx.translate(tip.x, tip.y);
        ctx.rotate(tAngle);
        ctx.fillStyle = palette.headAccent;
        ctx.globalAlpha = motionScale * 0.85;
        ctx.beginPath();
        ctx.moveTo(5, 0);
        ctx.lineTo(-1, -2.5);
        ctx.lineTo(-2, 0);
        ctx.lineTo(-1, 2.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // Ambient ember glow & dragon head anchored directly on cursor
      const head = nodes[0];
      const glowGrad = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 14);
      glowGrad.addColorStop(0, palette.glow);
      glowGrad.addColorStop(1, palette.fadeEnd);

      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(head.x, head.y, 14, 0, Math.PI * 2);
      ctx.fill();

      drawDragonHead(head.x, head.y, headingAngle, motionScale);

      // Fiery ember click ripple
      for (let i = 0; i < ripples.length; i++) {
        const ripple = ripples[i];
        const t = (now - ripple.t) / RIPPLE_LIFETIME_MS;
        const radius = 6 + t * 22;
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = palette.ripple;
        ctx.globalAlpha = Math.max(0, (1 - t) * 0.88);
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (maxSpreadSq <= SETTLE_THRESHOLD_SQ && ripples.length === 0) {
        stopLoop();
        return;
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    const ensureRunning = () => {
      if (document.hidden || rafId !== null) return;
      rafId = window.requestAnimationFrame(drawFrame);
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      const x = e.clientX;
      const y = e.clientY;

      if (!target.active) {
        target.active = true;
        for (let i = 0; i < CHAIN_LENGTH; i++) {
          nodes[i].x = x;
          nodes[i].y = y;
        }
      }

      target.x = x;
      target.y = y;
      ensureRunning();
    };

    const onPointerDown = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      if (!target.active) {
        target.active = true;
        for (let i = 0; i < CHAIN_LENGTH; i++) {
          nodes[i].x = e.clientX;
          nodes[i].y = e.clientY;
        }
      }
      target.x = e.clientX;
      target.y = e.clientY;
      ripples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      ensureRunning();
    };

    const clearAndStop = () => {
      target.active = false;
      ripples.length = 0;
      stopLoop();
      ctx.clearRect(0, 0, width, height);
    };

    const onVisibilityChange = () => {
      if (document.hidden) clearAndStop();
    };

    window.addEventListener("resize", syncSize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("blur", clearAndStop);
    document.addEventListener("mouseleave", clearAndStop);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearAndStop();
      window.removeEventListener("resize", syncSize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("blur", clearAndStop);
      document.removeEventListener("mouseleave", clearAndStop);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [disabled, isFinePointer, theme]);

  if (disabled || !isFinePointer) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ width: "100%", height: "100%" }}
      className="fixed inset-0 w-full h-full pointer-events-none z-[60]"
    />
  );
}
