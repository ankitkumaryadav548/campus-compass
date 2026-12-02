"use client";
// components/modules/community/chat/MessageInput.jsx
// Auto-growing textarea with keyboard shortcuts, character countdown, and accessible send button.

import { useRef, useEffect } from "react";
import { Send } from "lucide-react";
import Button from "@/components/ui/Button";

export default function MessageInput({
  value,
  onChange,
  onSend,
  disabled,
  sending,
  partnerName = "Connection",
}) {
  const textareaRef = useRef(null);

  // Auto-grow textarea up to 5 lines (~120px)
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const newHeight = Math.min(el.scrollHeight, 120);
    el.style.height = `${newHeight}px`;
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const trimmedLength = (value || "").trim().length;
  const isNearLimit = trimmedLength > 450;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
      className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 glass-bar shrink-0 space-y-1.5 z-10"
    >
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Message ${partnerName.split(" ")[0]}...`}
          maxLength={500}
          disabled={disabled}
          className="flex-1 text-xs p-3 rounded-2xl border border-sky-200/80 dark:border-sky-800/60 bg-sky-50/85 dark:bg-slate-800/90 focus:bg-blue-50/95 dark:focus:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none placeholder:text-slate-500 dark:placeholder:text-slate-400 min-h-[44px] max-h-[120px] transition-all duration-100"
        />

        <Button
          type="submit"
          disabled={!trimmedLength || sending || disabled}
          loading={sending}
          className="h-11 px-4 shrink-0 rounded-2xl flex items-center justify-center gap-1.5 bg-gradient-to-r from-teal-600 via-sky-600 to-blue-600 hover:from-teal-500 hover:via-sky-500 hover:to-blue-500 active:scale-95 transition-all duration-150 text-white shadow-sm"
          aria-label="Send message"
        >
          {!sending && <Send size={15} aria-hidden="true" />}
          <span>{sending ? "Sending" : "Send"}</span>
        </Button>
      </div>

      <div className="flex justify-between items-center text-[10px] text-slate-400 px-1 select-none">
        <span>Enter to send • Shift+Enter for new line</span>
        <span className={isNearLimit ? "text-amber-500 font-semibold" : ""}>
          {trimmedLength} / 500
        </span>
      </div>
    </form>
  );
}
