// scripts/test-motion-rules.js
// Verifies pure motion rules for chat arrivals, food search vs filter gating,
// and chatbot block-by-block reveal delays.

import assert from "node:assert/strict";
import { getNewMessageIds } from "../lib/chat/getNewMessageIds.js";
import {
  FOOD_STAGGER_LIMIT,
  getFoodSearchKey,
  shouldAnimateFoodResults,
} from "../lib/motion/foodAnimation.js";
import {
  CHATBOT_MAX_ANIMATED_BLOCKS,
  CHATBOT_REVEAL_STEP_MS,
  getRevealDelays,
} from "../lib/chatbot/reveal.js";

console.log("=== Testing Motion Rules ===\n");

// 1. Initial chat load returns []
assert.deepEqual(
  getNewMessageIds([], ["m1", "m2", "m3"], true),
  [],
  "Initial load messages must never animate"
);
console.log("PASS 1: getNewMessageIds returns [] on initial load");

// 2. Identical poll returns []
assert.deepEqual(
  getNewMessageIds(["m1", "m2", "m3"], ["m1", "m2", "m3"], false),
  [],
  "Unchanged poll must not replay animations"
);
console.log("PASS 2: getNewMessageIds returns [] on identical 3s poll");

// 3. New appended messages after initial load animate once
assert.deepEqual(
  getNewMessageIds(["m1", "m2"], ["m1", "m2", "m3", "m4"], false),
  ["m3", "m4"],
  "Only newly appended messages after initial load should animate"
);
console.log("PASS 3: getNewMessageIds returns newly arrived trailing IDs");

// 4. Prepended older messages ("Load older messages") return []
assert.deepEqual(
  getNewMessageIds(["m3", "m4"], ["m1", "m2", "m3", "m4"], false),
  [],
  "Prepended older messages must never animate"
);
console.log("PASS 4: getNewMessageIds ignores prepended older messages");

// 5. Retry or pending bubble replacement returns []
assert.deepEqual(
  getNewMessageIds(
    [{ id: "client_1", clientId: "client_1", status: "pending" }],
    [{ _id: "67a9001", clientId: "client_1", status: "sent" }],
    false
  ),
  [],
  "Pending-to-saved replacement with matching clientId must not animate"
);
assert.deepEqual(
  getNewMessageIds(["m1", "pending_2"], ["m1", "saved_2"], false),
  [],
  "In-place retry replacement of a failed/pending ID must not animate"
);
console.log("PASS 5: getNewMessageIds suppresses animations on pending/retry replacement");

// 6. Food Finder search change vs client filter change
const originA = { lat: 12.9716, lng: 77.5946 };
const originB = { lat: 13.01, lng: 77.55 };
const keyA2k = getFoodSearchKey(originA, 2000);
const keyA5k = getFoodSearchKey(originA, 5000);
const keyB2k = getFoodSearchKey(originB, 2000);

assert.equal(FOOD_STAGGER_LIMIT, 8, "Food stagger cap must remain 8");
assert.equal(
  shouldAnimateFoodResults({
    previousSearchKey: "",
    nextSearchKey: keyA2k,
    hasPlaces: true,
    isFilterChange: false,
  }),
  true,
  "First search with places must animate"
);
assert.equal(
  shouldAnimateFoodResults({
    previousSearchKey: keyA2k,
    nextSearchKey: keyA5k,
    hasPlaces: true,
    isFilterChange: false,
  }),
  true,
  "Radius change search must animate"
);
assert.equal(
  shouldAnimateFoodResults({
    previousSearchKey: keyA2k,
    nextSearchKey: keyB2k,
    hasPlaces: true,
    isFilterChange: false,
  }),
  true,
  "Origin change search must animate"
);
assert.equal(
  shouldAnimateFoodResults({
    previousSearchKey: keyA2k,
    nextSearchKey: keyA2k,
    hasPlaces: true,
    isFilterChange: true,
  }),
  false,
  "Filter change must never replay Food Finder result stagger"
);
assert.equal(
  shouldAnimateFoodResults({
    previousSearchKey: keyA2k,
    nextSearchKey: keyB2k,
    hasPlaces: false,
    isFilterChange: false,
  }),
  false,
  "Empty results must not trigger stagger"
);
console.log("PASS 6: shouldAnimateFoodResults separates new searches from filter changes");

// 7. Chatbot reveal delays (60ms steps capped at 8 blocks, 0 under reduced motion)
assert.equal(CHATBOT_REVEAL_STEP_MS, 60);
assert.equal(CHATBOT_MAX_ANIMATED_BLOCKS, 8);
assert.deepEqual(
  getRevealDelays(10, { reducedMotion: false }),
  [0, 60, 120, 180, 240, 300, 360, 420, 420, 420],
  "Blocks beyond the 8th cap must share the final step delay"
);
assert.deepEqual(
  getRevealDelays(5, { reducedMotion: true }),
  [0, 0, 0, 0, 0],
  "Reduced motion must set all reveal delays to 0ms"
);
assert.deepEqual(getRevealDelays(0), []);
console.log("PASS 7: getRevealDelays caps block stagger at 8 blocks and zeroes reduced motion");

console.log("\nAll motion rule assertions passed!");
