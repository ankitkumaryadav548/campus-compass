// components/modules/chat/ChatPanel.jsx
// Stateful client orchestrator for the Campus Compass AI Assistant.
// Holds all conversation state exclusively in memory (cleared on refresh).

"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageSquare, RefreshCw, AlertCircle, X, Bot } from "lucide-react";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import StarterChips from "./StarterChips";

export default function ChatPanel({ firstName = "Student", starterQuestions = [] }) {
  const prefersReducedMotion = useReducedMotion();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState(null);
  const [waitSeconds, setWaitSeconds] = useState(0);
  const [isBannerDismissed, setIsBannerDismissed] = useState(false);

  // Reference to abort controller for canceling in-flight fetch request
  const abortControllerRef = useRef(null);
  // Reference to interval for typewriter streaming effect
  const typingIntervalRef = useRef(null);

  // Cleanup abort controller and interval on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
      }
    };
  }, []);

  // Countdown timer for rate limiting
  useEffect(() => {
    if (waitSeconds <= 0) return;
    const interval = setInterval(() => {
      setWaitSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [waitSeconds]);

  const handleStop = useCallback(() => {
    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
      typingIntervalRef.current = null;
      setMessages((prev) => {
        const copy = [...prev];
        const last = copy.length - 1;
        if (last >= 0 && copy[last].role === "assistant") {
          copy[last] = {
            ...copy[last],
            isTyping: false,
          };
        }
        return copy;
      });
      setIsLoading(false);
      setIsThinking(false);
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsLoading(false);
      setIsThinking(false);
    }
  }, []);

  const sendMessage = useCallback(
    async (textToSend, customHistory = null) => {
      const trimmed = (textToSend || "").trim();
      if (!trimmed || isLoading || waitSeconds > 0) return;

      setError(null);

      // Clear any prior running typewriter interval
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
        typingIntervalRef.current = null;
      }

      // Construct history payload
      const baseHistory = customHistory !== null ? customHistory : messages;
      const newMessages = [...baseHistory, { role: "user", text: trimmed }];
      setMessages(newMessages);
      setInput("");
      setIsLoading(true);
      setIsThinking(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const payloadMessages = newMessages.slice(-20).map((m) => ({
          role: m.role,
          text: m.text,
        }));

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ messages: payloadMessages }),
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          setIsThinking(false);
          setIsLoading(false);
          if (response.status === 429 && data.retryAfterSeconds) {
            setWaitSeconds(data.retryAfterSeconds);
          }
          setError({
            message: data.error || "The assistant could not respond. Please try again.",
            code: data.code || "error",
          });
          return;
        }

        // Response arrived successfully: turn off thinking indicator and stream typewriter text
        setIsThinking(false);
        const fullAnswer = data.answer || "";
        const sources = data.sources || [];
        const tokens = fullAnswer.split(/(\s+)/);

        // Mount initial assistant message with typing cursor
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: "",
            sources: sources,
            isTyping: true,
          },
        ]);

        let tokenIdx = 0;
        const chunkSize = tokens.length > 150 ? 2 : 1;
        const speedMs = 18;

        typingIntervalRef.current = setInterval(() => {
          tokenIdx += chunkSize;
          if (tokenIdx >= tokens.length) {
            if (typingIntervalRef.current) {
              clearInterval(typingIntervalRef.current);
              typingIntervalRef.current = null;
            }
            setMessages((prev) => {
              const copy = [...prev];
              const last = copy.length - 1;
              if (last >= 0 && copy[last].role === "assistant") {
                copy[last] = {
                  ...copy[last],
                  text: fullAnswer,
                  isTyping: false,
                };
              }
              return copy;
            });
            setIsLoading(false);
          } else {
            const partial = tokens.slice(0, tokenIdx).join("");
            setMessages((prev) => {
              const copy = [...prev];
              const last = copy.length - 1;
              if (last >= 0 && copy[last].role === "assistant") {
                copy[last] = {
                  ...copy[last],
                  text: partial,
                  isTyping: true,
                };
              }
              return copy;
            });
          }
        }, speedMs);
      } catch (err) {
        setIsThinking(false);
        setIsLoading(false);
        if (err.name === "AbortError") {
          return;
        }
        setError({
          message: "Network error. Please check your connection and try again.",
          code: "network_error",
        });
      } finally {
        abortControllerRef.current = null;
      }
    },
    [messages, isLoading, waitSeconds]
  );

  const handleRetry = () => {
    if (messages.length === 0 || isLoading) return;
    const lastUserIdx = [...messages].reverse().findIndex((m) => m.role === "user");
    if (lastUserIdx === -1) return;

    const actualIdx = messages.length - 1 - lastUserIdx;
    const lastUserMsg = messages[actualIdx];
    const historyBeforeLastUser = messages.slice(0, actualIdx);

    sendMessage(lastUserMsg.text, historyBeforeLastUser);
  };

  const handleNewChat = () => {
    if (messages.length > 0) {
      const confirmClear = window.confirm(
        "Start a new conversation? Current chat messages will be cleared."
      );
      if (!confirmClear) return;
    }
    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
      typingIntervalRef.current = null;
    }
    handleStop();
    setMessages([]);
    setError(null);
    setInput("");
    setIsLoading(false);
    setIsThinking(false);
  };

  return (
    <div className="relative flex flex-col h-[calc(100dvh-10rem)] min-h-[420px] sm:min-h-[540px] max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-card overflow-hidden">
      {/* Thin sky module top accent stripe */}
      <div
        className={`absolute inset-x-4 top-0 h-1 rounded-b-full z-20 ${MODULE_ACCENTS.chat.topEdge}`}
        aria-hidden="true"
      />

      {/* Solid Top Header (no blur so only input bar + app bar use glass) */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl border border-sky-200 dark:border-sky-800/80 flex items-center justify-center shadow-xs shrink-0 ${MODULE_ACCENTS.chat.iconBg} ${MODULE_ACCENTS.chat.iconText}`}
          >
            <Bot className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-tight truncate">
              Campus Compass Assistant
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              Verified campus guides, arrival steps, and student checklist
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleNewChat}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors shadow-xs active:scale-95 shrink-0"
          title="Clear current messages and start fresh"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>New chat</span>
        </button>
      </div>

      {/* Dismissible Safety and Privacy Banner */}
      {!isBannerDismissed && (
        <div className="bg-amber-50/90 dark:bg-amber-950/40 border-b border-amber-200/80 dark:border-amber-900/50 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Answers are generated by AI using verified campus guides and can make mistakes.
              Confirm official procedures with your university&apos;s international office. Please do
              not share passwords, bank OTPs, ID numbers, or financial credentials.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsBannerDismissed(true)}
            aria-label="Dismiss notice"
            className="text-amber-600 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-100 p-0.5 rounded transition-colors flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Conversation Area */}
      <AnimatePresence mode="wait" initial={false}>
        {messages.length === 0 ? (
          <motion.div
            key="chat-welcome"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.14 }}
            className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center text-center"
          >
            <div
              className={`w-14 h-14 rounded-2xl border border-sky-200 dark:border-sky-800 flex items-center justify-center mb-3.5 shadow-sm ${MODULE_ACCENTS.chat.iconBg} ${MODULE_ACCENTS.chat.iconText}`}
            >
              <MessageSquare className="w-7 h-7" aria-hidden="true" />
            </div>

            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Welcome, {firstName}!
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md">
              I can help you navigate local SIM cards, bank accounts, arrival documents,
              and your pending checklist tasks.
            </p>

            <StarterChips
              questions={starterQuestions}
              onSelectQuestion={(q) => sendMessage(q)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="chat-history"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.14 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            <MessageList
              messages={messages}
              isThinking={isThinking}
              error={error}
              onRetry={error ? handleRetry : null}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Chat Input */}
      <ChatInput
        input={input}
        setInput={setInput}
        onSend={() => sendMessage(input)}
        onStop={handleStop}
        isLoading={isLoading}
        waitSeconds={waitSeconds}
      />
    </div>
  );
}
