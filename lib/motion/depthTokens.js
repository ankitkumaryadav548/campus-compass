// lib/motion/depthTokens.js
// Single source of truth for elevation levels (0-3) and top edge highlights.
// All shadows are primary-hue tinted (max alpha 0.35) and mirrored in globals.css / tailwind.config.js.

export const DEPTH_TOKENS = {
  levels: {
    0: {
      light: { offsetY: 0, blur: 0, spread: 0, alpha: 0, css: "none" },
      dark: { offsetY: 0, blur: 0, spread: 0, alpha: 0, css: "none" },
    },
    1: {
      light: {
        offsetY: 2,
        blur: 8,
        spread: -1,
        alpha: 0.08,
        css: "0 2px 8px -1px rgba(79, 70, 229, 0.08), 0 1px 3px 0 rgba(79, 70, 229, 0.05)",
      },
      dark: {
        offsetY: 2,
        blur: 10,
        spread: -1,
        alpha: 0.22,
        css: "0 2px 10px -1px rgba(99, 102, 241, 0.22), 0 1px 3px 0 rgba(15, 10, 45, 0.20)",
      },
    },
    2: {
      light: {
        offsetY: 8,
        blur: 20,
        spread: -4,
        alpha: 0.14,
        css: "0 8px 20px -4px rgba(79, 70, 229, 0.14), 0 3px 8px -2px rgba(79, 70, 229, 0.08)",
      },
      dark: {
        offsetY: 8,
        blur: 24,
        spread: -4,
        alpha: 0.28,
        css: "0 8px 24px -4px rgba(99, 102, 241, 0.28), 0 3px 8px -2px rgba(15, 10, 45, 0.25)",
      },
    },
    3: {
      light: {
        offsetY: 18,
        blur: 36,
        spread: -8,
        alpha: 0.22,
        css: "0 18px 36px -8px rgba(79, 70, 229, 0.22), 0 6px 14px -4px rgba(79, 70, 229, 0.12)",
      },
      dark: {
        offsetY: 18,
        blur: 40,
        spread: -8,
        alpha: 0.34,
        css: "0 18px 40px -8px rgba(99, 102, 241, 0.34), 0 6px 14px -4px rgba(15, 10, 45, 0.30)",
      },
    },
  },
  edgeLight: {
    light: "inset 0 1px 0 0 rgba(255, 255, 255, 0.85)",
    dark: "inset 0 1px 0 0 rgba(255, 255, 255, 0.10)",
  },
};
