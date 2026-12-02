"use client";
// components/modules/chat/AssistantMessage.jsx
// Displays an assistant response bubble with sequential block reveal (60ms steps, max 8 blocks)
// that plays once on arrival and verified SourceChips sliding in once the answer completes.

import { useMemo, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bot } from "lucide-react";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { MOTION_CONFIG } from "@/lib/motion/config";
import { getRevealDelays } from "@/lib/chatbot/reveal";
import { parseFormattedBlocks, renderFormattedBlock } from "./formatMessage";
import SourceChips from "./SourceChips";

export default function AssistantMessage({ message }) {
  const prefersReducedMotion = useReducedMotion();
  const revealedBlockKeysRef = useRef(new Set());

  const blocks = useMemo(() => parseFormattedBlocks(message.text), [message.text]);
  const delays = useMemo(
    () => getRevealDelays(blocks.length, { reducedMotion: Boolean(prefersReducedMotion) }),
    [blocks.length, prefersReducedMotion]
  );

  const showSources = !message.isTyping && Array.isArray(message.sources) && message.sources.length > 0;

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : MOTION_CONFIG.durations.base / 1000,
        ease: MOTION_CONFIG.easings.easeOut,
      }}
      className="flex items-start gap-3 mb-5"
    >
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full border border-sky-200 dark:border-sky-800 flex items-center justify-center shadow-xs ${MODULE_ACCENTS.chat.iconBg} ${MODULE_ACCENTS.chat.iconText}`}
      >
        <Bot className="w-4 h-4" aria-hidden="true" />
      </div>

      <div className="flex-1 min-w-0 max-w-[90%] sm:max-w-[80%] rounded-2xl rounded-tl-sm bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 px-4 py-3.5 shadow-xs">
        <div className="text-sm space-y-1">
          {blocks.map((block, index) => {
            const blockKey = `block-${index}`;
            const alreadyRevealed = revealedBlockKeysRef.current.has(blockKey);
            if (!alreadyRevealed) {
              revealedBlockKeysRef.current.add(blockKey);
            }

            const delaySec = (delays[index] || 0) / 1000;
            const shouldAnimateBlock = !prefersReducedMotion && !alreadyRevealed;

            return (
              <motion.div
                key={blockKey}
                initial={shouldAnimateBlock ? { opacity: 0, y: 6 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.16,
                  delay: shouldAnimateBlock ? delaySec : 0,
                  ease: "easeOut",
                }}
              >
                {renderFormattedBlock(block, index)}
              </motion.div>
            );
          })}

          {message.isTyping && (
            <span
              className="inline-block w-1.5 h-3.5 ml-1 bg-sky-600 dark:bg-sky-400 animate-pulse align-middle rounded-xs"
              aria-label="Typing..."
            />
          )}
        </div>

        <AnimatePresence>
          {showSources && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.18,
                ease: "easeOut",
              }}
            >
              <SourceChips sources={message.sources} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
