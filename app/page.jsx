// app/page.jsx
// Campus Compass landing page composed from calm single-purpose section modules.

import Hero from "@/components/modules/landing/Hero";
import ProblemStrip from "@/components/modules/landing/ProblemStrip";
import FeatureGrid from "@/components/modules/landing/FeatureGrid";
import PersonalizationDemo from "@/components/modules/landing/PersonalizationDemo";
import HowItWorks from "@/components/modules/landing/HowItWorks";
import FinalCta from "@/components/modules/landing/FinalCta";

export default function LandingPage() {
  return (
    <div className="overflow-hidden">
      <Hero />
      <ProblemStrip />
      <FeatureGrid />
      <PersonalizationDemo />
      <HowItWorks />
      <FinalCta />
    </div>
  );
}
