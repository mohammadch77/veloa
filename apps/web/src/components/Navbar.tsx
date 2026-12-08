"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  LayoutDashboard,
  LogIn,
  Menu,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { VeloaLogo } from "@/components/VeloaLogo";
import { PlatformLogoMark } from "@/components/PlatformLogos";
import { VELOA_AGENTS } from "@/lib/agents-catalog";
import { getCustomerDashboard, getStoredToken } from "@/lib/api";

interface NavUserState {
  loggedIn: boolean;
  hasPaidPlan: boolean;
  fullName: string;
  modelTier: string;
  activeModulesCount: number;
  tokenBalance: number;
}

const NAV_CACHE_KEY = "veloa_nav_user_state_v1";

const DEFAULT_NAV_USER: NavUserState = {
  loggedIn: false,
  hasPaidPlan: false,
  fullName: "",
  modelTier: "economic",
  activeModulesCount: 0,
  tokenBalance: 0,
};

const NAV_LINKS = [
  { href: "/", label: "خانه" },
  { href: "/blog", label: "وبلاگ" },
  { href: "/about", label: "درباره ما" },
  { href: "/contact", label: "تماس با ما" },
];

export function Navbar() {
  const pathname = usePathname();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [navUser, setNavUser] = useState<NavUserState>(DEFAULT_NAV_USER);
  const megaRef = useRef<HTMLDivElement>(null);
  const closeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isAgentsRoute =
    pathname.startsWith("/agents") ||
    pathname.startsWith("/preply") ||
    pathname.startsWith("/app/preply");

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    let cancelled = false;

    async function syncUserState() {
      const token = getStoredToken();
      if (!token) {
        if (!cancelled) setNavUser(DEFAULT_NAV_USER);
        try {
          window.sessionStorage.removeItem(NAV_CACHE_KEY);
        } catch {
          // ignore storage errors
        }
        return;
      }

      const tokenTag = token.slice(-16);
      try {
        const raw = window.sessionStorage.getItem(NAV_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { tag: string; state: NavUserState };
          if (parsed.tag === tokenTag && !cancelled) {
            setNavUser(parsed.state);
          }
        }
      } catch {
        // ignore cache parse issues
      }

      try {
        const res = await getCustomerDashboard();
        const hasPaidEntitlement = res.entitlements.some(
          (e) => e.billing_cycle !== "free_hook"
        );
        const hasPaidSub =
          res.active_plan.status === "active" &&
          res.active_plan.plan_mode !== "free_forever" &&
          res.active_plan.plan_mode !== "none";
        const nextState: NavUserState = {
          loggedIn: true,
          hasPaidPlan:
            hasPaidEntitlement || hasPaidSub || res.kpis.paid_orders > 0,
          fullName: res.user.full_name || "",
          modelTier: res.active_plan.model_tier || "economic",
          activeModulesCount: res.active_plan.active_modules_count || 0,
          tokenBalance: res.wallet?.token_balance ?? 0,
        };
        if (!cancelled) {
          setNavUser(nextState);
          try {
            window.sessionStorage.setItem(
              NAV_CACHE_KEY,
              JSON.stringify({ tag: tokenTag, state: nextState })
            );
          } catch {
            // ignore storage errors
          }
        }
      } catch {
        // Token may have expired or network blip — keep safe fallback
        if (!cancelled) {
          setNavUser((prev) => (prev.loggedIn ? prev : DEFAULT_NAV_USER));
        }
      }
    }

    syncUserState();

    const onStorage = () => {
      syncUserState();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", onStorage);
    };
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const openMega = () => {
    if (closeTimeout.current) clearTimeout(closeTimeout.current);
    setMegaOpen(true);
  };

  const scheduleCloseMega = () => {
    closeTimeout.current = setTimeout(() => setMegaOpen(false), 180);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-purple-300/10 bg-[#08060c]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo (ولوآ) */}
        <Link href="/" className="group shrink-0">
          <VeloaLogo />
        </Link>

        {/* Center Frosted Glass Navigation + Agents Mega-Menu */}
        <nav className="hidden items-center gap-1 rounded-full border border-purple-300/15 bg-[#120d1d]/85 p-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl lg:flex">
          <Link
            href="/"
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
              pathname === "/"
                ? "bg-purple-500/25 text-white shadow-[inset_0_0_0_1px_rgba(202,147,255,0.35)]"
                : "text-[#cfc6d8] hover:bg-white/5 hover:text-white"
            }`}
          >
            خانه
          </Link>

          {/* Mega-Menu Trigger */}
          <div
            ref={megaRef}
            className="relative"
            onMouseEnter={openMega}
            onMouseLeave={scheduleCloseMega}
          >
            <button
              type="button"
              onClick={() => setMegaOpen((v) => !v)}
              aria-expanded={megaOpen}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                megaOpen || isAgentsRoute
                  ? "bg-purple-500/25 text-white shadow-[inset_0_0_0_1px_rgba(202,147,255,0.4)]"
                  : "text-[#cfc6d8] hover:bg-white/5 hover:text-white"
              }`}
            >
              <span>ایجنت‌ها</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  megaOpen ? "rotate-180 text-[#e2b6ff]" : ""
                }`}
              />
            </button>

            {/* Mega-Menu Dropdown Panel */}
            {megaOpen && (
              <div
                onMouseEnter={openMega}
                onMouseLeave={scheduleCloseMega}
                className="absolute right-1/2 top-full z-50 mt-3 w-[760px] translate-x-1/2 overflow-hidden rounded-[28px] border border-purple-300/20 bg-[#0d0917]/95 p-5 shadow-[0_28px_80px_rgba(0,0,0,0.8),0_0_48px_rgba(178,103,240,0.2)] backdrop-blur-2xl"
              >
                <div className="grid grid-cols-12 gap-4">
                  {/* 4 Agent Products Grid */}
                  <div className="col-span-8">
                    <div className="mb-3 flex items-center justify-between px-1">
                      <span className="text-[11px] font-extrabold text-[#d7b8ff]">
                        کاتالوگ ایجنت‌های تخصصی ولوآ
                      </span>
                      <span className="text-[10px] text-[#9b8faa]">
                        همه منطبق با قوانین • Human-in-the-Loop
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {VELOA_AGENTS.map((agent) => (
                        <Link
                          key={agent.slug}
                          href={agent.productHref}
                          onClick={() => setMegaOpen(false)}
                          className="group flex items-start gap-3 rounded-2xl border border-purple-300/10 bg-[#150e23]/80 p-3 transition-all hover:border-purple-400/40 hover:bg-[#1c1330]"
                        >
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-purple-300/20 bg-[#08060c]">
                            <img
                              src={agent.image}
                              alt={agent.nameFa}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white">
                                <PlatformLogoMark
                                  platform={agent.platform}
                                  className="h-4 w-4 shrink-0"
                                />
                                <span className="truncate">{agent.platform}</span>
                              </span>
                              <span
                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-bold ${agent.badgeClass}`}
                              >
                                {agent.status === "live"
                                  ? "فعال"
                                  : agent.status === "beta"
                                  ? "بتا"
                                  : "به‌زودی"}
                              </span>
                            </div>
                            <div className="mt-1 text-[11px] font-bold text-[#e2d9ec]">
                              {agent.nameFa}
                            </div>
                            <p className="mt-0.5 line-clamp-2 text-[10px] leading-4 text-[#9b8faa]">
                              {agent.tagline}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Featured Live Agent Spotlight */}
                  <div className="col-span-4 flex flex-col justify-between rounded-2xl border border-purple-400/25 bg-gradient-to-b from-purple-900/35 via-[#130b21] to-[#0b0714] p-4">
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                        <Sparkles className="h-3 w-3" />
                        ایجنت پرچم‌دار فعال
                      </span>
                      <h4 className="mt-3 text-sm font-extrabold text-white">
                        Veloa for Preply
                      </h4>
                      <p className="mt-1.5 text-[11px] leading-5 text-[#c7bdd2]">
                        ۴ ماژول کامل از نمره‌دهی پروفایل و قیمت‌گذاری ریجن تا چت
                        ایمن و همیار صوتی زنده سر کلاس.
                      </p>
                    </div>
                    <div className="mt-4 space-y-2">
                      <Link
                        href="/agents/preply"
                        onClick={() => setMegaOpen(false)}
                        className="veloa-btn-glow flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold"
                      >
                        صفحه معرفی و تعرفه‌ها
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href="/app/preply/onboarding"
                        onClick={() => setMegaOpen(false)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-purple-300/20 bg-white/5 px-3 py-2 text-[11px] font-bold text-[#e2d9ec] transition hover:bg-white/10"
                      >
                        ورود مستقیم به استودیو
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {NAV_LINKS.slice(1).map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? "bg-purple-500/25 text-white shadow-[inset_0_0_0_1px_rgba(202,147,255,0.35)]"
                    : "text-[#cfc6d8] hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Left Action Buttons — Dynamic based on Purchased Plan Status */}
        <div className="flex items-center gap-2">
          {navUser.loggedIn && (
            <Link
              href="/app/preply/billing"
              title="موجودی کیف‌پول توکن ولوآ"
              className="hidden items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-[11px] font-extrabold text-amber-200 transition hover:bg-amber-500/20 md:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span className="tabular-nums">
                {navUser.tokenBalance.toLocaleString("fa-IR")} توکن
              </span>
            </Link>
          )}
          {navUser.hasPaidPlan ? (
            <>
              <Link
                href="/app/preply/onboarding"
                className="hidden items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/12 px-3.5 py-2 text-xs font-extrabold text-emerald-300 transition hover:bg-emerald-500/20 sm:inline-flex"
              >
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                <Zap className="h-3.5 w-3.5" />
                استودیو ایجنت
              </Link>
              <Link
                href="/app/dashboard"
                className="veloa-btn-glow inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold sm:px-5 sm:py-2.5 sm:text-sm"
              >
                <LayoutDashboard className="h-4 w-4" />
                داشبورد من
              </Link>
            </>
          ) : (
            <>
              <Link
                href={navUser.loggedIn ? "/app/dashboard" : "/login"}
                className="hidden items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/12 px-3.5 py-2 text-xs font-extrabold text-[#e2b6ff] transition hover:bg-purple-500/20 sm:inline-flex"
              >
                {navUser.loggedIn ? (
                  <>
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    پنل کاربری
                  </>
                ) : (
                  <>
                    <LogIn className="h-3.5 w-3.5" />
                    ورود / ثبت‌نام
                  </>
                )}
              </Link>
              <Link
                href={
                  navUser.loggedIn
                    ? "/app/preply/onboarding"
                    : "/login?mode=register"
                }
                className="veloa-btn-glow inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold sm:px-5 sm:py-2.5 sm:text-sm"
              >
                شروع رایگان
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </>
          )}

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="منو"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-purple-300/20 bg-[#140e22] text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer with Agents Mega-Menu */}
      {mobileOpen && (
        <div className="border-t border-purple-300/15 bg-[#0b0714]/98 px-4 py-5 backdrop-blur-2xl lg:hidden">
          <div className="space-y-4">
            <div>
              <div className="mb-2 text-xs font-extrabold text-[#d7b8ff]">
                ایجنت‌های ولوآ
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {VELOA_AGENTS.map((agent) => (
                  <Link
                    key={agent.slug}
                    href={agent.productHref}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-2xl border border-purple-300/15 bg-[#150e23] p-3"
                  >
                    <img
                      src={agent.image}
                      alt={agent.nameFa}
                      className="h-11 w-11 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-white">
                          {agent.nameFa}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[9px] font-bold ${agent.badgeClass}`}
                        >
                          {agent.status === "live" ? "فعال" : "به‌زودی"}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-[#9b8faa]">
                        {agent.platform}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-purple-300/10 pt-3">
              {navUser.hasPaidPlan ? (
                <>
                  <Link
                    href="/app/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-500/15 px-3 py-2.5 text-center text-xs font-extrabold text-[#e2b6ff]"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    داشبورد من
                  </Link>
                  <Link
                    href="/app/preply/onboarding"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2.5 text-center text-xs font-extrabold text-emerald-300"
                  >
                    <Zap className="h-4 w-4" />
                    استودیو ایجنت
                  </Link>
                </>
              ) : (
                <Link
                  href={navUser.loggedIn ? "/app/dashboard" : "/login"}
                  onClick={() => setMobileOpen(false)}
                  className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-500/15 px-3.5 py-2.5 text-center text-xs font-extrabold text-[#e2b6ff]"
                >
                  {navUser.loggedIn ? (
                    <>
                      <LayoutDashboard className="h-4 w-4" />
                      ورود به پنل کاربری و سفارش‌ها
                    </>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4" />
                      ورود یا ثبت‌نام در ولوآ
                    </>
                  )}
                </Link>
              )}
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-purple-300/10 bg-white/5 px-3.5 py-2.5 text-center text-xs font-bold text-[#e8def2]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
