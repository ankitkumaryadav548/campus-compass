// components/motion/MotionProvider.jsx
"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { MotionConfig } from "framer-motion";

const MotionOverrideContext = createContext({
  simulateReducedMotion: false,
  setSimulateReducedMotion: () => {},
  simulateNoBlur: false,
  setSimulateNoBlur: () => {},
});

export function MotionProvider({ children }) {
  const [simulateReducedMotion, setSimulateReducedMotion] = useState(false);
  const [simulateNoBlur, setSimulateNoBlur] = useState(false);

  // Sync dev simulation classes on root document element
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("simulate-reduced-motion", simulateReducedMotion);
      document.documentElement.classList.toggle("simulate-no-blur", simulateNoBlur);
    }
  }, [simulateReducedMotion, simulateNoBlur]);

  return (
    <MotionOverrideContext.Provider
      value={{
        simulateReducedMotion,
        setSimulateReducedMotion,
        simulateNoBlur,
        setSimulateNoBlur,
      }}
    >
      <MotionConfig reducedMotion={simulateReducedMotion ? "always" : "user"}>
        {children}
      </MotionConfig>
    </MotionOverrideContext.Provider>
  );
}

export function useMotionDevOverrides() {
  return useContext(MotionOverrideContext);
}
