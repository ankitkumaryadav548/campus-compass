// app/dashboard/loading.jsx
import AppShell from "@/components/layout/AppShell";
import Skeleton from "@/components/ui/Skeleton";

export default function DashboardLoading() {
  return (
    <AppShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Welcome banner skeleton */}
        <div className="rounded-3xl bg-slate-200 dark:bg-slate-800 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 depth-2">
          <div className="space-y-3">
            <div className="flex gap-2">
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-6 w-28 rounded-full" />
            </div>
            <Skeleton className="h-9 w-64 sm:w-80" />
            <Skeleton className="h-4 w-72 sm:w-96" />
          </div>
          <Skeleton className="h-14 w-44 rounded-2xl shrink-0" />
        </div>

        {/* 3 metric stat cards skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 depth-1 p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-4 w-16" />
              </div>
              <div className="space-y-1.5">
                <Skeleton className="h-7 w-24" />
                <Skeleton className="h-3.5 w-32" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          ))}
        </div>

        {/* Two-column layout skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-6">
            {/* Do this next */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 depth-2 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Skeleton className="h-9 w-9 rounded-xl" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-52" />
                  </div>
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
              <div className="space-y-3 pt-1">
                {[1, 2, 3, 4].map((row) => (
                  <Skeleton key={row} className="h-11 w-full rounded-xl" />
                ))}
              </div>
            </div>

            {/* Guides */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Skeleton className="h-9 w-9 rounded-xl" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-56" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1, 2].map((g) => (
                  <div
                    key={g}
                    className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 depth-1 p-5 space-y-4"
                  >
                    <div className="flex justify-between items-center">
                      <Skeleton className="h-8 w-8 rounded-lg" />
                      <Skeleton className="h-5 w-24 rounded-full" />
                    </div>
                    <Skeleton className="h-5 w-44" />
                    <Skeleton className="h-2 w-full rounded-full" />
                    <Skeleton className="h-9 w-full rounded-xl" />
                  </div>
                ))}
              </div>
            </div>

            {/* Food link card */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 depth-1 p-6 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-64" />
                </div>
              </div>
              <Skeleton className="h-4 w-20 shrink-0" />
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 depth-1 p-6 space-y-4">
              <Skeleton className="h-5 w-36" />
              {[1, 2, 3].map((b) => (
                <Skeleton key={b} className="h-20 w-full rounded-xl" />
              ))}
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 depth-1 p-6 space-y-4">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 depth-1 p-6 space-y-3">
              <Skeleton className="h-5 w-32" />
              {[1, 2, 3, 4].map((p) => (
                <Skeleton key={p} className="h-6 w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
