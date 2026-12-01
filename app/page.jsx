// app/page.jsx
// Campus Compass – Landing Page
// Sections: Hero, Problems, Features, Personalization, How It Works, CTA, Footer
// Uses framer-motion for gentle scroll animations.
// IMPORTANT: country example content below is SAMPLE data only.

"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useInView,
} from "framer-motion";
import {
  CheckSquare,
  Smartphone,
  Utensils,
  Users,
  Languages,
  MessageSquare,
  FileText,
  CreditCard,
  UserX,
  ArrowRight,
  Star,
  MapPin,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Tilt3DCard from "@/components/ui/Tilt3DCard";
import Hero3DGlobe from "@/components/ui/Hero3DGlobe";

// ── Animation helper ──────────────────────────────────────────────────────
const stagger = (delay = 0) => ({
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut", delay } },
});

/** Wraps children in a fade-up animation triggered when in view */
function FadeIn({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      variants={stagger(delay)}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ── Section data ───────────────────────────────────────────────────────────

const PROBLEMS = [
  { icon: Languages,  label: "Language Gap",        desc: "Campus jargon and local language confusion" },
  { icon: Utensils,   label: "Unfamiliar Food",      desc: "Hard to find cuisine from your home region" },
  { icon: FileText,   label: "Documentation Maze",   desc: "FRRO, enrollment, student ID – where to start?" },
  { icon: CreditCard, label: "Banking & SIM",         desc: "No Indian credit history, confusing provider options" },
  { icon: UserX,      label: "Social Isolation",     desc: "Hard to find friends who understand your culture" },
];

const FEATURES = [
  {
    icon: CheckSquare,
    label: "Arrival Checklist",
    desc: "Track all your documentation tasks with deadlines and progress.",
    color: "text-indigo-600 dark:text-indigo-400",
    iconBg: "bg-indigo-50 dark:bg-indigo-950/60 ring-1 ring-indigo-100 dark:ring-indigo-800/50",
    accent: "bg-gradient-to-r from-indigo-500 to-blue-500",
    hoverBorder: "hover:border-indigo-200 dark:hover:border-indigo-800/80",
  },
  {
    icon: Smartphone,
    label: "SIM & Bank Guides",
    desc: "Step-by-step, provider list, required docs – personalized by country.",
    color: "text-violet-600 dark:text-violet-400",
    iconBg: "bg-violet-50 dark:bg-violet-950/60 ring-1 ring-violet-100 dark:ring-violet-800/50",
    accent: "bg-gradient-to-r from-violet-500 to-purple-500",
    hoverBorder: "hover:border-violet-200 dark:hover:border-violet-800/80",
  },
  {
    icon: Utensils,
    label: "Food Finder",
    desc: "Map and filter restaurants by cuisine, diet, and country tags.",
    color: "text-success-600 dark:text-success-400",
    iconBg: "bg-success-50 dark:bg-success-900/40 ring-1 ring-success-100 dark:ring-success-800/50",
    accent: "bg-gradient-to-r from-emerald-500 to-teal-500",
    hoverBorder: "hover:border-success-200 dark:hover:border-success-800/80",
  },
  {
    icon: Users,
    label: "Buddy Matching",
    desc: "Connect with seniors from your country or region – they've been there.",
    color: "text-warning-600 dark:text-warning-400",
    iconBg: "bg-warning-50 dark:bg-warning-900/40 ring-1 ring-warning-100 dark:ring-warning-800/50",
    accent: "bg-gradient-to-r from-amber-500 to-orange-500",
    hoverBorder: "hover:border-warning-200 dark:hover:border-warning-800/80",
  },
  {
    icon: Languages,
    label: "Language Help",
    desc: "Common phrases, campus glossary, and local survival vocabulary.",
    color: "text-sky-600 dark:text-sky-400",
    iconBg: "bg-sky-50 dark:bg-sky-950/60 ring-1 ring-sky-100 dark:ring-sky-800/50",
    accent: "bg-gradient-to-r from-sky-500 to-cyan-500",
    hoverBorder: "hover:border-sky-200 dark:hover:border-sky-800/80",
  },
  {
    icon: MessageSquare,
    label: "AI Chatbot",
    desc: "Ask anything – answers pull from your profile and matching guides.",
    color: "text-rose-600 dark:text-rose-400",
    iconBg: "bg-rose-50 dark:bg-rose-950/60 ring-1 ring-rose-100 dark:ring-rose-800/50",
    accent: "bg-gradient-to-r from-rose-500 to-pink-500",
    hoverBorder: "hover:border-rose-200 dark:hover:border-rose-800/80",
  },
];

// SAMPLE personalization showcase – clearly marked
const SAMPLE_PROFILES = [
  {
    flag: "🇺🇬",
    country: "Uganda",
    regionGroup: "East Africa",
    color: "from-amber-500 to-orange-600",
    sim: "Jio – recommended by East African students (easy KYC)",
    food: "African Spices Kitchen, Kampala Bites – Matooke & Rolex",
    buddy: "David (Uganda, 3rd year BTech) – matched by country",
  },
  {
    flag: "🇻🇳",
    country: "Vietnam",
    regionGroup: "Southeast Asia",
    color: "from-rose-500 to-pink-600",
    sim: "Airtel – popular among Vietnamese students",
    food: "Pho Garden, Viet House – Pho & Bánh mì nearby",
    buddy: "Linh (Vietnam, 2nd year MCA) – same country match",
  },
  {
    flag: "🇳🇬",
    country: "Nigeria",
    regionGroup: "West Africa",
    color: "from-emerald-500 to-teal-600",
    sim: "BSNL + Jio – recommended for Nigerian passports",
    food: "Afro Spice, West African Kitchen – Jollof & Egusi",
    buddy: "Chidi (Nigeria, Final year MBA) – matched by country",
  },
];

const HOW_IT_WORKS = [
  { step: 1, title: "Sign up",                  desc: "Create your free account in just a few steps." },
  { step: 2, title: "Tell us about you",         desc: "Share your country, university, diet, and languages during onboarding." },
  { step: 3, title: "Get your personal plan",    desc: "Checklist, guides and food places — all tailored to you." },
  { step: 4, title: "Meet your buddy",           desc: "Get matched with a senior from your country or region." },
];

// ── Page ───────────────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div className="overflow-hidden">

      {/* ── 1. HERO ───────────────────────────────────────────────── */}
      <section className="relative lg:min-h-[85vh] lg:flex lg:items-center bg-gradient-hero dark:bg-gradient-hero-dark overflow-hidden">
        {/* Decorative blobs */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          <div className="blob w-96 h-96 bg-indigo-300 dark:bg-indigo-700 top-10 -left-20" />
          <div className="blob w-80 h-80 bg-violet-300 dark:bg-violet-800 top-40 right-10 animation-delay-2000" style={{ animationDelay: "2s" }} />
          <div className="blob w-72 h-72 bg-teal-200 dark:bg-teal-900 bottom-10 left-1/3 animation-delay-4000" style={{ animationDelay: "4s" }} />
        </div>

        <div className="section-container relative z-10 pt-5 pb-12 sm:py-16 lg:py-20 grid lg:grid-cols-2 gap-6 lg:gap-12 items-center">
          {/* Left: headline + CTAs */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge variant="info" dot className="mb-3 sm:mb-5">
                🌍 For international students in India
              </Badge>

              <h1 className="text-3xl sm:text-5xl lg:text-display-lg font-extrabold text-slate-900 dark:text-white leading-tight mb-3 sm:mb-6">
                Your new campus,{" "}
                <span className="text-gradient">made familiar</span>
              </h1>

              <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-300 mb-5 sm:mb-8 max-w-lg leading-relaxed">
                Campus Compass gives you personalized guides, food recommendations,
                documentation help and a buddy — all tailored to <strong>your home country</strong>.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
                <Button
                  as={Link}
                  href="/register"
                  variant="primary"
                  size="md"
                  className="px-4 py-2.5 sm:px-7 sm:py-3 sm:text-base sm:min-h-[52px]"
                  rightIcon={ArrowRight}
                >
                  Get Started Free
                </Button>
                <Button
                  as="a"
                  href="#how-it-works"
                  variant="secondary"
                  size="md"
                  className="px-4 py-2.5 sm:px-7 sm:py-3 sm:text-base sm:min-h-[52px]"
                >
                  See How It Works
                </Button>
              </div>

              <p className="mt-3 sm:mt-4 text-xs text-slate-600 dark:text-slate-300">
                Free for international students
              </p>
            </motion.div>
          </div>

          {/* Right: Interactive 3D Globe + Example student plan card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative flex flex-col items-center justify-center pt-1 lg:pt-0"
          >
            {/* Interactive 3D Globe */}
            <div className="relative flex flex-col items-center justify-center">
              <Hero3DGlobe className="w-[260px] h-[260px] sm:w-[360px] sm:h-[360px] lg:w-[430px] lg:h-[430px]" />

              <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-200 text-center">
                Students arriving from many countries
              </p>

              {/* Drag cue */}
              <div className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 px-3 py-1 text-[11px] font-medium text-slate-800 dark:text-slate-100 shadow-sm whitespace-nowrap">
                Drag horizontally to rotate
              </div>

              {/* Floating AI badge */}
              <motion.div
                animate={{ y: [-4, 4, -4] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="pointer-events-none absolute top-10 -right-1 sm:right-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-lg rounded-2xl px-3 py-2 text-xs font-medium text-primary-700 dark:text-primary-200 border border-primary-200 dark:border-primary-700"
              >
                <Sparkles size={12} className="inline mr-1 text-amber-500" aria-hidden="true" />
                AI-powered
              </motion.div>

              {/* Floating food badge */}
              <motion.div
                animate={{ y: [4, -4, 4] }}
                transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
                className="pointer-events-none hidden sm:block absolute bottom-14 -left-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-lg rounded-2xl px-3 py-2 text-xs font-medium text-success-800 dark:text-success-200 border border-success-200 dark:border-success-700"
              >
                <MapPin size={12} className="inline mr-1 text-success-600 dark:text-success-400" aria-hidden="true" />
                Food near you
              </motion.div>
            </div>

            {/* 3D-angled Example student plan card */}
            <div className="mt-4 lg:mt-0 lg:absolute lg:-bottom-6 lg:-right-4 z-10 w-full max-w-[290px]">
              <Tilt3DCard maxTilt={8} restX={4} restY={-9} glare className="w-full">
                <div className="relative preserve-3d bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl shadow-[0_20px_45px_-12px_rgba(79,70,229,0.28)] border border-slate-200/90 dark:border-slate-700/80 border-b-[4px] border-b-indigo-200 dark:border-b-indigo-900 p-4">
                  <div
                    style={{ transform: "translateZ(16px)" }}
                    className="flex items-center justify-between gap-2 mb-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-lg shadow-md">
                        🇺🇬
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-900 dark:text-white">Moses K.</p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">BTech · Uganda</p>
                      </div>
                    </div>
                    <Badge variant="neutral">Example</Badge>
                  </div>

                  {[
                    { emoji: "📱", label: "Get a SIM card", status: "pending" },
                    { emoji: "🏦", label: "Open bank account", status: "pending" },
                    { emoji: "👥", label: "David – Uganda buddy", status: "matched" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0"
                    >
                      <span className="text-sm">{item.emoji}</span>
                      <span className="flex-1 text-xs text-slate-800 dark:text-slate-100">{item.label}</span>
                      <Badge
                        variant={item.status === "matched" ? "info" : "warning"}
                        dot
                      >
                        {item.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </Tilt3DCard>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── 2. PROBLEMS STRIP ─────────────────────────────────────── */}
      <section className="py-16 bg-white dark:bg-slate-900 border-y border-slate-100 dark:border-slate-800">
        <div className="section-container">
          <FadeIn className="text-center mb-10">
            <p className="text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider mb-2">
              The challenges are real
            </p>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
              International students face these every day
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {PROBLEMS.map((p, i) => (
              <FadeIn key={p.label} delay={i * 0.08}>
                <Card className="text-center h-full transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover hover:border-danger-200 dark:hover:border-danger-800/60">
                  <div className="mx-auto mb-3 w-11 h-11 rounded-xl bg-danger-50 dark:bg-danger-900/30 ring-1 ring-danger-100 dark:ring-danger-800/40 flex items-center justify-center text-danger-600 dark:text-danger-400">
                    <p.icon size={20} aria-hidden="true" />
                  </div>
                  <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 mb-1">{p.label}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{p.desc}</p>
                </Card>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. FEATURES ───────────────────────────────────────────── */}
      <section id="features" className="relative py-20 sm:py-24 bg-slate-50 dark:bg-slate-950 overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-indigo-200/35 dark:bg-indigo-900/20 blur-3xl" />
          <div className="absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-violet-200/35 dark:bg-violet-900/20 blur-3xl" />
        </div>

        <div className="section-container relative z-10">
          <FadeIn className="text-center mb-14">
            <Badge variant="info" className="mb-4">Everything in one place</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Built for <span className="text-gradient">every international student</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
              From day one to graduation — Campus Compass has you covered.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <FadeIn key={f.label} delay={i * 0.07}>
                <Card
                  gradientBorder
                  accentClass={f.accent}
                  icon={f.icon}
                  iconColor={f.color}
                  iconBg={f.iconBg}
                  padding="p-7"
                  className={cn(
                    "h-full transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover",
                    f.hoverBorder
                  )}
                >
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2">{f.label}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{f.desc}</p>
                </Card>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. PERSONALIZATION SHOWCASE ───────────────────────────── */}
      <section className="py-20 bg-white dark:bg-slate-900 border-y border-slate-100 dark:border-slate-800">
        <div className="section-container">
          <FadeIn className="text-center mb-12">
            <Badge variant="success" className="mb-4">Country-aware content</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              The <span className="text-gradient">same app</span>, tailored for you
            </h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
              Your home country shapes what you see — from buddy matches to food spots to SIM card advice.
            </p>
            <p className="mt-2 text-xs text-amber-600 dark:text-amber-400 font-medium">
              ⚠️ All content below is SAMPLE data for demonstration only.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAMPLE_PROFILES.map((profile, i) => (
              <FadeIn key={profile.country} delay={i * 0.1}>
                <Tilt3DCard maxTilt={6} className="h-full">
                  <div className="h-full rounded-2xl border border-slate-200 dark:border-slate-700/80 overflow-hidden bg-white dark:bg-slate-800/95 shadow-card hover:shadow-card-hover transition-shadow duration-200">
                    {/* Gradient header */}
                    <div className={`bg-gradient-to-r ${profile.color} p-5`}>
                      <div className="flex items-center gap-3">
                        <span className="text-4xl">{profile.flag}</span>
                        <div>
                          <p className="font-bold text-white text-lg">{profile.country}</p>
                          <p className="text-white/90 text-xs">{profile.regionGroup}</p>
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 divide-y divide-slate-100 dark:divide-slate-700/70">
                      <div className="pb-3.5">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">📱 SIM Recommendation</p>
                        <p className="text-sm text-slate-700 dark:text-slate-200">{profile.sim}</p>
                      </div>
                      <div className="py-3.5">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">🍽️ Food Near You</p>
                        <p className="text-sm text-slate-700 dark:text-slate-200">{profile.food}</p>
                      </div>
                      <div className="pt-3.5">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">👥 Your Buddy</p>
                        <p className="text-sm text-slate-700 dark:text-slate-200">{profile.buddy}</p>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. HOW IT WORKS ───────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 sm:py-24 bg-gradient-hero dark:bg-gradient-hero-dark">
        <div className="section-container">
          <FadeIn className="text-center mb-14">
            <Badge variant="info" className="mb-4">Simple process</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Up and running in <span className="text-gradient">4 steps</span>
            </h2>
          </FadeIn>

          {/* Steps with connecting line on desktop */}
          <div className="relative">
            {/* Connecting line */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-9 left-1/2 -translate-x-1/2 w-3/4 h-0.5 bg-gradient-to-r from-indigo-200 via-violet-200 to-teal-200 dark:from-indigo-800 dark:via-violet-800 dark:to-teal-800"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {HOW_IT_WORKS.map((step, i) => (
                <FadeIn key={step.step} delay={i * 0.1}>
                  <div className="flex flex-col items-center text-center">
                    {/* Circle number */}
                    <div className="relative z-10 w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold text-xl shadow-[0_12px_26px_-4px_rgba(79,70,229,0.45),inset_0_2px_4px_rgba(255,255,255,0.45)] border-b-4 border-indigo-800/40 mb-5 transition-transform duration-200 hover:scale-105">
                      {step.step}
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white mb-2">{step.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{step.desc}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. FINAL CTA BANNER ───────────────────────────────────── */}
      <section className="py-20 bg-white dark:bg-slate-900">
        <div className="section-container">
          <FadeIn>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-primary p-10 md:p-16 text-center shadow-2xl">
              {/* Background pattern */}
              <div aria-hidden="true" className="absolute inset-0 pointer-events-none opacity-10">
                <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full bg-white" />
                <div className="absolute bottom-0 right-1/4 w-48 h-48 rounded-full bg-white" />
              </div>

              <div className="relative z-10">
                <span className="text-5xl mb-4 block" aria-hidden="true">🌏</span>
                <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
                  Ready to feel at home — anywhere?
                </h2>
                <p className="text-indigo-100 mb-8 max-w-lg mx-auto">
                  Join Campus Compass and get personalized support from day one of your international student journey.
                </p>
                <div className="flex flex-wrap gap-4 justify-center">
                  <Button
                    as={Link}
                    href="/register"
                    variant="ghost"
                    size="lg"
                    className="bg-white text-primary-700 hover:bg-indigo-50 dark:text-primary-700 dark:hover:bg-indigo-50 border-0 shadow-lg"
                    rightIcon={ArrowRight}
                  >
                    Create Free Account
                  </Button>
                  <Button
                    as={Link}
                    href="/login"
                    variant="ghost"
                    size="lg"
                    className="border-2 border-white/40 text-white hover:bg-white/10 dark:text-white dark:hover:bg-white/10"
                  >
                    Log In
                  </Button>
                </div>
                <p className="mt-4 text-xs text-indigo-200 flex items-center justify-center gap-1">
                  <Star size={12} aria-hidden="true" /> Free for all international students
                </p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

    </div>
  );
}

