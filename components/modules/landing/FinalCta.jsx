// components/modules/landing/FinalCta.jsx
import Link from "next/link";
import { CTA_CONTENT } from "@/lib/landing/content";
import Button from "@/components/ui/Button";

export default function FinalCta() {
  return (
    <section className="py-20 bg-white dark:bg-slate-900">
      <div className="section-container">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-primary p-10 md:p-14 text-center depth-3 edge-light">
          <div className="relative z-10 max-w-xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
              {CTA_CONTENT.heading}
            </h2>
            <p className="text-indigo-100 mb-8">
              {CTA_CONTENT.subtext}
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button
                as={Link}
                href={CTA_CONTENT.primaryHref}
                variant="ghost"
                size="lg"
                className="bg-white text-primary-700 hover:bg-indigo-50 dark:text-primary-700 dark:hover:bg-indigo-50 border-0 depth-1"
              >
                {CTA_CONTENT.primaryLabel}
              </Button>
              <Button
                as={Link}
                href={CTA_CONTENT.secondaryHref}
                variant="ghost"
                size="lg"
                className="border-2 border-white/50 text-white hover:bg-white/10 dark:text-white dark:hover:bg-white/10"
              >
                {CTA_CONTENT.secondaryLabel}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
