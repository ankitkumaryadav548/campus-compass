// components/layout/AppShell.jsx
// AppShell wraps authenticated module pages with the Sidebar and responsive 3D stage container.

import Sidebar from "@/components/layout/Sidebar";
import AppShellStage from "@/components/layout/AppShellStage";
import PageEnter from "@/components/motion/PageEnter";

export default function AppShell({ children }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <AppShellStage>
        <PageEnter>{children}</PageEnter>
      </AppShellStage>
    </div>
  );
}

