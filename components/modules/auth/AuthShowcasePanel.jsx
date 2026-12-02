// components/modules/auth/AuthShowcasePanel.jsx
"use client";

import Link from "next/link";
import { Compass } from "lucide-react";

const LAYER_TRANSFORMS = [
  "translateZ(-18px) translateY(8px)",
  "translateZ(0px)",
  "translateZ(20px) translateY(-4px)",
];

/**
 * Static CSS 3D layered card stack for desktop login and register split views.
 */
export default function AuthShowcasePanel({
  subtitle,
  heading,
  description,
  benefits,
  footerText,
  variant = "student",
}) {
  const isAdmin = variant === "admin";

  return (
    <div
      className={`hidden lg:flex lg:w-1/2 p-12 text-white flex-col justify-between relative overflow-hidden transition-colors duration-300 ${
        isAdmin
          ? "bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border-r border-slate-800"
          : "bg-gradient-primary"
      }`}
    >
      <div
        aria-hidden="true"
        className="absolute -top-24 -left-24 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -right-24 w-96 h-96 bg-violet-400/20 rounded-full blur-3xl pointer-events-none"
      />

      <div className="relative z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-2xl font-extrabold text-white mb-2"
        >
          <Compass size={32} className="text-white" aria-hidden="true" />
          <span>Campus Compass</span>
        </Link>
        <p className="text-indigo-100 text-sm max-w-sm mt-1">{subtitle}</p>
      </div>

      <div className="relative z-10 my-auto py-8 max-w-md w-full">
        <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight mb-3 text-white leading-tight">
          {heading}
        </h1>
        <p className="text-indigo-100 text-sm mb-8 leading-relaxed">{description}</p>

        {/* Static CSS 3D layered card stack (no canvas or WebGL) */}
        <div className="perspective-1000">
          <div
            className="preserve-3d space-y-3.5 motion-reduce:transform-none"
            style={{ transform: "rotateY(7deg) rotateX(3deg)" }}
          >
            {benefits.slice(0, 3).map((item, idx) => (
              <div
                key={item.title}
                style={{ transform: LAYER_TRANSFORMS[idx] || "translateZ(0px)" }}
                className="rounded-2xl bg-slate-950/35 border border-white/20 edge-light p-4 flex items-start gap-3.5 depth-2 motion-reduce:transform-none"
              >
                <div className="p-2 rounded-xl bg-white/15 shrink-0 text-white">
                  {item.icon}
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">{item.title}</h2>
                  <p className="text-xs text-indigo-100 mt-0.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 text-xs text-indigo-100">{footerText}</div>
    </div>
  );
}
