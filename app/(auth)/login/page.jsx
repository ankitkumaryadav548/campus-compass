// app/(auth)/login/page.jsx
// User Login Page with Student vs Admin console login tabs, show/hide password, and demo accounts box.

"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, signOut, useSession } from "next-auth/react";
import {
  Compass,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  ShieldAlert,
} from "lucide-react";
import { Input } from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import AuthStage from "@/components/modules/auth/AuthStage";
import AuthShowcasePanel from "@/components/modules/auth/AuthShowcasePanel";

// Demo accounts for local development testing
const DEMO_ACCOUNTS = [
  { label: "Moses (Uganda)", email: "moses.kato@sample.test", role: "student" },
  { label: "Linh (Vietnam)", email: "linh.pham@sample.test", role: "student" },
  { label: "Amina (Nigeria)", email: "amina.yusuf@sample.test", role: "student" },
  { label: "Admin Staff", email: "admin@sample.test", role: "admin" },
];

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRoleParam = searchParams.get("role");
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const { data: session, status } = useSession();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState(
    initialRoleParam === "admin" ? "admin" : "student"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isShaking, setIsShaking] = useState(false);
  const [showDemoBox, setShowDemoBox] = useState(false);

  const triggerShake = () => {
    setIsShaking(false);
    requestAnimationFrame(() => setIsShaking(true));
  };

  // Sync role param if URL changes
  useEffect(() => {
    if (initialRoleParam === "admin") {
      setActiveTab("admin");
    }
  }, [initialRoleParam]);

  // Redirect if already logged in
  useEffect(() => {
    if (status === "authenticated") {
      if (session?.user?.role === "admin") {
        router.replace("/admin");
      } else {
        router.replace(callbackUrl.startsWith("/admin") ? "/dashboard" : callbackUrl);
      }
    }
  }, [status, session, router, callbackUrl]);

  // Check URL error parameter (e.g. redirected by middleware when inactive)
  useEffect(() => {
    const err = searchParams.get("error");
    if (err === "inactive" || err === "AccountInactive") {
      setErrorMessage("This account is inactive. Please contact the university's international office.");
    }
  }, [searchParams]);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setErrorMessage("");
    setIsShaking(false);
    setEmail("");
    setPassword("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Please enter both email and password.");
      triggerShake();
      return;
    }

    setLoading(true);

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: email.trim().toLowerCase(),
        password,
      });

      if (res?.error) {
        let errorText;
        if (res.error === "AccountInactive" || res.error?.includes("AccountInactive")) {
          errorText = "This account is inactive. Please contact the university's international office.";
        } else if (res.error === "CredentialsSignin") {
          errorText = "Invalid email or password. Please check your credentials.";
        } else {
          errorText = res.error;
        }

        setErrorMessage(errorText);
        triggerShake();
        toast({
          message: errorText,
          type: "error",
        });
        setLoading(false);
        return;
      }

      if (res?.ok) {
        // Inspect session role after successful authentication
        const sessionRes = await fetch("/api/auth/session");
        const sessionData = await sessionRes.json();
        const userRole = sessionData?.user?.role;

        // If user logged in through Admin tab but is not an admin:
        if (activeTab === "admin" && userRole !== "admin") {
          await signOut({ redirect: false });
          const deniedMsg = "Access Denied: This account is not an authorized administrator. Please switch to Student Login.";
          setErrorMessage(deniedMsg);
          triggerShake();
          toast({
            message: "Admin privileges required.",
            type: "error",
          });
          setLoading(false);
          return;
        }

        // If user logged in through Student tab but is an admin:
        if (activeTab === "student" && userRole === "admin") {
          await signOut({ redirect: false });
          const deniedMsg = "This is an administrator account. Please switch to Admin Login to access the admin panel.";
          setErrorMessage(deniedMsg);
          triggerShake();
          toast({
            message: "Administrator account. Please use Admin Login.",
            type: "error",
          });
          setLoading(false);
          return;
        }

        toast({
          message: activeTab === "admin" ? "Welcome to Admin Console" : "Welcome back!",
          type: "success",
        });

        router.refresh();
        if (activeTab === "admin") {
          router.push("/admin");
        } else {
          router.push(callbackUrl.startsWith("/admin") ? "/dashboard" : callbackUrl);
        }
      }
    } catch {
      setErrorMessage("An unexpected error occurred. Please try again.");
      triggerShake();
      toast({
        message: "An unexpected error occurred. Please try again.",
        type: "error",
      });
      setLoading(false);
    }
  };

  const fillDemoAccount = (demoEmail) => {
    setEmail(demoEmail);
    setPassword("Sample@123");
    setErrorMessage("");
  };

  const filteredDemoAccounts = DEMO_ACCOUNTS.filter((acc) =>
    activeTab === "admin" ? acc.role === "admin" : acc.role !== "admin"
  );

  return (
    <AuthStage>
      <AuthShowcasePanel />

      {/* ── Right Form Column ─────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile brand header */}
          <div className="lg:hidden text-center">
            <Link href="/" className="inline-flex items-center gap-2 text-xl font-bold text-indigo-600 dark:text-indigo-400">
              <Compass size={26} aria-hidden="true" />
              <span>Campus Compass</span>
            </Link>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">International student support platform</p>
          </div>

          <div
            onAnimationEnd={() => setIsShaking(false)}
            className={`relative rounded-3xl p-6 sm:p-7 glass-panel depth-3 edge-light border shadow-2xl animate-float focus-within:[animation-play-state:paused] hover:[animation-play-state:paused] ${
              activeTab === "admin"
                ? "border-indigo-300/70 dark:border-indigo-700/60"
                : "border-indigo-200/70 dark:border-indigo-800/60"
            } ${isShaking ? "animate-shake" : ""}`}
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-5 top-0 h-1 rounded-b-full bg-gradient-primary"
            />
            {/* ── Segmented Role Switcher Tabs (Inside Card, Upper of Email & Password) ── */}
            <div className="bg-indigo-100/75 dark:bg-indigo-950/70 p-1 rounded-2xl flex items-center border border-indigo-200/75 dark:border-indigo-800/60 shadow-inner mb-6 mt-1">
              <button
                type="button"
                onClick={() => handleTabSwitch("student")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "student"
                    ? "bg-white/95 dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <GraduationCap size={16} aria-hidden="true" />
                <span>Student Login</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabSwitch("admin")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "admin"
                    ? "bg-white/95 dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <ShieldCheck size={16} aria-hidden="true" />
                <span>Admin Login</span>
              </button>
            </div>

            {errorMessage && (
              <div
                id="login-form-error"
                role="alert"
                className="mb-5 p-3.5 rounded-xl bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800 text-danger-700 dark:text-danger-200 text-sm flex items-start gap-2.5"
              >
                <ShieldAlert size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-snug">{errorMessage}</span>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              aria-describedby={errorMessage ? "login-form-error" : undefined}
              className="space-y-4"
              noValidate
            >
              <Input
                id="login-email"
                type="email"
                label={activeTab === "admin" ? "Admin Email Address" : "Student Email Address"}
                placeholder={activeTab === "admin" ? "admin@campus.edu" : "name@example.com"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={Mail}
                aria-describedby={errorMessage ? "login-form-error" : undefined}
                required
                autoComplete="email"
              />

              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={Lock}
                aria-describedby={errorMessage ? "login-form-error" : undefined}
                required
                autoComplete="current-password"
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="w-full mt-2"
              >
                {activeTab === "admin" ? "Sign In to Admin Console" : "Sign In to Student Account"}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-indigo-200/70 dark:border-indigo-800/60 text-center">
              {activeTab === "admin" ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Administrator accounts are provisioned exclusively by campus IT and the international office.
                </p>
              ) : (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Don&apos;t have an account yet?{" "}
                  <Link
                    href="/register"
                    className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-block min-h-[44px] leading-[44px]"
                  >
                    Create an account
                  </Link>
                </p>
              )}
            </div>
          </div>

          {/* ── Dev-only Demo Accounts Box ───────────────────────────── */}
          {process.env.NODE_ENV !== "production" && (
            <div className="border border-amber-300 dark:border-amber-700/60 rounded-2xl bg-amber-50 dark:bg-amber-950/30 overflow-hidden shadow-sm">
              <button
                type="button"
                onClick={() => setShowDemoBox((prev) => !prev)}
                className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100/50 dark:hover:bg-amber-900/30 transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles size={14} className="text-amber-600" />
                  {activeTab === "admin" ? "Demo Admin Account (Sample Seed)" : "Developer Demo Accounts (Sample Seed)"}
                </span>
                {showDemoBox ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {showDemoBox && (
                <div className="p-4 pt-1 border-t border-amber-200 dark:border-amber-800/50 space-y-2">
                  <p className="text-[11px] text-amber-800 dark:text-amber-300">
                    Click to autofill (password: <code className="font-mono bg-amber-200/60 dark:bg-amber-900 px-1 rounded">Sample@123</code>):
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {filteredDemoAccounts.map((acc) => (
                      <button
                        key={acc.email}
                        type="button"
                        onClick={() => fillDemoAccount(acc.email)}
                        className="text-left p-2 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-700 hover:border-primary-500 transition-all text-xs"
                      >
                        <p className="font-semibold text-slate-800 dark:text-slate-200">{acc.label}</p>
                        <p className="text-[11px] text-slate-500 truncate">{acc.email}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AuthStage>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
