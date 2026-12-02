"use client";
// components/modules/community/chat/ChatWorkspace.jsx
// Interactive 2-pane chat workspace with collapsible blue+green Conversations sidebar
// so hiding Conversations lets the active message pane expand across the full page.

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageSquare, PanelLeftClose, Users } from "lucide-react";
import ChatListItem from "./ChatListItem";
import ChatWindow from "./ChatWindow";

export default function ChatWorkspace({
  matchId,
  activeChats = [],
  partner,
  initialMessages = [],
  initialPartnerPresence = null,
  initialFirstUnreadId = null,
  currentUserId,
  backHref = "/community?tab=chats",
  matchStatus = "active",
  blockedBy = null,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [showConversations, setShowConversations] = useState(true);

  return (
    <div
      className={
        showConversations
          ? "max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-4 sm:py-6 transition-all duration-200"
          : "w-full max-w-none px-2 sm:px-4 lg:px-6 py-4 sm:py-6 transition-all duration-200"
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Desktop Collapsible Conversations Panel (Blue + Green Mix) */}
        <AnimatePresence initial={false}>
          {showConversations && (
            <motion.aside
              key="conversations-sidebar"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.16, ease: "easeOut" }}
              aria-label="Conversations list"
              className="hidden lg:flex lg:col-span-4 xl:col-span-4 flex-col rounded-2xl bg-gradient-to-b from-purple-50/95 via-violet-50/90 to-indigo-50/85 dark:from-purple-950/60 dark:via-slate-900/90 dark:to-indigo-950/60 border border-purple-200/80 dark:border-purple-800/50 shadow-card h-[82vh] min-h-[520px] max-h-[820px] overflow-hidden"
            >
              <div className="p-3.5 sm:p-4 border-b border-purple-200/70 dark:border-purple-800/50 bg-purple-100/70 dark:bg-purple-950/45 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquare
                    size={18}
                    className="text-purple-600 dark:text-purple-300 shrink-0"
                    aria-hidden="true"
                  />
                  <h1 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    Conversations
                  </h1>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-200 dark:bg-purple-800/70 text-purple-900 dark:text-purple-100 font-semibold shadow-xs shrink-0">
                    {activeChats.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowConversations(false)}
                  aria-label="Hide conversations list"
                  title="Hide conversations and expand chat"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-purple-900 dark:text-purple-100 bg-purple-200/90 hover:bg-purple-300/90 dark:bg-purple-800/70 dark:hover:bg-purple-700/80 border border-purple-300/80 dark:border-purple-700/60 shadow-xs transition-colors active:scale-95 shrink-0"
                >
                  <PanelLeftClose size={14} aria-hidden="true" />
                  <span>Hide</span>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                {activeChats.length === 0 ? (
                  <div className="p-6 text-center text-teal-800/70 dark:text-teal-200/70 text-xs">
                    <Users size={24} className="mx-auto mb-2 opacity-60" />
                    No other active chats yet.
                  </div>
                ) : (
                  activeChats.map((conn) => (
                    <ChatListItem
                      key={(conn._id || conn.id)?.toString()}
                      match={conn}
                      isSelected={(conn._id || conn.id)?.toString() === matchId}
                      currentUserId={currentUserId}
                    />
                  ))
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Active Chat Pane — expands across all 12 columns when Conversations is hidden */}
        <div
          className={
            showConversations
              ? "col-span-1 lg:col-span-8 xl:col-span-8"
              : "col-span-1 lg:col-span-12"
          }
        >
          <ChatWindow
            matchId={matchId}
            partner={partner}
            initialMessages={initialMessages}
            initialPartnerPresence={initialPartnerPresence}
            initialFirstUnreadId={initialFirstUnreadId}
            currentUserId={currentUserId}
            backHref={backHref}
            matchStatus={matchStatus}
            blockedBy={blockedBy}
            showConversations={showConversations}
            conversationsCount={activeChats.length}
            onToggleConversations={() => setShowConversations((prev) => !prev)}
          />
        </div>
      </div>
    </div>
  );
}
