"use client";

import Link from "next/link";
import { CreditCard, Home, TrendingUp, UserCheck, Users } from "lucide-react";

interface PreplyAppNavProps {
  active: "profile" | "students" | "growth" | "billing";
}

export function PreplyAppNav({ active }: PreplyAppNavProps) {
  const desktopCls = (key: string) =>
    `inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
      active === key
        ? "bg-indigo-600 text-white shadow-xs"
        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
    }`;

  return (
    <>
      {/* Desktop Horizontal Sub-Nav */}
      <div className="mb-6 hidden flex-wrap items-center gap-2.5 md:flex">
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

      {/* Mobile PWA Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-5 py-2 text-[10.5px] font-bold text-slate-500">
          <Link href="/" className="flex flex-col items-center gap-1 py-1">
            <Home className="h-5 w-5" />
            <span>خانه</span>
          </Link>
          <Link
            href="/app/preply/onboarding"
            className={`flex flex-col items-center gap-1 py-1 ${active === "profile" ? "text-indigo-600" : ""}`}
          >
            <UserCheck className="h-5 w-5" />
            <span>پروفایل</span>
          </Link>
          <Link
            href="/app/preply/students"
            className={`flex flex-col items-center gap-1 py-1 ${active === "students" ? "text-emerald-600" : ""}`}
          >
            <Users className="h-5 w-5" />
            <span>شاگردها</span>
          </Link>
          <Link
            href="/app/preply/growth"
            className={`flex flex-col items-center gap-1 py-1 ${active === "growth" ? "text-amber-600" : ""}`}
          >
            <TrendingUp className="h-5 w-5" />
            <span>رشد</span>
          </Link>
          <Link
            href="/app/preply/billing"
            className={`flex flex-col items-center gap-1 py-1 ${active === "billing" ? "text-indigo-600" : ""}`}
          >
            <CreditCard className="h-5 w-5" />
            <span>اشتراک</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
