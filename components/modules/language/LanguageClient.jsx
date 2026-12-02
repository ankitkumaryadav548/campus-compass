"use client";
// components/modules/language/LanguageClient.jsx
// Interactive search, animated tabs, collapsible sections, copy feedback,
// and Hindi speech synthesis with active-playback state.

import { useState, useMemo, useEffect, useRef } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import {
  Search,
  Volume2,
  Copy,
  Check,
  ChevronDown,
  BookOpen,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";
import EmptyState from "@/components/ui/EmptyState";

export default function LanguageClient({ phraseGroups, campusGlossary }) {
  const toast = useToast();
  const prefersReducedMotion = useReducedMotion();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("phrases"); // "phrases" | "glossary"
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [hasSpeechSupport, setHasSpeechSupport] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setHasSpeechSupport(true);
    }
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleGroup = (groupId) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Filter phrases by English, Hindi, or Romanized text
  const filteredGroups = useMemo(() => {
    if (!normalizedQuery) return phraseGroups;

    return phraseGroups
      .map((group) => {
        const matchingPhrases = group.phrases.filter(
          (p) =>
            p.english.toLowerCase().includes(normalizedQuery) ||
            p.hindi.includes(normalizedQuery) ||
            p.romanized.toLowerCase().includes(normalizedQuery)
        );
        return {
          ...group,
          phrases: matchingPhrases,
        };
      })
      .filter((group) => group.phrases.length > 0);
  }, [phraseGroups, normalizedQuery]);

  // Filter glossary items
  const filteredGlossary = useMemo(() => {
    if (!normalizedQuery) return campusGlossary;

    return campusGlossary.filter(
      (item) =>
        item.term.toLowerCase().includes(normalizedQuery) ||
        item.meaning.toLowerCase().includes(normalizedQuery)
    );
  }, [campusGlossary, normalizedQuery]);

  const totalMatchingPhrases = useMemo(
    () => filteredGroups.reduce((acc, g) => acc + g.phrases.length, 0),
    [filteredGroups]
  );
  const totalMatchingGlossary = filteredGlossary.length;

  const handleCopy = async (text, id, label = "Hindi phrase") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedId(null), 1500);
      toast({ message: `Copied ${label} to clipboard`, type: "success" });
    } catch {
      toast({ message: "Could not copy text to clipboard", type: "error" });
    }
  };

  const handleSpeak = (text, id) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      if (speakingId === id) {
        setSpeakingId(null);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "hi-IN";
      utterance.onend = () => setSpeakingId((curr) => (curr === id ? null : curr));
      utterance.onerror = () => setSpeakingId((curr) => (curr === id ? null : curr));
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeakingId(null);
      toast({ message: "Speech playback failed in this browser", type: "error" });
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Input Bar matching page backdrop */}
      <div className="relative">
        <Search
          size={18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500 dark:text-indigo-400"
          aria-hidden="true"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search phrases in English, Hindi, Romanized, or campus terms..."
          className="w-full rounded-xl border border-indigo-200/90 dark:border-indigo-800/60 bg-indigo-50/90 dark:bg-indigo-950/60 focus:bg-violet-50/95 dark:focus:bg-indigo-950/80 pl-10 pr-16 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 outline-none transition-all duration-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          aria-label="Search campus vocabulary"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-800 dark:text-indigo-200 bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-900/70 dark:hover:bg-indigo-800 rounded-lg px-2.5 py-1 transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      {/* Tabs with shared sliding underline */}
      <LayoutGroup id="language-tabs">
        <div
          role="tablist"
          aria-label="Language navigation tabs"
          className="flex border-b border-indigo-200/80 dark:border-indigo-800/60 gap-2"
        >
          {[
            {
              id: "phrases",
              label: "Everyday Phrases",
              icon: <MessageSquare size={16} aria-hidden="true" />,
              count: totalMatchingPhrases,
            },
            {
              id: "glossary",
              label: "Campus Glossary",
              icon: <BookOpen size={16} aria-hidden="true" />,
              count: totalMatchingGlossary,
            },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-sm font-semibold transition-colors duration-150 min-h-[44px]",
                  isActive
                    ? "text-indigo-800 dark:text-indigo-200 bg-indigo-100/60 dark:bg-indigo-950/45"
                    : "text-slate-600 dark:text-slate-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                )}
              >
                {tab.icon}
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "text-xs px-2 py-0.5 rounded-full font-bold transition-colors",
                    isActive
                      ? "bg-indigo-200 text-indigo-900 dark:bg-indigo-800/80 dark:text-indigo-100"
                      : "bg-indigo-100/80 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
                  )}
                >
                  {tab.count}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="language-tab-underline"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: "spring", stiffness: 420, damping: 32 }
                    }
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-gradient-primary"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {/* Tab Panel: Phrases */}
      <AnimatePresence mode="wait" initial={false}>
        {activeTab === "phrases" ? (
          <motion.div
            key="tab-phrases"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.16 }}
            className="space-y-6"
          >
            {filteredGroups.length === 0 ? (
              <EmptyState
                icon={<Search size={32} />}
                title="No matching phrases found"
                description="Try adjusting your search keywords or browsing the campus glossary tab."
              />
            ) : (
              filteredGroups.map((group) => {
                const isCollapsed = Boolean(collapsedGroups[group.id]);

                return (
                  <div
                    key={group.id}
                    className="rounded-2xl border border-indigo-200/80 dark:border-indigo-800/60 bg-gradient-to-b from-indigo-50/90 via-violet-50/80 to-indigo-100/70 dark:from-indigo-950/65 dark:via-slate-900/90 dark:to-violet-950/60 depth-1 edge-light overflow-hidden"
                  >
                    {/* Group Collapsible Header */}
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      className="w-full flex items-center justify-between p-4 sm:p-5 text-left bg-indigo-100/65 hover:bg-indigo-100 dark:bg-indigo-950/55 dark:hover:bg-indigo-900/60 border-b border-indigo-200/60 dark:border-indigo-800/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                      aria-expanded={!isCollapsed}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            {group.title}
                          </h2>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-200/75 dark:bg-indigo-900/70 text-indigo-800 dark:text-indigo-200 font-semibold">
                            {group.phrases.length}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                          {group.description}
                        </p>
                      </div>

                      <div className="w-8 h-8 rounded-xl bg-indigo-200/70 dark:bg-indigo-900/60 flex items-center justify-center text-indigo-700 dark:text-indigo-200 shrink-0 transition-transform duration-200">
                        <ChevronDown
                          size={18}
                          className={cn(
                            "transition-transform duration-200",
                            !isCollapsed && "rotate-180"
                          )}
                          aria-hidden="true"
                        />
                      </div>
                    </button>

                    {/* Phrases List */}
                    <AnimatePresence initial={false}>
                      {!isCollapsed && (
                        <motion.div
                          initial={prefersReducedMotion ? false : { opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                          transition={{ duration: prefersReducedMotion ? 0.01 : 0.14 }}
                          className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-3.5"
                        >
                          {group.phrases.map((phrase) => {
                            const isSpeaking = speakingId === phrase.id;
                            const isCopied = copiedId === phrase.id;

                            return (
                              <div
                                key={phrase.id}
                                className={cn(
                                  "flex flex-col justify-between p-4 rounded-xl border transition-all duration-150 depth-1",
                                  isSpeaking
                                    ? "bg-gradient-to-br from-violet-100 via-indigo-100 to-purple-100 dark:from-violet-900/70 dark:to-indigo-900/70 border-violet-400 dark:border-violet-400 ring-2 ring-violet-400/30"
                                    : "bg-gradient-to-br from-violet-50/95 via-indigo-50/90 to-purple-50/90 dark:from-indigo-950/70 dark:via-slate-900/85 dark:to-purple-950/60 border-indigo-200/80 dark:border-indigo-800/50 hover:border-indigo-400 dark:hover:border-violet-500 hover-lift"
                                )}
                              >
                                <div className="mb-3">
                                  <p className="text-xs font-semibold text-indigo-700/80 dark:text-indigo-300/85 mb-1">
                                    {phrase.english}
                                  </p>
                                  <p className="text-lg font-bold text-slate-900 dark:text-white tracking-wide mb-1 leading-snug">
                                    {phrase.hindi}
                                  </p>
                                  <p className="text-xs font-medium text-violet-700 dark:text-violet-300 italic">
                                    &ldquo;{phrase.romanized}&rdquo;
                                  </p>
                                </div>

                                <div className="flex items-center gap-2 pt-2.5 border-t border-indigo-200/60 dark:border-indigo-800/50">
                                  {hasSpeechSupport && (
                                    <button
                                      type="button"
                                      onClick={() => handleSpeak(phrase.hindi, phrase.id)}
                                      aria-label={`Listen to ${phrase.english} in Hindi`}
                                      aria-pressed={isSpeaking}
                                      className={cn(
                                        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all min-h-[36px] active:scale-95",
                                        isSpeaking
                                          ? "bg-violet-600 text-white shadow-xs"
                                          : "text-indigo-900 dark:text-indigo-100 bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-900/60 dark:hover:bg-indigo-800/75"
                                      )}
                                    >
                                      <Volume2
                                        size={14}
                                        className={cn(isSpeaking && !prefersReducedMotion && "animate-pulse")}
                                        aria-hidden="true"
                                      />
                                      {isSpeaking ? "Stop" : "Listen"}
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => handleCopy(phrase.hindi, phrase.id)}
                                    aria-label={`Copy Hindi script for ${phrase.english}`}
                                    className={cn(
                                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all min-h-[36px] active:scale-95",
                                      isCopied
                                        ? "bg-emerald-600 text-white shadow-xs"
                                        : "text-violet-900 dark:text-violet-100 bg-violet-100 hover:bg-violet-200 dark:bg-violet-900/60 dark:hover:bg-violet-800/75"
                                    )}
                                  >
                                    {isCopied ? (
                                      <>
                                        <Check size={14} aria-hidden="true" />
                                        Copied
                                      </>
                                    ) : (
                                      <>
                                        <Copy size={14} aria-hidden="true" />
                                        Copy
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            )}
          </motion.div>
        ) : (
          <motion.div
            key="tab-glossary"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.16 }}
            className="space-y-4"
          >
            {filteredGlossary.length === 0 ? (
              <EmptyState
                icon={<Search size={32} />}
                title="No glossary terms found"
                description="No campus terms match your query. Try searching for terms like 'FRRO', 'Warden', or 'Backlog'."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredGlossary.map((item, idx) => {
                  const glossaryKey = `glossary-${idx}`;
                  const isCopied = copiedId === glossaryKey;

                  return (
                    <div
                      key={glossaryKey}
                      className="relative rounded-2xl border border-indigo-200/80 dark:border-indigo-800/60 bg-gradient-to-br from-indigo-50/95 via-violet-50/90 to-emerald-50/75 dark:from-indigo-950/65 dark:via-slate-900/90 dark:to-emerald-950/45 depth-1 edge-light hover-lift p-5 flex flex-col justify-between gap-3"
                    >
                      <div
                        className="absolute inset-x-4 top-0 h-1 rounded-b-full bg-gradient-primary"
                        aria-hidden="true"
                      />
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-900/70 text-indigo-600 dark:text-indigo-300 inline-flex items-center justify-center shrink-0">
                              <Sparkles size={14} aria-hidden="true" />
                            </span>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {item.term}
                            </h3>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(`${item.term}: ${item.meaning}`, glossaryKey, "term")
                            }
                            aria-label={`Copy meaning of ${item.term}`}
                            className={cn(
                              "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all shrink-0 active:scale-95",
                              isCopied
                                ? "bg-emerald-600 text-white"
                                : "bg-indigo-100/90 hover:bg-indigo-200 text-indigo-800 dark:bg-indigo-900/60 dark:hover:bg-indigo-800 dark:text-indigo-200"
                            )}
                          >
                            {isCopied ? (
                              <>
                                <Check size={12} aria-hidden="true" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy size={12} aria-hidden="true" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          {item.meaning}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
