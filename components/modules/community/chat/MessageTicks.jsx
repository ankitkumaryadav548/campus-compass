"use client";
// components/modules/community/chat/MessageTicks.jsx
// WhatsApp-style message delivery status indicators.
// pending -> Clock, sent -> grey double ticks, read -> emerald double ticks (pop on 2nd tick), failed -> steady AlertCircle.

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Clock, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function MessageTicks({ status, onRetry, className, tone = "default" }) {
  const prefersReducedMotion = useReducedMotion();
  const prevStatusRef = useRef(status);
  const [popSecondTick, setPopSecondTick] = useState(false);

  useEffect(() => {
    if (status === "read" && prevStatusRef.current !== "read" && !prefersReducedMotion) {
      setPopSecondTick(true);
      const timer = setTimeout(() => setPopSecondTick(false), 320);
      prevStatusRef.current = status;
      return () => clearTimeout(timer);
    }
    prevStatusRef.current = status;
  }, [status, prefersReducedMotion]);

  if (status === "failed") {
    return (
      <span
        role="status"
        aria-label="Failed to send"
        className={cn(
          "inline-flex items-center gap-1",
          tone === "bubble" ? "text-rose-200" : "text-rose-500",
          className
        )}
      >
        <AlertCircle size={13} aria-hidden="true" />
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className={cn(
              "text-[10px] underline font-semibold cursor-pointer",
              tone === "bubble" ? "hover:text-white" : "hover:text-rose-600"
            )}
          >
            Retry
          </button>
        )}
      </span>
    );
  }

  if (status !== "pending" && status !== "sent" && status !== "read") {
    return null;
  }

  const isPending = status === "pending";
  const isRead = status === "read";

  return (
    <AnimatePresence mode="wait" initial={false}>
      {isPending ? (
        <motion.span
          key="pending"
          role="status"
          aria-label="Sending"
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.88 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.14 }}
          className={cn(
            "inline-flex items-center",
            tone === "bubble" ? "text-teal-100/85" : "text-slate-400/90 dark:text-slate-400",
            className
          )}
          title="Sending..."
        >
          <Clock size={12} aria-hidden="true" />
        </motion.span>
      ) : (
        <motion.span
          key="ticks"
          role="status"
          aria-label={isRead ? "Read" : "Sent"}
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.16 }}
          className={cn(
            "inline-flex items-center transition-colors duration-200",
            isRead
              ? tone === "bubble"
                ? "text-lime-200 dark:text-emerald-300 font-bold"
                : "text-emerald-500 dark:text-emerald-400 font-bold"
              : tone === "bubble"
              ? "text-teal-100/90"
              : "text-slate-400/90 dark:text-slate-400",
            className
          )}
          title={isRead ? "Read" : "Sent"}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={isRead ? 2.5 : 2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="lucide lucide-check-check"
          >
            <path d="M18 6 7 17l-5-5" />
            <motion.path
              d="m22 10-7.5 7.5L13 16"
              style={{ transformOrigin: "17px 14px" }}
              animate={popSecondTick ? { scale: [1, 1.3, 1] } : { scale: 1 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
            />
          </svg>
        </motion.span>
      )}
    </AnimatePresence>
  );
}
