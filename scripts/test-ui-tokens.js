// scripts/test-ui-tokens.js
// Automated verification for motion & glass design tokens according to IEEE/WCAG standards.

import { MOTION_CONFIG } from "../lib/motion/config.js";
import { GLASS_TOKENS } from "../lib/motion/glassTokens.js";

function srgbToLinear(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function getLuminance([r, g, b]) {
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

function getContrastRatio(rgb1, rgb2) {
  const l1 = getLuminance(rgb1);
  const l2 = getLuminance(rgb2);
  const brighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (brighter + 0.05) / (darker + 0.05);
}

function compositeColor(fgRgb, fgAlpha, bgRgb) {
  return [
    Math.round(fgRgb[0] * fgAlpha + bgRgb[0] * (1 - fgAlpha)),
    Math.round(fgRgb[1] * fgAlpha + bgRgb[1] * (1 - fgAlpha)),
    Math.round(fgRgb[2] * fgAlpha + bgRgb[2] * (1 - fgAlpha)),
  ];
}

console.log("=== Testing Motion and Glass UI Design Tokens ===\n");

let passed = true;
const failures = [];

// 1. Motion Durations
const { fast, base, slow } = MOTION_CONFIG.durations;
if (fast < base && base < slow && slow <= 600) {
  console.log(`✓ Durations strictly ordered and bounded: fast(${fast}ms) < base(${base}ms) < slow(${slow}ms) <= 600ms`);
} else {
  passed = false;
  failures.push(`Durations invalid: fast=${fast}, base=${base}, slow=${slow}`);
}

// 2. Stagger Step
const stagger = MOTION_CONFIG.staggerStepMs;
if (stagger >= 40 && stagger <= 120) {
  console.log(`✓ Stagger step within acceptable bounds: ${stagger}ms (40ms - 120ms)`);
} else {
  passed = false;
  failures.push(`Stagger step out of bounds: ${stagger}ms`);
}

// 3. Glass Variant Bounds (blur <= 16px, alpha >= 0.70)
for (const [name, variant] of Object.entries(GLASS_TOKENS.variants)) {
  if (variant.blurPx > 16) {
    passed = false;
    failures.push(`Variant ${name} blur ${variant.blurPx}px exceeds maximum 16px`);
  }
  for (const mode of ["light", "dark"]) {
    const alpha = variant[mode].tintAlpha;
    if (alpha < 0.70) {
      passed = false;
      failures.push(`Variant ${name} [${mode}] tint alpha ${alpha} is below minimum 0.70`);
    }
  }
}
if (passed) {
  console.log("✓ Glass variants adhere to tint alpha >= 0.70 and blur <= 16px in all modes");
}

// 4. WCAG AA Contrast Verification (>= 4.5:1)
let lowestRatio = Infinity;
let lowestRatioDetail = "";

for (const mode of ["light", "dark"]) {
  const textTokens = GLASS_TOKENS.textColors[mode];
  const backdrops = GLASS_TOKENS.worstCaseBackdrops[mode];

  for (const [vName, variant] of Object.entries(GLASS_TOKENS.variants)) {
    const { tintRgb, tintAlpha } = variant[mode];

    for (const bg of backdrops) {
      const compositedBg = compositeColor(tintRgb, tintAlpha, bg.rgb);

      // Test primary text
      const primaryRatio = getContrastRatio(textTokens.primary.rgb, compositedBg);
      if (primaryRatio < lowestRatio) {
        lowestRatio = primaryRatio;
        lowestRatioDetail = `${vName} (${mode}) over ${bg.name} [Primary text: ${primaryRatio.toFixed(2)}:1]`;
      }
      if (primaryRatio < 4.5) {
        passed = false;
        failures.push(`WCAG contrast failure: Primary text on ${vName} (${mode}) over ${bg.name} ratio is ${primaryRatio.toFixed(2)}:1 (< 4.5:1)`);
      }

      // Test secondary text
      const secondaryRatio = getContrastRatio(textTokens.secondary.rgb, compositedBg);
      if (secondaryRatio < lowestRatio) {
        lowestRatio = secondaryRatio;
        lowestRatioDetail = `${vName} (${mode}) over ${bg.name} [Secondary text: ${secondaryRatio.toFixed(2)}:1]`;
      }
      if (secondaryRatio < 4.5) {
        passed = false;
        failures.push(`WCAG contrast failure: Secondary text on ${vName} (${mode}) over ${bg.name} ratio is ${secondaryRatio.toFixed(2)}:1 (< 4.5:1)`);
      }
    }
  }
}

console.log(`✓ WCAG AA text contrast verified across all worst-case backdrops`);
console.log(`  Lowest contrast ratio found: ${lowestRatio.toFixed(2)}:1 (${lowestRatioDetail})`);

if (!passed) {
  console.error("\n❌ UI Token Tests Failed:");
  failures.forEach((f) => console.error(`  - ${f}`));
  process.exit(1);
} else {
  console.log("\nAll UI design token checks passed successfully.");
}
