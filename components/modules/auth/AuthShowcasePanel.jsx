// components/modules/auth/AuthShowcasePanel.jsx
"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

const CAMPUS_FRIENDS_PHOTO = {
  src: "/images/auth/students-friends.jpg",
  alt: "Four international university friends talking and laughing together on sunlit campus steps",
};

/**
 * Single campus friends photograph feathered and color-graded to blend into the 3D landing stage.
 */
export default function AuthShowcasePanel() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="hidden lg:flex lg:w-1/2 relative min-h-[calc(100vh-4rem)] p-6 xl:p-10 items-center justify-center">
      {/* Ambient aura harmonizing the photo with the indigo-violet-emerald 3D stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-12 rounded-full bg-gradient-to-br from-indigo-400/25 via-violet-400/20 to-emerald-400/25 blur-3xl"
      />

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.4, ease: "easeOut" }}
        className="relative w-full max-w-[540px] aspect-[3/4] max-h-[82vh] animate-float hover:[animation-play-state:paused]"
      >
        {/* Radial edge feather so the 4-friend photo melts smoothly into the 3D background */}
        <div
          className="relative w-full h-full overflow-hidden rounded-[2.5rem]"
          style={{
            WebkitMaskImage:
              "radial-gradient(closest-side, #000 72%, rgba(0,0,0,0.88) 86%, transparent 100%)",
            maskImage:
              "radial-gradient(closest-side, #000 72%, rgba(0,0,0,0.88) 86%, transparent 100%)",
          }}
        >
          <Image
            src={CAMPUS_FRIENDS_PHOTO.src}
            alt={CAMPUS_FRIENDS_PHOTO.alt}
            fill
            priority
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-cover object-center transition-transform duration-700 hover:scale-[1.03] motion-reduce:hover:scale-100 saturate-[0.9] contrast-[1.02]"
          />

          {/* Subtle cool indigo-violet-emerald color wash tying photo tones to bg-gradient-hero */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-violet-500/12 to-emerald-500/18 mix-blend-color"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-indigo-950/30 via-transparent to-violet-400/10"
          />
        </div>
      </motion.div>
    </div>
  );
}
