"use client";
// components/modules/checklist/ChecklistClient.jsx
// Interactive checklist: filtering, grouping, optimistic updates, CountUp progress, and aria-live status.

import { useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LayoutGroup } from "framer-motion";
import { AlertCircle, CheckSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { MOTION_CONFIG } from "@/lib/motion/config";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { useToast } from "@/components/ui/Toast";
import Card from "@/components/ui/Card";
import ProgressBar from "@/components/ui/ProgressBar";
import CountUp from "@/components/motion/CountUp";
import EmptyState from "@/components/ui/EmptyState";
import FilterTabs from "./FilterTabs";
import ChecklistGroup from "./ChecklistGroup";
import ChecklistItemCard from "./ChecklistItemCard";

function motivatingLine(done, total) {
  if (total === 0) return "";
  if (done === 0) return "Tick your first item when you are ready.";
  if (done === total) return "All arrival checklist items are complete.";
  if (done / total >= 0.75) return "Almost finished with your arrival setup.";
  if (done / total >= 0.5) return "More than halfway through your arrival checklist.";
  return "Good progress on your arrival checklist.";
}

function groupItems(items) {
  const overdue = [];
  const dueThisWeek = [];
  const later = [];
  const noDeadline = [];
  const done = [];

  for (const item of items) {
    if (item.status === "done") {
      done.push(item);
    } else if (item.isOverdue) {
      overdue.push(item);
    } else if (item.deadlineDate && item.daysLeft <= 7) {
      dueThisWeek.push(item);
    } else if (item.deadlineDate) {
      later.push(item);
    } else {
      noDeadline.push(item);
    }
  }

  return { overdue, dueThisWeek, later, noDeadline, done };
}

export default function ChecklistClient({ initialItems, hasArrivalDate }) {
  const router = useRouter();
  const toast = useToast();
  const [items, setItems] = useState(initialItems);
  const [activeTab, setActiveTab] = useState("all");
  const [pendingId, setPendingId] = useState(null);
  const [announcement, setAnnouncement] = useState("");

  const doneCount = useMemo(() => items.filter((i) => i.status === "done").length, [items]);
  const totalCount = items.length;
  const progress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const counts = useMemo(() => {
    return {
      all: totalCount,
      pending: items.filter((i) => i.status === "pending").length,
      done: doneCount,
      overdue: items.filter((i) => i.status !== "done" && i.isOverdue).length,
    };
  }, [items, doneCount, totalCount]);

  const visibleItems = useMemo(() => {
    if (activeTab === "pending") return items.filter((i) => i.status === "pending");
    if (activeTab === "done") return items.filter((i) => i.status === "done");
    if (activeTab === "overdue") return items.filter((i) => i.status !== "done" && i.isOverdue);
    return items;
  }, [items, activeTab]);

  const handleToggle = useCallback(
    async (itemId, newStatus) => {
      if (pendingId) return;

      const targetItem = items.find((i) => i._id === itemId);
      const itemLabel = targetItem?.title?.replace(/^\[SAMPLE\]\s*/i, "") || "Checklist item";

      setPendingId(itemId);
      setItems((prev) =>
        prev.map((item) => (item._id === itemId ? { ...item, status: newStatus } : item))
      );
      setAnnouncement(`${itemLabel} marked as ${newStatus}.`);

      try {
        const res = await fetch("/api/checklist", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId, status: newStatus }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Could not save your change.");
        }

        if (newStatus === "done") {
          toast({ message: "Item marked as complete.", type: "success" });
        }

        router.refresh();
      } catch (err) {
        const rollbackStatus = newStatus === "done" ? "pending" : "done";
        setItems((prev) =>
          prev.map((item) =>
            item._id === itemId ? { ...item, status: rollbackStatus } : item
          )
        );
        setAnnouncement(`Could not update ${itemLabel}. Reverted to ${rollbackStatus}.`);
        toast({ message: err.message || "Could not save your change. Please try again.", type: "error" });
      } finally {
        setPendingId(null);
      }
    },
    [pendingId, items, toast, router]
  );

  const groups = useMemo(() => groupItems(visibleItems), [visibleItems]);
  const showGrouped = activeTab === "all" || activeTab === "pending";
  const isAllDone = totalCount > 0 && doneCount === totalCount;

  return (
    <div>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {!hasArrivalDate && (
        <div className="mb-5 flex items-start gap-3 p-4 rounded-xl border border-warning-200 bg-warning-50 dark:bg-warning-900/15 dark:border-warning-700">
          <AlertCircle
            size={18}
            className="text-warning-700 dark:text-warning-300 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-warning-900 dark:text-warning-200 mb-0.5">
              Deadlines need your arrival date
            </p>
            <p className="text-xs text-warning-800 dark:text-warning-300">
              Your checklist works now, and deadline badges appear once you add your arrival date.{" "}
              <Link
                href="/onboarding"
                className="underline underline-offset-2 hover:no-underline font-semibold"
              >
                Update your profile
              </Link>
            </p>
          </div>
        </div>
      )}

      {/* Progress summary card */}
      <Card
        variant="default"
        gradientBorder
        accentClass={MODULE_ACCENTS.checklist.topEdge}
        className="mb-6 p-5"
      >
        <div className="flex items-baseline justify-between mb-2">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
            <CountUp
              value={doneCount}
              duration={MOTION_CONFIG.durations.countUpChange}
              changeDuration={MOTION_CONFIG.durations.countUpChange}
            />{" "}
            of {totalCount} done
          </p>
          <span className="text-sm font-bold text-primary-700 dark:text-primary-300 tabular-nums">
            <CountUp
              value={progress}
              duration={MOTION_CONFIG.durations.countUpChange}
              changeDuration={MOTION_CONFIG.durations.countUpChange}
              suffix="%"
            />
          </span>
        </div>
        <ProgressBar value={progress} color="success" size="lg" showLabel={false} />
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
          {motivatingLine(doneCount, totalCount)}
        </p>
      </Card>

      {/* Filter tabs */}
      <div className="mb-5">
        <FilterTabs
          activeTab={activeTab}
          counts={counts}
          onTabChange={(tabId) => {
            setActiveTab(tabId);
            setAnnouncement(`Showing ${tabId} checklist items.`);
          }}
        />
      </div>

      {/* Quiet 100% completion card */}
      {isAllDone && activeTab === "all" && (
        <Card
          variant="default"
          gradientBorder
          accentClass={MODULE_ACCENTS.checklist.topEdge}
          className="mb-6 flex items-center gap-3.5 p-4"
        >
          <div
            className={cn(
              "w-9 h-9 rounded-full flex items-center justify-center shrink-0",
              MODULE_ACCENTS.checklist.iconBg,
              MODULE_ACCENTS.checklist.iconText
            )}
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path
                d="M5 13l4 4L19 7"
                strokeDasharray="24"
                className="animate-draw-check"
              />
            </svg>
          </div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            All arrival checklist items are complete.
          </p>
        </Card>
      )}

      {/* Item list */}
      <LayoutGroup id="checklist-groups">
        {totalCount === 0 ? (
          <EmptyState
            icon={<CheckSquare size={32} />}
            title="No checklist items yet"
            description="Checklist items for your region haven't been added yet. Check back soon or contact your international office."
          />
        ) : visibleItems.length === 0 ? (
          <p className="text-sm text-center text-slate-600 dark:text-slate-300 py-8">
            No items match this filter right now.
          </p>
        ) : showGrouped ? (
          <>
            <ChecklistGroup
              title="Overdue"
              items={groups.overdue}
              onToggle={handleToggle}
              pendingId={pendingId}
            />
            <ChecklistGroup
              title="Due this week"
              items={groups.dueThisWeek}
              onToggle={handleToggle}
              pendingId={pendingId}
            />
            <ChecklistGroup
              title="Later"
              items={groups.later}
              onToggle={handleToggle}
              pendingId={pendingId}
            />
            <ChecklistGroup
              title="No deadline"
              items={groups.noDeadline}
              onToggle={handleToggle}
              pendingId={pendingId}
            />
            {activeTab === "all" && (
              <ChecklistGroup
                title="Completed"
                items={groups.done}
                defaultCollapsed
                onToggle={handleToggle}
                pendingId={pendingId}
              />
            )}
          </>
        ) : (
          <div className="flex flex-col gap-2">
            {visibleItems.map((item) => (
              <ChecklistItemCard
                key={item._id}
                item={item}
                onToggle={handleToggle}
                isPending={pendingId === item._id}
              />
            ))}
          </div>
        )}
      </LayoutGroup>
    </div>
  );
}
