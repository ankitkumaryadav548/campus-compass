// scripts/test-landing-content.js
// Verifies landing page copy invariants (keys, uniqueness, phrasing, and button labels).

import assert from "node:assert/strict";
import {
  HERO_CONTENT,
  PROBLEM_ITEMS,
  FEATURE_ITEMS,
  DEMO_COUNTRIES,
  HOW_IT_WORKS_STEPS,
  CTA_CONTENT,
} from "../lib/landing/content.js";

console.log("=== Testing Landing Page Copy & Example Data ===\n");

// 1. Three unique demo countries with identical keys
assert.equal(DEMO_COUNTRIES.length, 3, "Expected exactly 3 demo countries");
const countryNames = DEMO_COUNTRIES.map((c) => c.country.trim());
assert.equal(new Set(countryNames).size, 3, "Demo countries must be unique");

const baselineKeys = Object.keys(DEMO_COUNTRIES[0]).sort().join(",");
for (const entry of DEMO_COUNTRIES) {
  assert.equal(
    Object.keys(entry).sort().join(","),
    baselineKeys,
    `Country "${entry.country}" must share identical keys`
  );

  for (const field of ["country", "regionGroup", "simGuideTitle", "foodSuggestion", "communitySuggestion"]) {
    const text = entry[field];
    assert.equal(typeof text, "string");
    assert.ok(text.trim().length > 0, `${entry.country}.${field} must be non-empty`);
    assert.ok(!/\d+%/.test(text), `${entry.country}.${field} must not contain percentage claims`);
    assert.ok(!/\b(students|users)\b/i.test(text), `${entry.country}.${field} must not contain "students" or "users"`);
  }
}
console.log("✓ Demo countries are unique, share identical keys, and pass example-copy checks");

// 2. Hero example card copy checks
assert.equal(HERO_CONTENT.exampleCard.badge, "Example", "Hero example card must be labelled 'Example'");
for (const task of HERO_CONTENT.exampleCard.tasks) {
  assert.ok(task.label.trim().length > 0, "Example card task label must be non-empty");
  assert.ok(!/\d+%/.test(task.label), "Example card task must not contain percentage claims");
  assert.ok(!/\b(students|users)\b/i.test(task.label), "Example card task must not contain 'students' or 'users'");
}
console.log("✓ Hero example card is clearly labelled and passes copy checks");

// 3. Button labels must never end with "->"
const buttonLabels = [
  HERO_CONTENT.primaryCta.label,
  HERO_CONTENT.secondaryCta.label,
  CTA_CONTENT.primaryLabel,
  CTA_CONTENT.secondaryLabel,
];
for (const label of buttonLabels) {
  assert.ok(label.trim().length > 0, "Button label must be non-empty");
  assert.ok(!label.trim().endsWith("->"), `Button label "${label}" must not end with "->"`);
}
console.log("✓ Button labels contain no trailing '->' arrows");

// 4. Section item counts
assert.equal(PROBLEM_ITEMS.length, 5, "Expected 5 problem strip items");
assert.equal(FEATURE_ITEMS.length, 6, "Expected 6 feature grid items");
assert.equal(HOW_IT_WORKS_STEPS.length, 4, "Expected 4 how-it-works steps");
console.log("✓ Landing section counts verified (5 problems, 6 features, 4 steps)");

console.log("\nAll landing content checks passed successfully.");
