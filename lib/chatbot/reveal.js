// lib/chatbot/reveal.js
// Pure reveal timing helpers for block-by-block chatbot answer fade-in.

export const CHATBOT_REVEAL_STEP_MS = 60;
export const CHATBOT_MAX_ANIMATED_BLOCKS = 8;

export function getRevealDelays(
  blockCount,
  {
    reducedMotion = false,
    stepMs = CHATBOT_REVEAL_STEP_MS,
    maxBlocks = CHATBOT_MAX_ANIMATED_BLOCKS,
  } = {}
) {
  const count = Math.max(0, Math.floor(Number(blockCount) || 0));
  if (count === 0) return [];
  if (reducedMotion || maxBlocks <= 0) {
    return new Array(count).fill(0);
  }

  const delays = new Array(count);
  for (let i = 0; i < count; i++) {
    const cappedIndex = Math.min(i, maxBlocks - 1);
    delays[i] = cappedIndex * stepMs;
  }
  return delays;
}
