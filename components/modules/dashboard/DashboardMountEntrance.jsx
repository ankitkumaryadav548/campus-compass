// components/modules/dashboard/DashboardMountEntrance.jsx
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";

const playedPathnames = new Set();
const EntranceContext = createContext(true);

/**
 * Plays the Stagger entrance once on first mount for a pathname.
 * Prevents replay after router.refresh(), tab switches, or navigating back from another page.
 */
export function DashboardMountEntrance({ children, className }) {
  const pathname = usePathname();
  const [shouldAnimate] = useState(() => {
    if (typeof window === "undefined") return true;
    return !playedPathnames.has(pathname);
  });

  useEffect(() => {
    playedPathnames.add(pathname);
  }, [pathname]);

  if (!shouldAnimate) {
    return (
      <EntranceContext.Provider value={false}>
        <div className={className}>{children}</div>
      </EntranceContext.Provider>
    );
  }

  return (
    <EntranceContext.Provider value={true}>
      <Stagger className={className}>{children}</Stagger>
    </EntranceContext.Provider>
  );
}

export function DashboardMountItem({ children, className }) {
  const shouldAnimate = useContext(EntranceContext);

  if (!shouldAnimate) {
    return <div className={className}>{children}</div>;
  }

  return <StaggerItem className={className}>{children}</StaggerItem>;
}
