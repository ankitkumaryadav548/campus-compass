// lib/motion/config.js
// Single source of truth for all animation durations, easings, springs,
// stagger intervals, distances, and viewport settings.

export const MOTION_CONFIG = {
  // Durations in milliseconds (must remain: fast < base < slow, max <= 600ms)
  durations: {
    fast: 150,
    base: 250,
    slow: 400,
    countUp: 800,
    countUpChange: 300,
    float: 4000,
  },

  // Cubic bezier easing curves
  easings: {
    easeOut: [0.16, 1, 0.3, 1], // standard smooth deceleration
    easeInOut: [0.4, 0, 0.2, 1],
    easeSpring: [0.34, 1.56, 0.64, 1],
  },

  // Framer-motion spring transitions
  springs: {
    snappy: { type: "spring", stiffness: 450, damping: 35 },
    gentle: { type: "spring", stiffness: 260, damping: 24 },
    indicator: { type: "spring", stiffness: 500, damping: 38 },
  },

  // Distance offsets in pixels
  distances: {
    ySmall: 8,
    yMedium: 16,
    yFloat: 4,
  },

  // Stagger step for lists/groups in milliseconds (must be 40ms - 120ms)
  staggerStepMs: 70,

  // Viewport trigger configuration for scroll animations
  inView: {
    once: true,
    margin: "0px 0px -40px 0px",
  },
};
