// app/checklist/page.jsx
// Arrival checklist – Server Component.
// Fetches and merges data server-side; hands off interactivity to ChecklistClient.

import { CheckSquare, Globe } from "lucide-react";
import { requireUser } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import { getChecklistForUser } from "@/lib/checklist";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { cn } from "@/lib/utils";
import AppShell from "@/components/layout/AppShell";
import ChecklistClient from "@/components/modules/checklist/ChecklistClient";
import Badge from "@/components/ui/Badge";

export const metadata = {
  title: "Arrival Checklist – Campus Compass",
};

export default async function ChecklistPage() {
  const user = await requireUser("/checklist");
  await connectDB();

  const items = await getChecklistForUser(user);
  const hasArrivalDate = Boolean(user.arrivalDate);

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto px-4 sm:px-0 py-6 sm:py-8">
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
            <div
              className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
                MODULE_ACCENTS.checklist.iconBg,
                MODULE_ACCENTS.checklist.iconText,
                MODULE_ACCENTS.checklist.iconRing
              )}
            >
              <CheckSquare size={18} aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Your arrival checklist
            </h1>
            {user.country && (
              <Badge variant="info" className="flex items-center gap-1">
                <Globe size={11} aria-hidden="true" />
                {user.country}
              </Badge>
            )}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Everything you need to do to get settled. Work through these at your own pace.
          </p>
        </div>

        <ChecklistClient
          initialItems={items}
          hasArrivalDate={hasArrivalDate}
        />
      </div>
    </AppShell>
  );
}
