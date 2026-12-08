"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  LayoutDashboard,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Zap,
} from "lucide-react";
import {
  getCustomerDashboard,
  getStoredToken,
  switchCustomerModelTier,
} from "@/lib/api";

interface PreplyAppNavProps {
  active: "dashboard" | "profile" | "students" | "growth" | "billing";
}

export function PreplyAppNav({ active }: PreplyAppNavProps) {
  const [tokenBalance, setTokenBalance] = useState<number | null>(null);
  const [modelTier, setModelTier] = useState<"economic" | "strong">("economic");
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    if (!getStoredToken()) return;
    getCustomerDashboard()
      .then((res) => {
        setTokenBalance(res.wallet?.token_balance ?? 0);
        setModelTier(
          res.active_plan.model_tier === "strong" ? "strong" : "economic"
        );
      })
      .catch(() => {});
  }, [active]);

  const handleToggleTier = async (next: "economic" | "strong") => {
    if (switching || next === modelTier) return;
    setSwitching(true);
    try {
      const res = await switchCustomerModelTier(next);
      setModelTier(res.model_tier);
    } catch {
      // ignore if unauthenticated
    } finally {
      setSwitching(false);
    }
  };

  const desktopCls = (key: string) =>
    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition whitespace-nowrap ${
      active === key
        ? "veloa-btn-glow text-white"
        : "border border-purple-300/15 bg-white/5 text-[#d2cbd8] hover:border-purple-400/35 hover:bg-purple-500/15 hover:text-white"
    }`;

  return (
    <>
      {/* Desktop Centered Glass Sub-Nav + Live Wallet & Model Switcher */}
      <div className="hidden border-b border-purple-300/10 bg-[#0b0714]/75 backdrop-blur-md md:block">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-6 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/app/dashboard" className={desktopCls("dashboard")}>
              <LayoutDashboard className="h-4 w-4" />
              داشبورد من
            </Link>
            <Link href="/app/preply/onboarding" className={desktopCls("profile")}>
              <UserCheck className="h-4 w-4" />
              ماژول ۱: پروفایل
            </Link>
            <Link href="/app/preply/students" className={desktopCls("students")}>
              <Users className="h-4 w-4" />
              ماژول ۲ و ۳: چت و Trial
            </Link>
            <Link href="/app/preply/growth" className={desktopCls("growth")}>
              <TrendingUp className="h-4 w-4" />
              رشد و همیار زنده
            </Link>
            <Link href="/app/preply/billing" className={desktopCls("billing")}>
              <CreditCard className="h-4 w-4" />
              کیف‌پول و پلن‌ها
            </Link>
          </div>

          {tokenBalance !== null && (
            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="سوییچ قدرت مدل"
                className="inline-flex items-center rounded-full border border-white/[0.1] bg-[#07050c] p-0.5 text-[11px] font-extrabold"
              >
                <button
                  type="button"
                  disabled={switching}
                  onClick={() => handleToggleTier("economic")}
                  className={`rounded-full px-2.5 py-1 transition ${
                    modelTier === "economic"
                      ? "bg-emerald-500/25 text-emerald-200"
                      : "text-[#8a8298] hover:text-white"
                  }`}
                >
                  اقتصادی
                </button>
                <button
                  type="button"
                  disabled={switching}
                  onClick={() => handleToggleTier("strong")}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                    modelTier === "strong"
                      ? "bg-purple-500/30 text-[#e2b6ff]"
                      : "text-[#8a8298] hover:text-white"
                  }`}
                >
                  <Zap className="h-3 w-3" />
                  قوی
                </button>
              </div>
              <Link
                href="/app/preply/billing"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/12 px-3 py-1.5 text-[11px] font-extrabold text-amber-200 hover:bg-amber-500/20"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span className="tabular-nums">
                  {tokenBalance.toLocaleString("fa-IR")} توکن
                </span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Compact Wallet + Model Switcher Strip */}
      {tokenBalance !== null && (
        <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] bg-[#0b0714]/90 px-3 py-2 md:hidden">
          <Link
            href="/app/preply/billing"
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/12 px-2.5 py-1 text-[11px] font-extrabold text-amber-200"
          >
            <Sparkles className="h-3 w-3 text-amber-300" />
            <span className="tabular-nums">
              {tokenBalance.toLocaleString("fa-IR")} توکن
            </span>
          </Link>
          <div className="inline-flex items-center rounded-full border border-white/[0.1] bg-[#07050c] p-0.5 text-[10px] font-extrabold">
            <button
              type="button"
              disabled={switching}
              onClick={() => handleToggleTier("economic")}
              className={`rounded-full px-2.5 py-1 transition ${
                modelTier === "economic"
                  ? "bg-emerald-500/25 text-emerald-200"
                  : "text-[#8a8298]"
              }`}
            >
              اقتصادی
            </button>
            <button
              type="button"
              disabled={switching}
              onClick={() => handleToggleTier("strong")}
              className={`rounded-full px-2.5 py-1 transition ${
                modelTier === "strong"
                  ? "bg-purple-500/30 text-[#e2b6ff]"
                  : "text-[#8a8298]"
              }`}
            >
              قوی (AI+)
            </button>
          </div>
        </div>
      )}

      {/* Mobile Rock-Solid Bottom Dock (Safe-Area Aware, Zero Horizontal Shift) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-purple-300/15 bg-[#0b0714]/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-10px_32px_rgba(0,0,0,0.7)] backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 text-[10px] font-bold text-[#a396ab]">
          <Link
            href="/app/dashboard"
            className={`flex flex-col items-center gap-1 rounded-2xl py-1.5 transition active:scale-95 ${
              active === "dashboard"
                ? "bg-purple-500/25 text-white"
                : "hover:text-white"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>داشبورد</span>
          </Link>
          <Link
            href="/app/preply/onboarding"
            className={`flex flex-col items-center gap-1 rounded-2xl py-1.5 transition active:scale-95 ${
              active === "profile" ? "bg-purple-500/25 text-white" : ""
            }`}
          >
            <UserCheck className="h-4 w-4" />
            <span>پروفایل</span>
          </Link>
          <Link
            href="/app/preply/students"
            className={`flex flex-col items-center gap-1 rounded-2xl py-1.5 transition active:scale-95 ${
              active === "students" ? "bg-emerald-500/20 text-emerald-300" : ""
            }`}
          >
            <Users className="h-4 w-4" />
            <span>شاگردها</span>
          </Link>
          <Link
            href="/app/preply/growth"
            className={`flex flex-col items-center gap-1 rounded-2xl py-1.5 transition active:scale-95 ${
              active === "growth" ? "bg-amber-500/20 text-amber-300" : ""
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            <span>رشد</span>
          </Link>
          <Link
            href="/app/preply/billing"
            className={`flex flex-col items-center gap-1 rounded-2xl py-1.5 transition active:scale-95 ${
              active === "billing" ? "bg-purple-500/25 text-[#e2b6ff]" : ""
            }`}
          >
            <CreditCard className="h-4 w-4" />
            <span>کیف‌پول</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
