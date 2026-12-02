"use client";
// components/modules/community/chat/ChatListItem.jsx
// List row for connections showing online status, last message preview, ticks, timestamp, and unread badge.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { listTimeLabel } from "@/lib/chatDates";
import MessageTicks from "./MessageTicks";

function getInitials(name) {
  if (!name) return "CC";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export default function ChatListItem({
  match,
  isSelected,
  currentUserId,
}) {
  const partner = match.partner;
  const partnerName = partner?.name?.replace(/^\[SAMPLE\]\s*/i, "").replace(" (Sample)", "") || "Connection";
  const unreadCount = match.unreadCount || 0;
  const hasUnread = unreadCount > 0;
  const isOnline = Boolean(partner?.online);

  const prevUnreadRef = useRef(unreadCount);
  const [popUnread, setPopUnread] = useState(false);

  useEffect(() => {
    if (unreadCount > prevUnreadRef.current) {
      setPopUnread(true);
      const timer = setTimeout(() => setPopUnread(false), 380);
      prevUnreadRef.current = unreadCount;
      return () => clearTimeout(timer);
    }
    prevUnreadRef.current = unreadCount;
  }, [unreadCount]);

  const lastMsg = match.lastMessage;
  const lastTime = lastMsg?.createdAt ? listTimeLabel(lastMsg.createdAt) : "";
  const isMine = lastMsg ? (lastMsg.isMine ?? (lastMsg.senderId === currentUserId)) : false;

  return (
    <Link
      href={`/community/chat/${match._id}`}
      className={cn(
        "flex items-center gap-3 p-3 rounded-2xl transition-all duration-150 min-h-[64px] active:scale-[0.99]",
        isSelected
          ? "bg-gradient-to-r from-purple-200/95 via-violet-200/90 to-indigo-200/85 dark:from-purple-800/70 dark:via-violet-800/65 dark:to-indigo-800/65 border border-purple-400/80 dark:border-purple-500/60 shadow-xs"
          : "bg-purple-50/75 hover:bg-purple-100/90 dark:bg-purple-950/35 dark:hover:bg-purple-900/50 border border-purple-200/60 dark:border-purple-800/40 hover:border-purple-300 dark:hover:border-purple-600"
      )}
    >
      {/* Avatar with solid online dot and slow soft CSS pulse */}
      <div className="relative shrink-0">
        <div
          className={cn(
            "w-11 h-11 rounded-full bg-gradient-to-br from-purple-400 via-violet-400 to-indigo-400 dark:from-purple-600 dark:to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-xs",
            isSelected && "ring-2 ring-purple-400/70 dark:ring-purple-300/50"
          )}
        >
          {getInitials(partnerName)}
        </div>
        {isOnline && (
          <span
            className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-purple-50 dark:ring-slate-900 online-dot-pulse"
            title="Online"
            aria-label="Online"
          />
        )}
      </div>

      {/* Center & right details */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-1 mb-0.5">
          <h3
            className={cn(
              "text-xs truncate",
              isSelected ? "text-purple-950 dark:text-white" : "text-slate-900 dark:text-white",
              hasUnread || isSelected ? "font-bold" : "font-semibold"
            )}
          >
            {partnerName}
          </h3>
          {lastTime && (
            <span
              className={cn(
                "text-[10px] shrink-0",
                isSelected
                  ? "text-purple-800 dark:text-purple-200 font-semibold"
                  : hasUnread
                    ? "text-purple-700 dark:text-purple-300 font-bold"
                    : "text-purple-700/70 dark:text-purple-300/70"
              )}
            >
              {lastTime}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          {lastMsg ? (
            <div
              className={cn(
                "flex items-center gap-1 min-w-0 text-[11px] truncate",
                isSelected
                  ? "text-purple-900 dark:text-purple-100"
                  : "text-slate-600 dark:text-slate-300"
              )}
            >
              {isMine && (
                <span className="shrink-0 inline-flex">
                  <MessageTicks
                    status={lastMsg.status || "sent"}
                    className={isSelected ? "text-purple-700 dark:text-purple-200" : undefined}
                  />
                </span>
              )}
              <span
                className={cn(
                  "truncate",
                  isSelected
                    ? "text-purple-900 dark:text-purple-100 font-medium"
                    : hasUnread && "font-semibold text-slate-900 dark:text-white"
                )}
              >
                {lastMsg.text}
              </span>
            </div>
          ) : (
            <span
              className={cn(
                "text-[11px] italic",
                isSelected ? "text-purple-800/80 dark:text-purple-200/80" : "text-slate-500 dark:text-slate-400"
              )}
            >
              No messages yet
            </span>
          )}

          {hasUnread && (
            <span
              className={cn(
                "shrink-0 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center",
                isSelected
                  ? "bg-purple-700 text-white"
                  : "bg-emerald-500 text-white",
                popUnread && "animate-pop"
              )}
            >
              {unreadCount}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
