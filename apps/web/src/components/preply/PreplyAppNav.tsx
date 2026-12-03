"use client";

import Link from "next/link";
import { CreditCard, Home, TrendingUp, UserCheck, Users } from "lucide-react";

interface PreplyAppNavProps {
  active: "profile" | "students" | "growth" | "billing";
}

export function PreplyAppNav({ active }: PreplyAppNavProps) {
  const desktopCls = (key: string) =>
    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition ${
      active === key
        ? "veloa-btn-glow text-white"
        : "border border-purple-300/15 bg-white/5 text-[#d2cbd8] hover:border-purple-400/35 hover:bg-purple-500/15 hover:text-white"
    }`;

  return (
    <>
      {/* Desktop Glass Pill Sub-Nav */}
      <div className="mb-7 hidden flex-wrap items-center gap-2.5 md:flex">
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

      {/* Mobile Floating Frosted Glass Dock (BesazAI style) */}
      <nav className="veloa-glass fixed inset-x-3 bottom-3 z-40 rounded-[32px] px-2 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.6)] md:hidden">
        <div className="grid grid-cols-5 text-[10px] font-bold text-[#a396ab]">
          <Link href="/" className="flex flex-col items-center gap-1 rounded-2xl py-1.5 transition hover:text-white">
            <Home className="h-4.5 w-4.5" />
            <span>خانه</span>
          </Link>
          <Link
            href="/app/preply/onboarding"
            className={`flex flex-col items-center gap-1 rounded-2xl py-1.5 transition ${
              active === "profile" ? "bg-purple-500/25 text-white" : ""
            }`}
          >
            <UserCheck className="h-4.5 w-4.5" />
            <span>پروفایل</span>
          </Link>
          <Link
            href="/app/preply/students"
            className={`flex flex-col items-center gap-1 rounded-2xl py-1.5 transition ${
              active === "students" ? "bg-emerald-500/20 text-emerald-300" : ""
            }`}
          >
            <Users className="h-4.5 w-4.5" />
            <span>شاگردها</span>
          </Link>
          <Link
            href="/app/preply/growth"
            className={`flex flex-col items-center gap-1 rounded-2xl py-1.5 transition ${
              active === "growth" ? "bg-amber-500/20 text-amber-300" : ""
            }`}
          >
            <TrendingUp className="h-4.5 w-4.5" />
            <span>رشد</span>
          </Link>
          <Link
            href="/app/preply/billing"
            className={`flex flex-col items-center gap-1 rounded-2xl py-1.5 transition ${
              active === "billing" ? "bg-purple-500/25 text-[#e2b6ff]" : ""
            }`}
          >
            <CreditCard className="h-4.5 w-4.5" />
            <span>اشتراک</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
