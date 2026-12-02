// app/currency/page.jsx
// Server Component for the Currency Exchanger module tailored to the student's home country.

import { requireUser } from "@/lib/session";
import AppShell from "@/components/layout/AppShell";
import CurrencyConverter from "@/components/modules/currency/CurrencyConverter";
import { getDefaultCurrencyForCountry } from "@/lib/currency/currencies";
import { getExchangeRates } from "@/lib/currency/rates";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { ArrowLeftRight } from "lucide-react";

export const metadata = {
  title: "Currency Exchanger – Campus Compass",
};

export default async function CurrencyPage() {
  const user = await requireUser("/currency");
  const defaultFromCode = getDefaultCurrencyForCountry(user.country);
  const ratesData = await getExchangeRates();

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-0 py-6 sm:py-8 space-y-6">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <span
              className={`w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 ${MODULE_ACCENTS.currency.iconBg} ${MODULE_ACCENTS.currency.iconText} ${MODULE_ACCENTS.currency.iconRing}`}
            >
              <ArrowLeftRight size={19} aria-hidden="true" />
            </span>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Currency Exchanger
            </h1>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Convert your home currency to Indian Rupees (INR) quickly before transfers, shopping, or campus budgeting.
          </p>
        </div>

        <CurrencyConverter
          userCountry={user.country || ""}
          defaultFromCode={defaultFromCode}
          initialRatesData={ratesData}
        />
      </div>
    </AppShell>
  );
}
