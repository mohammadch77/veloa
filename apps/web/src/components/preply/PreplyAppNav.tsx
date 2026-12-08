"use client";

import Link from "next/link";
import { CreditCard, LayoutDashboard, TrendingUp, UserCheck, Users } from "lucide-react";

interface PreplyAppNavProps {
  active: "dashboard" | "profile" | "students" | "growth" | "billing";
}

export function PreplyAppNav({ active }: PreplyAppNavProps) {
  const desktopCls = (key: string) =>
    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition whitespace-nowrap ${
      active === key
        ? "veloa-btn-glow text-white"
        : "border border-purple-300/15 bg-white/5 text-[#d2cbd8] hover:border-purple-400/35 hover:bg-purple-500/15 hover:text-white"
    }`;

  return (
    <>
      {/* Desktop Centered Glass Sub-Nav */}
      <div className="hidden border-b border-purple-300/10 bg-[#0b0714]/75 backdrop-blur-md md:block">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2.5 px-6 py-3">
          <Link href="/app/dashboard" className={desktopCls("dashboard")}>
            <LayoutDashboard className="h-4 w-4" />
            داشبورد من
          </Link>
          <Link href="/app/preply/onboarding" className={desktopCls("profile")}>
            <UserCheck className="h-4 w-4" />
            ماژول ۱: پروفایل و قیمت
          </Link>
          <Link href="/app/preply/students" className={desktopCls("students")}>
            <Users className="h-4 w-4" />
            ماژول ۲ و ۳: چت امن، شاگردها و Trial
          </Link>
          <Link href="/app/preply/growth" className={desktopCls("growth")}>
            <TrendingUp className="h-4 w-4" />
            رشد، Super Tutor و افزونه کروم
          </Link>
          <Link href="/app/preply/billing" className={desktopCls("billing")}>
            <CreditCard className="h-4 w-4" />
            اشتراک ماژولار و سهمیه
          </Link>
        </div>
      </div>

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
            <span>اشتراک</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
