// app/language/page.jsx
// Language Help & Campus Glossary for international students.

import { requireUser } from "@/lib/session";
import AppShell from "@/components/layout/AppShell";
import LanguageClient from "@/components/modules/language/LanguageClient";
import { phraseGroups, campusGlossary } from "@/lib/languageData";
import { Languages } from "lucide-react";

export const metadata = {
  title: "Language & Campus Vocabulary – Campus Compass",
};

export default async function LanguagePage() {
  await requireUser("/language");

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-0 py-6 sm:py-8">
        <div className="mb-6">
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-700/60 text-indigo-700 dark:text-indigo-300 inline-flex items-center justify-center shrink-0">
              <Languages size={20} aria-hidden="true" />
            </span>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Language Help & Campus Glossary
            </h1>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Survival Hindi phrases with Romanized pronunciation, audio listening, and essential Indian campus terminology.
          </p>
        </div>

        <LanguageClient
          phraseGroups={phraseGroups}
          campusGlossary={campusGlossary}
        />
      </div>
    </AppShell>
  );
}
