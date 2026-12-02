// lib/motion/glassTokens.js
// Single source of truth for all glassmorphism design tokens,
// backdrop-filter blur definitions, border/shadow styles, and solid fallbacks.
//
// Rules:
// 1. Any variant carrying text has tint alpha >= 0.70 and blur <= 16px.
// 2. Never animate blur or alpha. Never place glass behind long reading text, forms, or tables.
// 3. At most two glass layers may be visible simultaneously on any viewport.
// 4. Fall back to solid surfaces when backdrop-filter is unsupported, under reduced transparency,
//    under high contrast mode, and during forced colors mode.

export const GLASS_TOKENS = {
  variants: {
    // Navbars, app headers, mobile bottom bars
    bar: {
      blurPx: 12,
      saturate: 1.4,
      light: {
        tintAlpha: 0.75,
        tintRgba: "rgba(255, 255, 255, 0.75)",
        tintRgb: [255, 255, 255],
        borderRgba: "rgba(255, 255, 255, 0.45)",
        borderAltRgba: "rgba(226, 232, 240, 0.65)", // slate-200/65 fallback
        shadow: "0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)",
        solidFallback: "#ffffff",
      },
      dark: {
        tintAlpha: 0.75,
        tintRgba: "rgba(15, 23, 42, 0.75)", // slate-900/75
        tintRgb: [15, 23, 42],
        borderRgba: "rgba(255, 255, 255, 0.10)",
        borderAltRgba: "rgba(51, 65, 85, 0.60)", // slate-700/60
        shadow: "0 4px 12px 0 rgba(0, 0, 0, 0.35)",
        solidFallback: "#0f172a",
      },
    },

    // Dialogs, dropdowns, bottom sheets, toasts
    panel: {
      blurPx: 16,
      saturate: 1.4,
      light: {
        tintAlpha: 0.86,
        tintRgba: "rgba(255, 255, 255, 0.86)",
        tintRgb: [255, 255, 255],
        borderRgba: "rgba(255, 255, 255, 0.60)",
        borderAltRgba: "rgba(226, 232, 240, 0.80)",
        shadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
        solidFallback: "#ffffff",
      },
      dark: {
        tintAlpha: 0.86,
        tintRgba: "rgba(15, 23, 42, 0.86)", // slate-900/86
        tintRgb: [15, 23, 42],
        borderRgba: "rgba(255, 255, 255, 0.12)",
        borderAltRgba: "rgba(51, 65, 85, 0.75)",
        shadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.4)",
        solidFallback: "#0f172a",
      },
    },

    // Floating badges, interactive overlay pills, map controls
    float: {
      blurPx: 10,
      saturate: 1.4,
      light: {
        tintAlpha: 0.72,
        tintRgba: "rgba(255, 255, 255, 0.72)",
        tintRgb: [255, 255, 255],
        borderRgba: "rgba(255, 255, 255, 0.50)",
        borderAltRgba: "rgba(226, 232, 240, 0.60)",
        shadow: "0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -2px rgba(0, 0, 0, 0.05)",
        solidFallback: "#ffffff",
      },
      dark: {
        tintAlpha: 0.72,
        tintRgba: "rgba(15, 23, 42, 0.72)",
        tintRgb: [15, 23, 42],
        borderRgba: "rgba(255, 255, 255, 0.10)",
        borderAltRgba: "rgba(51, 65, 85, 0.60)",
        shadow: "0 4px 12px 0 rgba(0, 0, 0, 0.4)",
        solidFallback: "#0f172a",
      },
    },
  },

  // Standard text colors used over glass elements
  textColors: {
    light: {
      primary: { hex: "#0f172a", rgb: [15, 23, 42] },   // slate-900
      secondary: { hex: "#334155", rgb: [51, 65, 85] }, // slate-700 (passes 4.5:1 contrast over composited backdrops)
    },
    dark: {
      primary: { hex: "#f8fafc", rgb: [248, 250, 252] }, // slate-50
      secondary: { hex: "#cbd5e1", rgb: [203, 213, 225] }, // slate-300 (passes 4.5:1 contrast)
    },
  },

  // Worst-case backdrop colors from globals.css and tailwind.config.js
  worstCaseBackdrops: {
    light: [
      { name: "page-bg", hex: "#f8fafc", rgb: [248, 250, 252] },           // slate-50
      { name: "hero-gradient-1", hex: "#eef2ff", rgb: [238, 242, 255] },   // primary-50
      { name: "hero-gradient-2", hex: "#f5f3ff", rgb: [245, 243, 255] },   // violet-50
      { name: "hero-gradient-3", hex: "#ecfdf5", rgb: [236, 253, 245] },   // emerald-50
      { name: "blob-indigo", hex: "#c7d2fe", rgb: [199, 210, 254] },       // indigo-200
      { name: "blob-violet", hex: "#ddd6fe", rgb: [221, 214, 254] },       // violet-200
      { name: "primary-gradient-start", hex: "#4f46e5", rgb: [79, 70, 229] }, // indigo-600
      { name: "primary-gradient-end", hex: "#7c3aed", rgb: [124, 58, 237] },   // violet-600
    ],
    dark: [
      { name: "page-bg-dark", hex: "#020617", rgb: [2, 6, 23] },           // slate-950
      { name: "hero-dark-1", hex: "#1e1b4b", rgb: [30, 27, 75] },
      { name: "hero-dark-2", hex: "#1e0a3c", rgb: [30, 10, 60] },
      { name: "hero-dark-3", hex: "#022c22", rgb: [2, 44, 34] },
      { name: "blob-dark-indigo", hex: "#312e81", rgb: [49, 46, 129] },   // indigo-900
      { name: "blob-dark-violet", hex: "#4c1d95", rgb: [76, 29, 149] },   // violet-900
      { name: "primary-gradient-start", hex: "#4f46e5", rgb: [79, 70, 229] },
      { name: "primary-gradient-end", hex: "#7c3aed", rgb: [124, 58, 237] },
    ],
  },
};
