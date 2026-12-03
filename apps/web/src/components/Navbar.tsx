"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "همه ایجنت‌ها" },
  { href: "/preply", label: "ایجنت Preply" },
  { href: "/app/preply/onboarding", label: "استودیو پروفایل" },
  { href: "/app/preply/students", label: "چت امن و Trial" },
  { href: "/app/preply/billing", label: "تعرفه ماژولار" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-purple-300/10 bg-[#08060c]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Glossy 3D Veloa Brand Emblem */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#c084fc] via-[#9333ea] to-[#4c1d95] shadow-[0_6px_24px_rgba(156,92,233,0.45)] ring-1 ring-white/25 transition duration-200 group-hover:scale-105">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M4.5 5.5L10.6 19.2C11.1 20.3 12.9 20.3 13.4 19.2L19.5 5.5"
                stroke="white"
                strokeWidth="3.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="19" cy="5.5" r="2.1" fill="#FDE68A" />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-sans text-xl font-black tracking-tight text-white">
                Veloa
              </span>
              <span className="rounded-md border border-purple-400/30 bg-purple-500/15 px-1.5 py-0.5 text-[10px] font-extrabold text-[#d7b8ff]">
                AI
              </span>
            </div>
            <div className="text-[10.5px] font-medium text-[#9e93a8]">
              اکوسیستم ایجنت‌های کار آنلاین
            </div>
          </div>
        </Link>

        {/* Center Floating Frosted Glass Pill Nav (Desktop) */}
        <nav className="veloa-glass hidden items-center rounded-full px-2 py-1.5 lg:flex">
          {NAV_LINKS.map((item, idx) => {
            const active = pathname === item.href;
            return (
              <div key={item.href} className="flex items-center">
                <Link
                  href={item.href}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    active
                      ? "bg-purple-500/25 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                      : "text-[#d2cbd8] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
                {idx < NAV_LINKS.length - 1 && (
                  <span className="h-3.5 w-px bg-purple-300/15" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </nav>

        {/* Left CTA */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/app/preply/growth"
            className="hidden h-10 items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20 sm:inline-flex"
          >
            <ShieldCheck className="h-4 w-4" />
            افزونه ایمن
          </Link>
          <Link
            href="/app/preply/onboarding"
            className="veloa-btn-glow inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-extrabold text-white sm:text-sm"
          >
            شروع کنید
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
