// app/design-system/page.jsx
// DEV-ONLY: Design system showcase – displays every UI component in all states.
// Remove or protect this route before production.

"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import GlassCard from "@/components/ui/GlassCard";
import { Input, Select } from "@/components/ui/Input";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import Skeleton, { CardSkeleton } from "@/components/ui/Skeleton";
import EmptyState from "@/components/ui/EmptyState";
import StepCard from "@/components/ui/StepCard";
import FadeIn from "@/components/motion/FadeIn";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import CountUp from "@/components/motion/CountUp";
import { useMotionDevOverrides } from "@/components/motion/MotionProvider";
import { useTheme } from "@/components/layout/ThemeProvider";
import {
  Mail,
  Search,
  Settings,
  Trash2,
  ArrowRight,
  Compass,
  RotateCw,
  Sun,
  Moon,
  Sparkles,
  Layers,
  Activity,
} from "lucide-react";

function Section({ title, description, children }) {
  return (
    <section className="mb-12">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between mb-1">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">{title}</h2>
        {description && (
          <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
        )}
      </div>
      <div className="h-px bg-slate-200 dark:bg-slate-700 mb-6" />
      {children}
    </section>
  );
}

export default function DesignSystemPage() {
  const toast = useToast();
  const { theme, toggleTheme } = useTheme();
  const {
    simulateReducedMotion,
    setSimulateReducedMotion,
    simulateNoBlur,
    setSimulateNoBlur,
  } = useMotionDevOverrides();

  const [modalOpen, setModalOpen] = useState(false);
  const [steps, setSteps] = useState([false, false, true]);
  const [motionKey, setMotionKey] = useState(0);
  const [countUpValue, setCountUpValue] = useState(78);

  const handleReplayMotion = () => {
    setMotionKey((prev) => prev + 1);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="warning" dot>DEV ONLY</Badge>
          <Badge variant="info">Motion & Glass 2.0</Badge>
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-2">
          🎨 Design System Showcase
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          All UI components in every variant, state, motion token, and glass tier.
        </p>
      </div>

      {/* ── MOTION TOKENS & PRIMITIVES ──────────────────────────── */}
      <Section
        title="✨ Motion & Animation Foundation"
        description="Transform & opacity animations strictly respecting prefers-reduced-motion"
      >
        {/* Dev Controls Bar */}
        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={RotateCw}
              onClick={handleReplayMotion}
            >
              Replay Animations
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCountUpValue((v) => (v === 78 ? 96 : 78))}
            >
              Update Count ({countUpValue})
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={simulateReducedMotion}
                onChange={(e) => setSimulateReducedMotion(e.target.checked)}
                className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500 border-slate-300 dark:border-slate-600"
              />
              <span>Simulate reduced motion</span>
            </label>
          </div>
        </div>

        {/* Motion Showcase Grid */}
        <div key={motionKey} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* FadeIn Demo */}
          <FadeIn y={8}>
            <Card className="h-full">
              <div className="flex items-center gap-2 mb-2 text-primary-600 font-semibold text-sm">
                <Sparkles size={16} />
                <h3>FadeIn Primitive</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Fades in and rises by 8px in 250ms base duration. Respects reduced motion instantly.
              </p>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
                <span className="text-xs font-mono text-primary-600 dark:text-primary-400">
                  y: 8px · dur: 250ms
                </span>
              </div>
            </Card>
          </FadeIn>

          {/* Stagger Demo */}
          <Card className="h-full">
            <div className="flex items-center gap-2 mb-2 text-primary-600 font-semibold text-sm">
              <Layers size={16} />
              <h3>Stagger & StaggerItem</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Sequential entrance at 70ms step per child item.
            </p>
            <Stagger className="space-y-1.5">
              {["First checklist item", "Second guide verified", "Third peer connected"].map(
                (text, idx) => (
                  <StaggerItem key={idx}>
                    <div className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                      <span>{text}</span>
                      <span className="text-[10px] text-slate-400 font-mono">+{idx * 70}ms</span>
                    </div>
                  </StaggerItem>
                )
              )}
            </Stagger>
          </Card>

          {/* CountUp & Keyframe Utilities */}
          <Card className="h-full">
            <div className="flex items-center gap-2 mb-2 text-primary-600 font-semibold text-sm">
              <Activity size={16} />
              <h3>CountUp & Keyframes</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Tabular numbers counting with ease-out, plus shimmer & hover-lift.
            </p>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center mb-3">
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
                <CountUp value={countUpValue} suffix="%" />
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Arrival Readiness Score</div>
            </div>
          </Card>
        </div>
      </Section>

      {/* ── GLASS TOKENS & CONTRAST TIER ────────────────────────── */}
      <Section
        title="💎 Glass Token Hierarchy (WCAG AA Contrast ≥ 4.5:1)"
        description="Bar (alpha 0.72-0.75, blur 12px), Panel (alpha 0.86, blur 16px), Float (alpha 0.70-0.72, blur 10px)"
      >
        {/* Glass Controls Bar */}
        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={theme === "dark" ? Sun : Moon}
              onClick={toggleTheme}
            >
              Toggle {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </Button>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={simulateNoBlur}
              onChange={(e) => setSimulateNoBlur(e.target.checked)}
              className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500 border-slate-300 dark:border-slate-600"
            />
            <span>Simulate no blur support (solid fallback)</span>
          </label>
        </div>

        {/* Noisy Background Container to Test Blur & Readability */}
        <div className="relative rounded-3xl p-6 overflow-hidden border border-slate-300 dark:border-slate-700 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
          {/* High-frequency background visual patterns */}
          <div
            className="absolute inset-0 opacity-30 mix-blend-overlay pointer-events-none"
            style={{
              backgroundImage: `repeating-linear-gradient(45deg, #000 0, #000 10px, transparent 10px, transparent 20px)`,
            }}
          />
          <div className="absolute top-4 left-1/4 w-48 h-48 bg-yellow-400 rounded-full blur-2xl opacity-60 pointer-events-none" />
          <div className="absolute bottom-4 right-1/4 w-56 h-56 bg-cyan-400 rounded-full blur-2xl opacity-60 pointer-events-none" />

          {/* Glass Variant Cards on Noisy Backdrop */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Glass Bar */}
            <GlassCard variant="bar">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  glass-bar
                </span>
                <Badge variant="neutral" className="text-[10px]">12px blur</Badge>
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                Navigation Bars
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Light: 75% alpha / Dark: 72% alpha. Used for public Navbar, AppShell header & mobile bottom bar.
              </p>
            </GlassCard>

            {/* Glass Panel */}
            <GlassCard variant="panel">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  glass-panel
                </span>
                <Badge variant="neutral" className="text-[10px]">16px blur</Badge>
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                Modals & Toasts
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Light: 86% alpha / Dark: 86% alpha. High opacity for complex cards, modals, and toasts.
              </p>
            </GlassCard>

            {/* Glass Float */}
            <GlassCard variant="float">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  glass-float
                </span>
                <Badge variant="neutral" className="text-[10px]">10px blur</Badge>
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                Floating Menus
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Light: 72% alpha / Dark: 70% alpha. Airy floating style for overlays, popovers, and status chips.
              </p>
            </GlassCard>
          </div>
        </div>
      </Section>

      {/* ── BUTTONS ────────────────────────────────────────────── */}
      <Section title="Button">
        <div className="space-y-4">
          {/* Variants */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Variants</p>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
            </div>
          </div>

          {/* Sizes */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Sizes</p>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="sm">Small</Button>
              <Button variant="primary" size="md">Medium</Button>
              <Button variant="primary" size="lg">Large</Button>
            </div>
          </div>

          {/* Icons */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">With Icons</p>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" leftIcon={Mail}>Left icon</Button>
              <Button variant="secondary" rightIcon={ArrowRight}>Right icon</Button>
              <Button variant="ghost" leftIcon={Settings} rightIcon={ArrowRight}>Both icons</Button>
            </div>
          </div>

          {/* States */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">States</p>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" loading>Loading</Button>
              <Button variant="primary" disabled>Disabled</Button>
              <Button variant="danger" leftIcon={Trash2}>Delete</Button>
            </div>
          </div>
        </div>
      </Section>

      {/* ── CARDS ──────────────────────────────────────────────── */}
      <Section title="Card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-1">Basic Card</h3>
            <p className="text-sm text-slate-500">Default card with shadow and border.</p>
          </Card>
          <Card interactive>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-1">Interactive Card</h3>
            <p className="text-sm text-slate-500">Uses global .hover-lift (-2px, stronger border & shadow).</p>
          </Card>
          <Card gradientBorder icon={Compass} iconColor="text-primary-600">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-1">Gradient + Icon</h3>
            <p className="text-sm text-slate-500">Top border gradient and icon badge.</p>
          </Card>
        </div>
      </Section>

      {/* ── INPUTS ─────────────────────────────────────────────── */}
      <Section title="Input & Select">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
          <Input label="Email address" placeholder="you@example.com" leftIcon={Mail} helper="We'll never share your email." />
          <Input label="Search" placeholder="Search..." leftIcon={Search} />
          <Input label="With error" placeholder="Enter value" error="This field is required." />
          <Select
            label="Country"
            placeholder="Select your country"
            options={[
              { value: "Uganda",  label: "🇺🇬 Uganda"  },
              { value: "Vietnam", label: "🇻🇳 Vietnam" },
              { value: "Nigeria", label: "🇳🇬 Nigeria" },
            ]}
            helper="Your country personalizes your content."
          />
        </div>
      </Section>

      {/* ── BADGES ─────────────────────────────────────────────── */}
      <Section title="Badge">
        <div className="flex flex-wrap gap-3">
          <Badge variant="info">Info</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="danger">Danger</Badge>
          <Badge variant="neutral">Neutral</Badge>
          <Badge variant="info" dot>Info with dot</Badge>
          <Badge variant="success" dot>Active</Badge>
          <Badge variant="warning" dot>Pending</Badge>
          <Badge variant="danger" dot>Error</Badge>
        </div>
      </Section>

      {/* ── PROGRESS BARS ─────────────────────────────────────── */}
      <Section title="ProgressBar">
        <div className="space-y-5 max-w-md">
          <ProgressBar value={75}  color="primary" label="Profile completion" />
          <ProgressBar value={40}  color="success" label="Checklist progress" size="lg" />
          <ProgressBar value={60}  color="warning" label="Days remaining" size="sm" />
          <ProgressBar value={15}  color="danger"  label="Urgency" />
          <ProgressBar value={100} color="success" label="SIM guide" />
        </div>
      </Section>

      {/* ── MODAL ─────────────────────────────────────────────── */}
      <Section title="Modal">
        <Button variant="primary" onClick={() => setModalOpen(true)}>Open Modal</Button>
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Sample Modal"
          size="md"
        >
          <p className="text-slate-600 dark:text-slate-300 mb-6">
            This is an accessible modal with ESC-to-close, solid dim backdrop, glass-panel styling, and smooth 0.96 scale entrance.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={() => setModalOpen(false)}>Confirm</Button>
          </div>
        </Modal>
      </Section>

      {/* ── TOAST ─────────────────────────────────────────────── */}
      <Section title="Toast">
        <div className="flex flex-wrap gap-3">
          <Button variant="primary"   onClick={() => toast({ message: "✅ Profile saved successfully!", type: "success" })}>Success Toast</Button>
          <Button variant="danger"    onClick={() => toast({ message: "❌ Failed to load data. Please retry.", type: "error" })}>Error Toast</Button>
          <Button variant="secondary" onClick={() => toast({ message: "ℹ️ Your checklist has been updated.", type: "info" })}>Info Toast</Button>
        </div>
      </Section>

      {/* ── SKELETON ──────────────────────────────────────────── */}
      <Section title="Skeleton">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <CardSkeleton lines={3} />
          <CardSkeleton lines={4} />
          <div className="space-y-3">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      </Section>

      {/* ── EMPTY STATE ───────────────────────────────────────── */}
      <Section title="EmptyState">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <EmptyState
              title="No buddies yet"
              description="We're finding the best match from your country. Check back soon!"
              actionLabel="Browse community"
              onAction={() => toast({ message: "Navigating...", type: "info" })}
            />
          </Card>
          <Card>
            <EmptyState
              title="No places found"
              description="No restaurants match your current filters. Try adjusting them."
            />
          </Card>
        </div>
      </Section>

      {/* ── STEP CARD ─────────────────────────────────────────── */}
      <Section title="StepCard">
        <div className="space-y-3 max-w-lg">
          {["Visit a Jio or Airtel store", "Show your passport & student ID", "Choose a prepaid plan"].map((title, i) => (
            <StepCard
              key={i}
              stepNumber={i + 1}
              title={title}
              description={i === 0 ? "Bring original documents + 1 photocopy." : undefined}
              done={steps[i]}
              onToggle={() => setSteps((prev) => prev.map((v, j) => j === i ? !v : v))}
            />
          ))}
        </div>
      </Section>
    </div>
  );
}

