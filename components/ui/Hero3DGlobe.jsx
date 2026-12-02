// components/ui/Hero3DGlobe.jsx
// Interactive 3D dotted globe using Natural Earth 1:110m land polygons (Public Domain).
"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useTheme } from "@/components/layout/ThemeProvider";

const DEG_TO_RAD = Math.PI / 180;
const FRAME_INTERVAL_MS = 1000 / 30;
const CARDINALS = ["N", "E", "S", "W"];

const HUB = { label: "Campus (India)", lat: 24.5, lon: 78.0, color: "#059669" };

const PRIMARY_ROUTES = [
  { label: "Uganda", lat: 0.3, lon: 32.6, color: "#d97706" },
  { label: "Vietnam", lat: 21.0, lon: 105.8, color: "#e11d48" },
  { label: "Nigeria", lat: 9.1, lon: 7.5, color: "#0284c7" },
  { label: "Kenya", lat: -1.3, lon: 36.8, color: "#f59e0b" },
  { label: "Dubai (UAE)", lat: 25.2, lon: 55.3, color: "#7c3aed" },
  { label: "Papua New Guinea", lat: -6.3, lon: 143.9, color: "#0d9488" },
];

const SECONDARY_ROUTES = [
  { lat: 5.6, lon: -0.2, color: "#3b82f6" },
  { lat: 27.7, lon: 85.3, color: "#8b5cf6" },
  { lat: -6.2, lon: 106.8, color: "#f43f5e" },
];

function buildLandBoxes(polygons) {
  return polygons.map((poly) => {
    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    for (let i = 0; i < poly.length; i++) {
      const pt = poly[i];
      if (!pt || pt.length < 2) continue;
      if (pt[0] < minLon) minLon = pt[0];
      if (pt[0] > maxLon) maxLon = pt[0];
      if (pt[1] < minLat) minLat = pt[1];
      if (pt[1] > maxLat) maxLat = pt[1];
    }
    return { poly, minLon, maxLon, minLat, maxLat };
  });
}

function pointInPolygon(lon, lat, poly) {
  if (!poly || poly.length < 3) return false;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const pi = poly[i];
    const pj = poly[j];
    if (!pi || !pj) continue;
    const [xi, yi] = pi;
    const [xj, yj] = pj;
    const intersects =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function isLand(lat, lon, landBoxes) {
  for (let i = 0; i < landBoxes.length; i++) {
    const box = landBoxes[i];
    if (!box) continue;
    if (lon < box.minLon || lon > box.maxLon || lat < box.minLat || lat > box.maxLat) continue;
    if (pointInPolygon(lon, lat, box.poly)) return true;
  }
  return false;
}

function latLonToVec(latDeg, lonDeg, radius = 1) {
  const lat = latDeg * DEG_TO_RAD;
  const lon = lonDeg * DEG_TO_RAD;
  const cosLat = Math.cos(lat);
  return [
    radius * cosLat * Math.sin(lon),
    radius * -Math.sin(lat),
    radius * cosLat * Math.cos(lon),
  ];
}

function rotatePoint(vec, rotX, rotY) {
  const [x, y, z] = vec;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = x * cosY + z * sinY;
  const z1 = -x * sinY + z * cosY;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  return [x1, y2, z2];
}

function ringPointAt(angle, ringRadius, tilt, rotX, rotY) {
  const rx = Math.cos(angle) * ringRadius;
  const ry = Math.sin(angle) * ringRadius * Math.sin(tilt);
  const rz = Math.sin(angle) * ringRadius * Math.cos(tilt);
  return rotatePoint([rx, ry, rz], rotX * 0.45, rotY * 0.18);
}

function buildSpherePoints(count, landBoxes = []) {
  const points = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;

    const latDeg = Math.asin(-y) / DEG_TO_RAD;
    const lonDeg = Math.atan2(x, z) / DEG_TO_RAD;
    points.push({ vec: [x, y, z], land: landBoxes.length > 0 && isLand(latDeg, lonDeg, landBoxes) });
  }
  return points;
}

function buildGraticuleLines() {
  const lines = [];
  for (let lat = -60; lat <= 60; lat += 30) {
    const points = [];
    for (let lon = -180; lon <= 180; lon += 6) {
      points.push(latLonToVec(lat, lon, 1.002));
    }
    lines.push({ points, equator: lat === 0 });
  }
  for (let lon = -135; lon <= 180; lon += 45) {
    const points = [];
    for (let lat = -84; lat <= 84; lat += 6) {
      points.push(latLonToVec(lat, lon, 1.002));
    }
    lines.push({ points, equator: false });
  }
  return lines;
}

function buildArcVectors(from, to, steps = 40) {
  const a = latLonToVec(from.lat, from.lon, 1);
  const b = latLonToVec(to.lat, to.lon, 1);
  const arc = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lx = a[0] + (b[0] - a[0]) * t;
    const ly = a[1] + (b[1] - a[1]) * t;
    const lz = a[2] + (b[2] - a[2]) * t;
    const len = Math.hypot(lx, ly, lz) || 1;
    const lift = 1 + Math.sin(t * Math.PI) * 0.25;
    arc.push([(lx / len) * lift, (ly / len) * lift, (lz / len) * lift]);
  }
  return arc;
}

function drawRoundedChip(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, width, height, radius);
  } else {
    ctx.rect(x, y, width, height);
  }
}

function drawSegmentedPath(ctx, points, predicate, strokeStyle, lineWidth, dashed = false) {
  ctx.save();
  ctx.beginPath();
  let active = false;
  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    if (!pt) continue;
    if (predicate(pt)) {
      if (!active) {
        ctx.moveTo(pt.proj[0], pt.proj[1]);
        active = true;
      } else {
        ctx.lineTo(pt.proj[0], pt.proj[1]);
      }
    } else {
      active = false;
    }
  }
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  if (dashed) ctx.setLineDash([4, 6]);
  ctx.stroke();
  ctx.restore();
}

function StaticGlobeFallback({ className }) {
  return (
    <svg
      viewBox="0 0 320 320"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <circle cx="160" cy="160" r="110" className="fill-indigo-100 dark:fill-indigo-950 stroke-indigo-300 dark:stroke-indigo-700" strokeWidth="2" />
      <ellipse cx="160" cy="160" rx="110" ry="44" className="stroke-indigo-300/70 dark:stroke-indigo-700/70" strokeWidth="1.2" />
      <ellipse cx="160" cy="160" rx="52" ry="110" className="stroke-indigo-300/70 dark:stroke-indigo-700/70" strokeWidth="1.2" />
      <circle cx="112" cy="168" r="5" fill="#d97706" />
      <circle cx="122" cy="176" r="5" fill="#f59e0b" />
      <circle cx="144" cy="134" r="5" fill="#7c3aed" />
      <circle cx="206" cy="144" r="5" fill="#e11d48" />
      <circle cx="238" cy="178" r="5" fill="#0d9488" />
      <circle cx="94" cy="152" r="5" fill="#0284c7" />
      <circle cx="176" cy="136" r="6" fill="#059669" />
      <path d="M112 168 Q144 115 176 136" stroke="#d97706" strokeWidth="2" />
      <path d="M122 176 Q152 135 176 136" stroke="#f59e0b" strokeWidth="1.8" />
      <path d="M144 134 Q160 116 176 136" stroke="#7c3aed" strokeWidth="1.8" />
      <path d="M206 144 Q192 122 176 136" stroke="#e11d48" strokeWidth="2" />
      <path d="M238 178 Q210 138 176 136" stroke="#0d9488" strokeWidth="1.8" />
      <path d="M94 152 Q136 105 176 136" stroke="#0284c7" strokeWidth="2" />
    </svg>
  );
}

/**
 * Interactive 3D dotted World Map & Campus Compass canvas.
 * Caps DPR at 2 and FPS at 30, pauses loop offscreen/hidden, and preserves vertical touch scroll.
 */
export default function Hero3DGlobe({ className = "" }) {
  const canvasRef = useRef(null);
  const { theme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [canvasUnavailable, setCanvasUnavailable] = useState(false);
  const themeRef = useRef(theme);
  const redrawRef = useRef(null);
  themeRef.current = theme;

  // Redraw static frame when theme changes under reduced motion
  useEffect(() => {
    if (prefersReducedMotion && redrawRef.current) {
      redrawRef.current();
    }
  }, [theme, prefersReducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setCanvasUnavailable(true);
      return;
    }

    let mounted = true;
    let spherePoints = buildSpherePoints(2200);
    const graticule = buildGraticuleLines();
    const allArcs = [
      ...SECONDARY_ROUTES.map((route) => ({
        ...route,
        fromVec: latLonToVec(route.lat, route.lon, 1),
        points: buildArcVectors(route, HUB),
        primary: false,
      })),
      ...PRIMARY_ROUTES.map((route) => ({
        ...route,
        fromVec: latLonToVec(route.lat, route.lon, 1),
        points: buildArcVectors(route, HUB),
        primary: true,
      })),
    ];
    const hubVec = latLonToVec(HUB.lat, HUB.lon, 1);

    let rotY = -0.92;
    let baseRotX = 0.24;
    let velY = prefersReducedMotion ? 0 : 0.08;
    let velX = 0;
    let dragging = false;
    let activePointerId = null;
    let touchAxis = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let isVisible = true;
    let rafId = 0;
    let width = 360;
    let height = 360;
    let lastFrameTime = performance.now();
    const startTime = performance.now();

    const drawFrame = (now) => {
      if (width <= 0 || height <= 0) return;

      const dt = Math.min(0.1, Math.max(0, (now - lastFrameTime) * 0.001));
      lastFrameTime = now;
      const elapsed = Math.max(0, (now - startTime) * 0.001);
      const isDark = themeRef.current === "dark";

      if (!dragging) {
        if (!prefersReducedMotion) {
          rotY += (velY + 0.09) * dt;
          velY *= Math.pow(0.92, dt * 30);
        }
        baseRotX = Math.max(-0.68, Math.min(0.68, baseRotX + velX * dt * 30));
        velX *= Math.pow(0.88, dt * 30);
      }

      const rotX =
        prefersReducedMotion || dragging
          ? baseRotX
          : baseRotX + Math.sin(elapsed * 0.55) * 0.035;

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2 - 4;
      const radius = Math.min(width, height) * 0.365;
      const fov = 3.0;

      const project = ([x, y, z]) => {
        const scale = fov / (fov - z);
        return [cx + x * radius * scale, cy + y * radius * scale, scale, z];
      };

      const ringConfigs = [
        {
          radius: 1.24,
          tilt: 0.36,
          speed: 0.14,
          dashed: false,
          colorFront: isDark ? "rgba(129, 140, 248, 0.42)" : "rgba(79, 70, 229, 0.30)",
          colorBack: isDark ? "rgba(129, 140, 248, 0.12)" : "rgba(79, 70, 229, 0.10)",
          markers: true,
        },
        {
          radius: 1.36,
          tilt: -0.44,
          speed: -0.09,
          dashed: true,
          colorFront: isDark ? "rgba(45, 212, 191, 0.34)" : "rgba(16, 185, 129, 0.28)",
          colorBack: isDark ? "rgba(45, 212, 191, 0.10)" : "rgba(16, 185, 129, 0.09)",
          markers: false,
        },
      ];

      const rings = ringConfigs.map((cfg) => {
        const steps = 84;
        const pts = [];
        const spinOffset = prefersReducedMotion ? 0 : elapsed * cfg.speed;
        for (let i = 0; i <= steps; i++) {
          const ang = (i / steps) * Math.PI * 2 + spinOffset;
          const rot = ringPointAt(ang, cfg.radius, cfg.tilt, rotX, rotY);
          pts.push({ rot, proj: project(rot) });
        }
        return { cfg, pts, spinOffset };
      });

      // Soft ground shadow
      const shadowY = cy + radius * 1.16;
      const shadowGrad = ctx.createRadialGradient(cx, shadowY, 4, cx, shadowY, radius * 0.85);
      shadowGrad.addColorStop(0, isDark ? "rgba(2, 6, 23, 0.55)" : "rgba(79, 70, 229, 0.16)");
      shadowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.save();
      ctx.translate(cx, shadowY);
      ctx.scale(1, 0.24);
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Atmosphere glow
      const halo = ctx.createRadialGradient(
        cx - radius * 0.25,
        cy - radius * 0.25,
        radius * 0.2,
        cx,
        cy,
        radius * 1.36
      );
      halo.addColorStop(0, isDark ? "rgba(99, 102, 241, 0.28)" : "rgba(99, 102, 241, 0.22)");
      halo.addColorStop(0.65, isDark ? "rgba(79, 70, 229, 0.11)" : "rgba(139, 92, 246, 0.08)");
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.36, 0, Math.PI * 2);
      ctx.fill();

      // Back halves of orbital rings
      rings.forEach((ring) => {
        drawSegmentedPath(
          ctx,
          ring.pts,
          (pt) => pt.rot[2] < 0,
          ring.cfg.colorBack,
          1.0,
          ring.cfg.dashed
        );
      });

      // Shaded globe body
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.36,
        cy - radius * 0.36,
        radius * 0.06,
        cx + radius * 0.12,
        cy + radius * 0.14,
        radius * 1.12
      );
      if (isDark) {
        sphereGrad.addColorStop(0, "rgba(67, 56, 202, 0.84)");
        sphereGrad.addColorStop(0.45, "rgba(30, 27, 75, 0.94)");
        sphereGrad.addColorStop(1, "rgba(15, 23, 42, 0.98)");
      } else {
        sphereGrad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
        sphereGrad.addColorStop(0.55, "rgba(224, 231, 255, 0.90)");
        sphereGrad.addColorStop(1, "rgba(165, 180, 252, 0.78)");
      }
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isDark ? "rgba(129, 140, 248, 0.38)" : "rgba(99, 102, 241, 0.30)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Graticule lines
      graticule.forEach((line) => {
        const projectedLine = line.points.map((p) => {
          const rot = rotatePoint(p, rotX, rotY);
          return { rot, proj: project(rot) };
        });
        const stroke = line.equator
          ? isDark
            ? "rgba(129, 140, 248, 0.22)"
            : "rgba(79, 70, 229, 0.16)"
          : isDark
            ? "rgba(148, 163, 184, 0.10)"
            : "rgba(99, 102, 241, 0.09)";
        drawSegmentedPath(ctx, projectedLine, (pt) => pt.rot[2] > 0.02, stroke, line.equator ? 1.1 : 0.75);
      });

      // Depth-sorted surface dots
      const projectedDots = [];
      for (let i = 0; i < spherePoints.length; i++) {
        const pt = spherePoints[i];
        if (!pt) continue;
        const rotated = rotatePoint(pt.vec, rotX, rotY);
        if (rotated[2] < -0.1) continue;
        const [px, py, scale, z] = project(rotated);
        projectedDots.push({ px, py, scale, z, land: pt.land });
      }
      projectedDots.sort((a, b) => a.z - b.z);

      for (let i = 0; i < projectedDots.length; i++) {
        const d = projectedDots[i];
        if (!d) continue;
        const depthAlpha = Math.max(0.1, Math.min(1, (d.z + 0.15) * 0.9));
        if (d.land) {
          ctx.fillStyle = isDark
            ? `rgba(165, 180, 252, ${0.32 + depthAlpha * 0.65})`
            : `rgba(79, 70, 229, ${0.34 + depthAlpha * 0.62})`;
          ctx.beginPath();
          ctx.arc(d.px, d.py, 1.75 * d.scale, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = isDark
            ? `rgba(148, 163, 184, ${0.04 + depthAlpha * 0.10})`
            : `rgba(99, 102, 241, ${0.04 + depthAlpha * 0.09})`;
          ctx.beginPath();
          ctx.arc(d.px, d.py, 0.85 * d.scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Geodesic arcs & comet trails
      allArcs.forEach((arc, idx) => {
        const projectedArc = arc.points.map((p) => {
          const rot = rotatePoint(p, rotX, rotY);
          return { rot, proj: project(rot) };
        });

        ctx.save();
        ctx.globalAlpha = arc.primary ? (isDark ? 0.78 : 0.84) : isDark ? 0.42 : 0.48;
        drawSegmentedPath(ctx, projectedArc, (pt) => pt.rot[2] > -0.08, arc.color, arc.primary ? 2.1 : 1.3);
        ctx.restore();

        if (!prefersReducedMotion && projectedArc.length > 0) {
          const pulseT = (elapsed * 0.34 + idx * 0.27) % 1;
          const headIdx = Math.max(
            0,
            Math.min(projectedArc.length - 1, Math.floor(pulseT * (projectedArc.length - 1)))
          );

          for (let trail = 4; trail >= 0; trail--) {
            const tIdx = headIdx - trail;
            if (tIdx < 0 || tIdx >= projectedArc.length) continue;
            const pt = projectedArc[tIdx];
            if (!pt || pt.rot[2] <= 0) continue;

            const isHead = trail === 0;
            ctx.globalAlpha = isHead ? 1 : 0.7 - trail * 0.14;
            ctx.fillStyle = isHead ? "#ffffff" : arc.color;
            ctx.beginPath();
            ctx.arc(pt.proj[0], pt.proj[1], isHead ? 3.2 : 2.6 - trail * 0.35, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      });

      // Front halves of orbital rings + high-contrast cardinal chips
      rings.forEach((ring) => {
        drawSegmentedPath(
          ctx,
          ring.pts,
          (pt) => pt.rot[2] >= 0,
          ring.cfg.colorFront,
          1.4,
          ring.cfg.dashed
        );
        if (ring.cfg.markers) {
          for (let cIdx = 0; cIdx < CARDINALS.length; cIdx++) {
            const letter = CARDINALS[cIdx];
            if (!letter) continue;
            const ang = (cIdx * Math.PI) / 2 + ring.spinOffset;
            const rot = ringPointAt(ang, ring.cfg.radius, ring.cfg.tilt, rotX, rotY);
            if (rot[2] <= 0.15) continue;
            const [px, py, scale] = project(rot);
            const chipR = 9 * scale;
            ctx.fillStyle = isDark ? "#0f172a" : "#ffffff";
            ctx.strokeStyle = isDark ? "rgba(129, 140, 248, 0.55)" : "rgba(79, 70, 229, 0.35)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(px, py, chipR, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = isDark ? "#e0e7ff" : "#312e81";
            ctx.font = `700 ${Math.round(9.5 * scale)}px Inter, system-ui, sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(letter, px, py + 0.5);
          }
          ctx.textAlign = "left";
        }
      });

      // Secondary origin dots
      allArcs.forEach((route) => {
        if (route.primary) return;
        const rot = rotatePoint(route.fromVec, rotX, rotY);
        if (rot[2] < 0.05) return;
        const [px, py, scale, z] = project(rot);
        ctx.globalAlpha = Math.min(0.9, 0.4 + z * 0.6);
        ctx.fillStyle = route.color;
        ctx.beginPath();
        ctx.arc(px, py, 2.8 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      // Primary country & campus pins with high-contrast >= 4.5:1 non-overlapping pill labels
      const pins = [
        { label: HUB.label, color: HUB.color, vec: hubVec, isHub: true },
        ...PRIMARY_ROUTES.map((r) => ({ label: r.label, color: r.color, vec: latLonToVec(r.lat, r.lon, 1) })),
      ];
      const placedBoxes = [];

      pins.forEach((pin) => {
        const rot = rotatePoint(pin.vec, rotX, rotY);
        if (rot[2] < 0.14) return;
        const [px, py, scale] = project(rot);

        const pulse = prefersReducedMotion ? 1 : 1 + Math.sin(elapsed * 3.2) * 0.25;
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = pin.color;
        ctx.beginPath();
        ctx.arc(px, py, (pin.isHub ? 11 : 8) * pulse * scale, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.fillStyle = pin.color;
        ctx.beginPath();
        ctx.arc(px, py, (pin.isHub ? 5.2 : 4) * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Keep label text opaque (>= 16:1 contrast) when visible on the front hemisphere
        if (rot[2] >= 0.2) {
          ctx.font = "600 11px Inter, system-ui, sans-serif";
          const textWidth = ctx.measureText(pin.label).width;
          const padX = 8;
          const boxW = textWidth + padX * 2;
          const boxH = 22;
          const lx = Math.max(6, Math.min(width - boxW - 6, px - boxW / 2));

          const candidateOffsets = [-27, 11, -52, 36];
          let ly = Math.max(4, Math.min(height - boxH - 4, py + candidateOffsets[0]));
          for (let o = 0; o < candidateOffsets.length; o++) {
            const tryY = Math.max(4, Math.min(height - boxH - 4, py + candidateOffsets[o]));
            const overlaps = placedBoxes.some(
              (b) =>
                lx < b.x + b.w + 4 &&
                lx + boxW + 4 > b.x &&
                tryY < b.y + b.h + 4 &&
                tryY + boxH + 4 > b.y
            );
            if (!overlaps) {
              ly = tryY;
              break;
            }
          }
          placedBoxes.push({ x: lx, y: ly, w: boxW, h: boxH });

          ctx.fillStyle = isDark ? "rgba(15, 23, 42, 0.95)" : "rgba(255, 255, 255, 0.96)";
          ctx.strokeStyle = isDark ? "rgba(129, 140, 248, 0.55)" : "rgba(79, 70, 229, 0.35)";
          ctx.lineWidth = 1;
          drawRoundedChip(ctx, lx, ly, boxW, boxH, 999);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isDark ? "#f8fafc" : "#0f172a";
          ctx.textBaseline = "middle";
          ctx.fillText(pin.label, lx + padX, ly + boxH / 2 + 0.5);
        }
      });
    };

    redrawRef.current = () => drawFrame(performance.now());

    const render = (now) => {
      if (prefersReducedMotion || !isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      if (now - lastFrameTime >= FRAME_INTERVAL_MS) {
        drawFrame(now);
      }
      rafId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (rafId || prefersReducedMotion || !isVisible || document.hidden) return;
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(render);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prefersReducedMotion) drawFrame(performance.now());
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && !document.hidden) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const onPointerDown = (e) => {
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      velX = 0;
      velY = 0;

      if (e.pointerType === "touch") {
        // Wait for axis decision so vertical page scrolling stays responsive
        touchAxis = null;
        dragging = false;
      } else {
        touchAxis = "x";
        dragging = true;
      }
    };

    const onPointerMove = (e) => {
      if (activePointerId !== e.pointerId) return;

      if (e.pointerType === "touch" && touchAxis === null) {
        const totalDx = Math.abs(e.clientX - startX);
        const totalDy = Math.abs(e.clientY - startY);
        if (totalDy > 6 && totalDy >= totalDx) {
          touchAxis = "y";
          dragging = false;
          return;
        }
        if (totalDx > 6 && totalDx > totalDy * 1.2) {
          touchAxis = "x";
          dragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
        } else {
          return;
        }
      }

      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      rotY += dx * 0.0065;
      if (e.pointerType !== "touch") {
        baseRotX = Math.max(-0.68, Math.min(0.68, baseRotX + dy * 0.0065));
        velX = dy * 0.025;
      }
      velY = dx * 0.04;
      if (prefersReducedMotion) drawFrame(performance.now());
    };

    const resetDrag = (e) => {
      if (activePointerId !== null && e && activePointerId !== e.pointerId) return;
      dragging = false;
      activePointerId = null;
      touchAxis = null;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", resetDrag);
    window.addEventListener("pointercancel", resetDrag);

    // Draw one immediate static frame; start 30fps loop only if motion is allowed
    drawFrame(performance.now());
    startLoop();

    // Load map polygons dynamically so initial SSR/bundle stays small
    import("@/lib/map/worldLand110m")
      .then((mod) => {
        if (!mounted || !mod?.WORLD_LAND_POLYGONS) return;
        spherePoints = buildSpherePoints(2200, buildLandBoxes(mod.WORLD_LAND_POLYGONS));
        drawFrame(performance.now());
      })
      .catch((err) => {
        console.error("Failed to load globe map data:", err);
      });

    return () => {
      mounted = false;
      stopLoop();
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", resetDrag);
      window.removeEventListener("pointercancel", resetDrag);
    };
  }, [prefersReducedMotion]);

  if (canvasUnavailable) {
    return <StaticGlobeFallback className={className} />;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`touch-pan-y select-none cursor-grab active:cursor-grabbing ${className}`}
    />
  );
}
