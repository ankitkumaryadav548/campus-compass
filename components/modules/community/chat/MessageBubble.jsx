"use client";
// components/modules/community/chat/MessageBubble.jsx
// WhatsApp-style message bubble with grouping, tails, timestamps, and status ticks.

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { timeOfDay } from "@/lib/chatDates";
import { MOTION_CONFIG } from "@/lib/motion/config";
import MessageTicks from "./MessageTicks";

export default function MessageBubble({
  message,
  isMine,
  isFirstInGroup,
  isLastInGroup,
  isNewlyArrived = false,
  onRetry,
}) {
  const prefersReducedMotion = useReducedMotion();
  const formattedTime = timeOfDay(message.createdAt);
  const animateEntry = Boolean(isNewlyArrived && !prefersReducedMotion);

  return (
    <motion.div
      initial={
        animateEntry
          ? { opacity: 0, y: 8, x: isMine ? 8 : -8 }
          : false
      }
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{
        duration: MOTION_CONFIG.durations.fast / 1000,
        ease: MOTION_CONFIG.easings.easeOut,
      }}
      className={cn(
        "flex flex-col select-text",
        isMine ? "items-end" : "items-start",
        isLastInGroup ? "mb-2" : "mb-0.5"
      )}
    >
      <div
        className={cn(
          "relative max-w-[85%] sm:max-w-[75%] px-3.5 py-2 text-xs leading-relaxed break-words whitespace-pre-wrap shadow-xs transition-all duration-150",
          // Interactive tinted bubble colors (no flat white)
          isMine
            ? "bg-gradient-to-br from-teal-600 to-emerald-600 dark:from-teal-600 dark:to-emerald-700 text-white border border-teal-500/40 hover:brightness-105 hover:shadow-sm"
            : "bg-gradient-to-br from-sky-100/95 via-indigo-50/95 to-violet-100/85 dark:from-slate-800 dark:via-indigo-950/65 dark:to-slate-800 text-slate-900 dark:text-slate-100 border border-indigo-200/80 dark:border-indigo-800/60 hover:border-indigo-400 dark:hover:border-indigo-600 hover:shadow-sm",
          // Border radii & WhatsApp tail styling
          "rounded-2xl",
          isMine && isFirstInGroup && "rounded-tr-xs",
          !isMine && isFirstInGroup && "rounded-tl-xs"
        )}
      >
        {/* Message body text */}
        <p className="inline">{message.text}</p>

        {/* Time and ticks floating inline/bottom-right */}
        <span
          className={cn(
            "float-right flex items-center gap-1 pl-2.5 pt-1 text-[10px] select-none leading-none",
            isMine
              ? "text-teal-100/90"
              : "text-indigo-700/70 dark:text-indigo-300/75"
          )}
        >
          <span>{formattedTime}</span>
          {isMine && (
            <MessageTicks
              status={message.status}
              tone="bubble"
              onRetry={() => onRetry?.(message)}
            />
          )}
        </span>
      </div>
    </motion.div>
  );
}
