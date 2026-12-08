"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  Bot,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  FileText,
  Home,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  Package,
  Phone,
  Receipt,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  User,
  UserCheck,
  Users,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { VeloaLogo } from "@/components/VeloaLogo";
import {
  SmoothAreaLineChart,
  ThickRingDonutChart,
} from "@/components/dashboard/DashboardCharts";
import {
  clearStoredToken,
  getCustomerDashboard,
  getStoredToken,
  requestOtp,
  updateCustomerProfile,
  verifyBillingPayment,
  verifyOtp,
  type CustomerDashboardOut,
  type DashboardOrderItem,
} from "@/lib/api";

type CustomerTab = "overview" | "orders" | "agents" | "account";

const STATUS_META: Record<
  string,
  { label: string; badgeCls: string; dotCls: string }
> = {
  paid: {
    label: "پرداخت‌شده",
    badgeCls: "border-emerald-500/30 bg-emerald-500/12 text-emerald-300",
    dotCls: "bg-emerald-400",
  },
  pending: {
    label: "در انتظار پرداخت",
    badgeCls: "border-amber-500/30 bg-amber-500/12 text-amber-200",
    dotCls: "bg-amber-400",
  },
  failed: {
    label: "ناموفق",
    badgeCls: "border-rose-500/30 bg-rose-500/12 text-rose-300",
    dotCls: "bg-rose-400",
  },
  refunded: {
    label: "مستردشده",
    badgeCls: "border-sky-500/30 bg-sky-500/12 text-sky-300",
    dotCls: "bg-sky-400",
  },
};

const MODULE_LINKS: Record<string, string> = {
  preply_mod1_profile: "/app/preply/onboarding",
  preply_mod2_chat_crm: "/app/preply/students",
  preply_mod3_trial_plans: "/app/preply/students",
  preply_mod4_live_copilot: "/app/preply/growth",
};

const DONUT_COLORS = ["#a855f7", "#10b981", "#f59e0b", "#38bdf8", "#f43f5e"];

function formatDateFa(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16);
  }
}

function formatDayShort(dateStr: string): string {
  if (!dateStr) return "-";
  const parts = dateStr.split("-");
  if (parts.length === 3) return `${parts[1]}/${parts[2]}`;
  return dateStr;
}

export default function CustomerDashboardPage() {
  const [hasToken, setHasToken] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<CustomerTab>("overview");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [data, setData] = useState<CustomerDashboardOut | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // OTP Login state
  const [phoneInput, setPhoneInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Filters & Invoice Modal
  const [searchQuery, setSearchQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<DashboardOrderItem | null>(
    null
  );
  const [verifyingAuthority, setVerifyingAuthority] = useState<string | null>(
    null
  );

  // Profile Edit state
  const [profileName, setProfileName] = useState("");
  const [profileLocale, setProfileLocale] = useState<"fa" | "en">("fa");
  const [savingProfile, setSavingProfile] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getCustomerDashboard();
      setData(res);
      setProfileName(res.user.full_name || "");
      setProfileLocale(res.user.ui_locale === "en" ? "en" : "fa");
      setHasToken(true);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "خطا در بارگذاری داشبورد";
      if (
        msg.toLowerCase().includes("401") ||
        msg.toLowerCase().includes("unauthorized") ||
        msg.toLowerCase().includes("token") ||
        msg.toLowerCase().includes("credentials")
      ) {
        clearStoredToken();
        setHasToken(false);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setHasToken(false);
      return;
    }
    setHasToken(true);
    loadDashboard();
  }, [loadDashboard]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAuthLoading(true);
    try {
      const res = await requestOtp(phoneInput.trim());
      setOtpSent(true);
      if (res.dev_otp_code) {
        setDevOtpHint(res.dev_otp_code);
        setOtpCode(res.dev_otp_code);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "ارسال کد تایید ناموفق بود");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAuthLoading(true);
    try {
      await verifyOtp(
        phoneInput.trim(),
        otpCode.trim(),
        nameInput.trim() || "کاربر ولوآ"
      );
      setOtpSent(false);
      setDevOtpHint(null);
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "کد تایید اشتباه است");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    clearStoredToken();
    setData(null);
    setHasToken(false);
    setDrawerOpen(false);
  };

  const handleVerifyPendingOrder = async (authority: string) => {
    setVerifyingAuthority(authority);
    setError(null);
    setNotice(null);
    try {
      const res = await verifyBillingPayment(authority);
      setNotice(
        `سفارش با موفقیت تایید شد! کد پیگیری: ${res.ref_id} • ماژول‌های شما بلافاصله فعال شدند.`
      );
      await loadDashboard();
      setSelectedOrder((prev) =>
        prev && prev.authority === authority
          ? { ...prev, status: "paid", ref_id: res.ref_id }
          : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "تایید پرداخت ناموفق بود");
    } finally {
      setVerifyingAuthority(null);
    }
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setError(null);
    setNotice(null);
    try {
      const res = await updateCustomerProfile({
        full_name: profileName.trim(),
        ui_locale: profileLocale,
      });
      setNotice("اطلاعات حساب کاربری شما با موفقیت ذخیره شد.");
      setData((prev) =>
        prev
          ? {
              ...prev,
              user: {
                ...prev.user,
                full_name: res.full_name,
                ui_locale: res.ui_locale,
              },
            }
          : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ذخیره حساب");
    } finally {
      setSavingProfile(false);
    }
  };

  const filteredOrders = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.orders.filter((o) => {
      if (orderStatusFilter !== "all" && o.status !== orderStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        o.authority.toLowerCase().includes(q) ||
        (o.ref_id || "").toLowerCase().includes(q) ||
        o.items_titles_fa.join(" ").toLowerCase().includes(q) ||
        o.model_tier.toLowerCase().includes(q)
      );
    });
  }, [data, searchQuery, orderStatusFilter]);

  const filteredActivity = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return data.recent_activity;
    return data.recent_activity.filter(
      (a) =>
        a.module_title_fa.toLowerCase().includes(q) ||
        a.model_id.toLowerCase().includes(q)
    );
  }, [data, searchQuery]);

  const donutSegments = useMemo(() => {
    if (!data) return [];
    if (data.entitlements.length > 0) {
      return data.entitlements.map((ent, idx) => ({
        label: ent.title_fa,
        value: Math.max(1, ent.quota_remaining),
        color: DONUT_COLORS[idx % DONUT_COLORS.length],
      }));
    }
    return [
      { label: "بدون سهمیه فعال", value: 1, color: "#3f3f46" },
    ];
  }, [data]);

  const areaPoints = useMemo(() => {
    if (!data) return [];
    return data.daily_usage_7d.map((d) => ({
      label: formatDayShort(d.date),
      value: d.calls,
    }));
  }, [data]);

  const navItems: {
    id: CustomerTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: string | number;
  }[] = [
    { id: "overview", label: "داشبورد اصلی", icon: LayoutDashboard },
    {
      id: "orders",
      label: "سفارش‌ها و فاکتورها",
      icon: Receipt,
      badge: data?.kpis.total_orders ?? 0,
    },
    {
      id: "agents",
      label: "ایجنت‌ها و سهمیه‌ها",
      icon: Bot,
      badge: data?.active_plan.active_modules_count ?? 0,
    },
    { id: "account", label: "تنظیمات حساب", icon: Settings },
  ];

  // =========================================================================
  // AUTH GATE (Obsidian-Violet Centered OTP Login)
  // =========================================================================
  if (hasToken === false) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090b] px-4 py-10 text-[#f9f7fa]">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 right-1/3 h-96 w-96 rounded-full bg-purple-600/15 blur-[140px]" />
          <div className="absolute -bottom-40 left-1/4 h-96 w-96 rounded-full bg-emerald-600/10 blur-[140px]" />
        </div>

        <div className="relative z-10 w-full max-w-md rounded-[28px] border border-white/[0.08] bg-[#0f0f12] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.75)] sm:p-8">
          <div className="flex items-center justify-between">
            <Link href="/">
              <VeloaLogo />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11px] font-bold text-[#b7aac6] transition hover:text-white"
            >
              <Home className="h-3.5 w-3.5" />
              صفحه اصلی
            </Link>
          </div>

          <div className="mt-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/10 px-3 py-1 text-[11px] font-extrabold text-[#e2b6ff]">
              <Sparkles className="h-3.5 w-3.5" />
              داشبورد یکپارچه مشتریان ولوآ
            </span>
            <h1 className="mt-3 text-xl font-black text-white sm:text-2xl">
              ورود به پنل کاربری و سفارش‌ها
            </h1>
            <p className="mt-1.5 text-xs leading-6 text-[#9e93a8]">
              برای مدیریت سفارش‌ها، مشاهده سهمیه‌های هوش مصنوعی، فاکتورها و
              دسترسی به ایجنت‌های فعال وارد شوید.
            </p>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-bold text-rose-200">
              <XCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleRequestOtp} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  شماره موبایل
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute top-3 right-3.5 h-4 w-4 text-[#8a8298]" />
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="09123456789"
                    className="veloa-input w-full rounded-xl py-2.5 pr-10 pl-3.5 text-left text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  نام و نام خانوادگی (برای کاربران جدید)
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-3 right-3.5 h-4 w-4 text-[#8a8298]" />
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="مثلاً سارا محمدی"
                    className="veloa-input w-full rounded-xl py-2.5 pr-10 pl-3.5 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="veloa-btn-glow flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-extrabold text-white"
              >
                <KeyRound className="h-4 w-4" />
                {authLoading ? "در حال ارسال کد..." : "دریافت کد تایید پیامکی"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
              {devOtpHint && (
                <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                  کد ورود تستی (محیط توسعه):{" "}
                  <strong dir="ltr" className="font-mono text-sm text-white">
                    {devOtpHint}
                  </strong>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  کد ۶ رقمی ارسال‌شده به{" "}
                  <span dir="ltr" className="text-[#e2b6ff]">
                    {phoneInput}
                  </span>
                </label>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
                  className="veloa-input w-full rounded-xl px-4 py-3 text-center font-mono text-lg tracking-[0.35em]"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setDevOtpHint(null);
                  }}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-xs font-bold text-[#b7aac6] hover:text-white"
                >
                  تغییر شماره
                </button>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="veloa-btn-glow flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-extrabold text-white"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {authLoading ? "در حال ورود..." : "تایید و ورود به داشبورد"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // SIDEBAR CONTENT (Shared between Desktop Fixed Rail & Mobile RTL Drawer)
  // =========================================================================
  const renderSidebarInner = () => (
    <div className="flex h-full flex-col bg-[#050507] text-[#f9f7fa]">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
        <Link href="/" className="flex items-center gap-2">
          <VeloaLogo />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="بستن منو"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#b7aac6] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Nav Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="mb-2 px-3 text-[10px] font-extrabold tracking-wider text-[#7c758a]">
          داشبورد مشتری
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setDrawerOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                  active
                    ? "border border-purple-400/25 bg-[#161224] text-white shadow-[0_0_20px_rgba(168,85,247,0.12)]"
                    : "border border-transparent text-[#a39aa8] hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${
                      active ? "text-[#d7b8ff]" : "text-[#7c758a]"
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge !== "undefined" && (
                  <span
                    className={`tabular-nums rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      active
                        ? "bg-purple-500/25 text-[#e2b6ff]"
                        : "bg-white/[0.05] text-[#8a8298]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Workspace Shortcuts */}
        <div className="mt-6 mb-2 px-3 text-[10px] font-extrabold tracking-wider text-[#7c758a]">
          ورود سریع به استودیو Preply
        </div>
        <div className="space-y-1">
          {[
            {
              href: "/app/preply/onboarding",
              label: "ماژول ۱: استودیو پروفایل",
              icon: UserCheck,
            },
            {
              href: "/app/preply/students",
              label: "ماژول ۲ و ۳: چت و شاگردها",
              icon: Users,
            },
            {
              href: "/app/preply/growth",
              label: "ماژول ۴: رشد و همیار زنده",
              icon: TrendingUp,
            },
            {
              href: "/app/preply/billing",
              label: "فروشگاه ماژول و ارتقا",
              icon: CreditCard,
            },
          ].map((shortcut) => {
            const SIcon = shortcut.icon;
            return (
              <Link
                key={shortcut.href}
                href={shortcut.href}
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-medium text-[#9e93a8] transition hover:bg-white/[0.04] hover:text-white"
              >
                <span className="flex items-center gap-2.5 truncate">
                  <SIcon className="h-3.5 w-3.5 shrink-0 text-[#7c758a]" />
                  <span className="truncate">{shortcut.label}</span>
                </span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-45" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Pinned Bottom User Profile Card */}
      <div className="border-t border-white/[0.07] p-3">
        <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/15 text-xs font-black text-[#e2b6ff]">
              {(data?.user.full_name || "و").slice(0, 1)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-extrabold text-white">
                {data?.user.full_name || "در حال بارگذاری..."}
              </div>
              <div
                dir="ltr"
                className="truncate text-right font-mono text-[10px] text-[#8a8298]"
              >
                {data?.user.phone_e164 || "—"}
              </div>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${
                data?.active_plan.model_tier === "strong"
                  ? "border-purple-400/35 bg-purple-500/15 text-[#e2b6ff]"
                  : "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
              }`}
            >
              {data?.active_plan.model_tier === "strong"
                ? "پلن قوی (Strong)"
                : "پلن اقتصادی"}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold text-rose-300 transition hover:bg-rose-500/15"
            >
              <LogOut className="h-3 w-3" />
              خروج
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // MAIN CRM-STUDIO SAAS SHELL
  // =========================================================================
  const tabTitle: Record<CustomerTab, { title: string; sub: string }> = {
    overview: {
      title: `سلام، ${data?.user.full_name || "همراه گرامی"}`,
      sub: "نمای یکپارچه اشتراک، سفارش‌ها، سهمیه هوش مصنوعی و فعالیت‌های اخیر شما",
    },
    orders: {
      title: "سفارش‌ها و فاکتورها",
      sub: "دسترسی کامل به تمام سفارش‌ها، وضعیت پرداخت، کد پیگیری و تایید آنی سفارش‌های در انتظار",
    },
    agents: {
      title: "ایجنت‌ها و سهمیه‌های فعال",
      sub: "مدیریت سهمیه چت، همیار صوتی و ورود مستقیم به هر ماژول هوش مصنوعی",
    },
    account: {
      title: "تنظیمات حساب کاربری",
      sub: "ویرایش مشخصات نمایشی، زبان رابط کاربری و امنیت نشست",
    },
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#09090b] text-[#f9f7fa]">
      {/* Desktop Fixed RTL Sidebar (Right side in RTL) */}
      <aside className="fixed inset-y-0 right-0 z-30 hidden w-64 border-l border-white/[0.07] lg:block">
        {renderSidebarInner()}
      </aside>

      {/* Mobile RTL Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="fixed inset-y-0 right-0 z-50 w-72 max-w-[85vw] border-l border-white/[0.08] shadow-2xl">
            {renderSidebarInner()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pr-64">
        {/* Sticky Obsidian Top Header */}
        <header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#09090b]/90 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="باز کردن منو"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#0f0f12] text-white lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-base font-black text-white sm:text-lg">
                  {tabTitle[activeTab].title}
                </h1>
                <p className="hidden truncate text-[11px] text-[#8a8298] sm:block">
                  {tabTitle[activeTab].sub}
                </p>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-end gap-2 sm:flex-initial">
              {/* Search Box */}
              <div className="relative hidden w-56 md:block">
                <Search className="pointer-events-none absolute top-2.5 right-3 h-3.5 w-3.5 text-[#7c758a]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجو در سفارش‌ها و لاگ..."
                  className="h-9 w-full rounded-xl border border-white/[0.08] bg-[#0f0f12] pr-9 pl-3 text-xs text-white placeholder-[#7c758a] outline-none transition focus:border-purple-400/50"
                />
              </div>

              <button
                type="button"
                onClick={() => loadDashboard()}
                disabled={loading}
                title="بروزرسانی اطلاعات"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#0f0f12] text-[#b7aac6] transition hover:border-purple-400/40 hover:text-white"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
              </button>

              <Link
                href="/app/preply/billing"
                className="veloa-btn-glow inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold whitespace-nowrap text-white"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>سفارش / ارتقا</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6">
          {error && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/12 px-4 py-3 text-xs font-bold text-rose-200">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => setError(null)}
                className="opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {notice && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/12 px-4 py-3 text-xs font-bold text-emerald-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{notice}</span>
              </div>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Skeleton / Initial Loader */}
          {!data && loading && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-2xl border border-white/[0.06] bg-[#0f0f12]"
                />
              ))}
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 1: OVERVIEW                                               */}
          {/* ============================================================== */}
          {data && activeTab === "overview" && (
            <>
              {/* Active Subscription Banner */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-purple-400/20 bg-gradient-to-l from-[#18102b] via-[#0f0f12] to-[#0f0f12] p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-purple-400/30 bg-purple-500/15 text-[#e2b6ff]">
                    <Zap className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-black text-white">
                        وضعیت اشتراک:{" "}
                        {data.active_plan.model_tier === "strong"
                          ? "حرفه‌ای قوی (Claude 5.5 + Gemini 2.5 Pro)"
                          : "اقتصادی هوشمند (DeepSeek V4 + GPT-5 Nano)"}
                      </span>
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                        {data.active_plan.active_modules_count} ماژول فعال
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#9e93a8]">
                      {data.active_plan.expires_at
                        ? `اعتبار تا ${formatDateFa(data.active_plan.expires_at)}`
                        : "برای فعال‌سازی تمام قابلیت‌ها می‌توانید پلن ماژولار تهیه کنید"}
                      {data.profile_summary.has_profile &&
                      data.profile_summary.audit_score !== null
                        ? ` • امتیاز پروفایل Preply شما: ${data.profile_summary.audit_score}/100`
                        : ""}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/app/preply/onboarding"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 text-xs font-bold text-white transition hover:border-purple-400/40 hover:bg-purple-500/15"
                  >
                    استودیو پروفایل
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/30 bg-purple-500/15 px-3.5 py-2 text-xs font-extrabold text-[#e2b6ff] transition hover:bg-purple-500/25"
                  >
                    <Receipt className="h-3.5 w-3.5" />
                    مشاهده سفارش‌ها
                  </button>
                </div>
              </div>

              {/* Row 1: 4 Executive KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 transition hover:border-white/[0.14]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#9e93a8]">
                      سفارش‌ها و پرداختی
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
                      <Receipt className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="tabular-nums mt-3 text-2xl font-black text-white">
                    {data.kpis.total_spent_toman.toLocaleString("fa-IR")}{" "}
                    <span className="text-xs font-bold text-[#8a8298]">
                      تومان
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-[11px] text-[#8a8298]">
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-bold text-emerald-300">
                      {data.kpis.paid_orders} پرداخت موفق
                    </span>
                    <span>از کل {data.kpis.total_orders} سفارش</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 transition hover:border-white/[0.14]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#9e93a8]">
                      سهمیه چت و پردازش AI
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-500/25 bg-purple-500/10 text-[#d7b8ff]">
                      <Sparkles className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="tabular-nums mt-3 text-2xl font-black text-white">
                    {data.kpis.chat_quota_remaining.toLocaleString("fa-IR")}{" "}
                    <span className="text-xs font-bold text-[#8a8298]">
                      واحد
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-[11px] text-[#8a8298]">
                    <span className="rounded-full bg-purple-500/15 px-2 py-0.5 font-bold text-[#e2b6ff]">
                      {data.kpis.total_ai_calls} درخواست ثبت‌شده
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 transition hover:border-white/[0.14]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#9e93a8]">
                      همیار صوتی زنده (STT)
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/25 bg-sky-500/10 text-sky-300">
                      <Mic className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="tabular-nums mt-3 text-2xl font-black text-white">
                    {data.kpis.audio_minutes_remaining.toLocaleString("fa-IR")}{" "}
                    <span className="text-xs font-bold text-[#8a8298]">
                      دقیقه
                    </span>
                  </div>
                  <div className="mt-2 text-[11px] text-[#8a8298]">
                    باقی‌مانده برای کارت‌های زنده سر کلاس
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 transition hover:border-white/[0.14]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#9e93a8]">
                      شاگردان و پیش‌نویس‌ها
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/25 bg-amber-500/10 text-amber-300">
                      <Users className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="tabular-nums mt-3 text-2xl font-black text-white">
                    {data.kpis.active_students.toLocaleString("fa-IR")}{" "}
                    <span className="text-xs font-bold text-[#8a8298]">
                      شاگرد
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-[11px] text-[#8a8298]">
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-bold text-amber-200">
                      {data.kpis.drafts_generated} نسخه پروفایل AI
                    </span>
                  </div>
                </div>
              </div>

              {/* Row 2: 2-Column Analytics (Smooth Area-Line + Thick Ring Donut) */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 lg:col-span-7">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-extrabold text-white">
                        روند مصرف هوش مصنوعی (۷ روز اخیر)
                      </h2>
                      <p className="text-[11px] text-[#8a8298]">
                        تعداد درخواست‌های پردازش‌شده توسط ایجنت‌های شما
                      </p>
                    </div>
                    <span className="rounded-full border border-purple-400/25 bg-purple-500/10 px-2.5 py-1 text-[10px] font-bold text-[#e2b6ff]">
                      زنده
                    </span>
                  </div>
                  <SmoothAreaLineChart
                    data={areaPoints}
                    stroke="#a855f7"
                    fillId="custCallsGrad"
                    unitSuffix="درخواست"
                  />
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 lg:col-span-5">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-extrabold text-white">
                        توزیع سهمیه‌های فعال
                      </h2>
                      <p className="text-[11px] text-[#8a8298]">
                        نسبت سهمیه باقی‌مانده در ماژول‌های اشتراک شما
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("agents")}
                      className="text-[11px] font-bold text-[#d7b8ff] hover:underline"
                    >
                      جزئیات
                    </button>
                  </div>
                  <ThickRingDonutChart
                    segments={donutSegments}
                    centerTitle="ماژول فعال"
                    centerValue={String(data.active_plan.active_modules_count)}
                  />
                </div>
              </div>

              {/* Row 3: Recent Orders + Recent AI Activity */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                {/* Recent Orders */}
                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 lg:col-span-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
                      <Package className="h-4 w-4 text-[#d7b8ff]" />
                      سفارش‌های اخیر شما
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="text-xs font-bold text-[#d7b8ff] hover:underline"
                    >
                      همه سفارش‌ها ({data.orders.length})
                    </button>
                  </div>

                  {data.orders.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#070709] p-6 text-center">
                      <p className="text-xs text-[#8a8298]">
                        هنوز سفارشی ثبت نکرده‌اید.
                      </p>
                      <Link
                        href="/app/preply/billing"
                        className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-purple-500/20 px-4 py-2 text-xs font-bold text-[#e2b6ff] hover:bg-purple-500/30"
                      >
                        مشاهده بسته‌های ماژولار
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {data.orders.slice(0, 5).map((ord) => {
                        const st =
                          STATUS_META[ord.status] || STATUS_META.pending;
                        return (
                          <button
                            key={ord.id}
                            type="button"
                            onClick={() => setSelectedOrder(ord)}
                            className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#070709] p-3 text-right transition hover:border-purple-400/35 hover:bg-[#110e1a]"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-extrabold text-white">
                                {ord.items_titles_fa.join(" + ") || "بسته ولوآ"}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-[#8a8298]">
                                <span>{formatDateFa(ord.created_at)}</span>
                                <span>•</span>
                                <span dir="ltr" className="font-mono">
                                  {ord.authority.slice(0, 14)}
                                </span>
                              </div>
                            </div>
                            <div className="shrink-0 text-left">
                              <div className="tabular-nums text-xs font-black text-white">
                                {ord.amount_toman.toLocaleString("fa-IR")} ت
                              </div>
                              <span
                                className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${st.badgeCls}`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${st.dotCls}`}
                                />
                                {st.label}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Recent AI Activity */}
                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 lg:col-span-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
                      <Activity className="h-4 w-4 text-emerald-400" />
                      آخرین فعالیت‌های هوش مصنوعی
                    </h2>
                    <span className="text-[11px] text-[#8a8298]">
                      {filteredActivity.length} رویداد
                    </span>
                  </div>

                  {filteredActivity.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#070709] p-6 text-center text-xs text-[#8a8298]">
                      هنوز درخواست هوش مصنوعی ثبت نشده است. از استودیو Preply
                      شروع کنید!
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {filteredActivity.slice(0, 6).map((act) => (
                        <div
                          key={act.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#070709] p-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-bold text-white">
                              {act.module_title_fa}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-[#8a8298]">
                              <span
                                dir="ltr"
                                className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[#d7b8ff]"
                              >
                                {act.model_id}
                              </span>
                              <span>{formatDateFa(act.created_at)}</span>
                            </div>
                          </div>
                          <div className="tabular-nums shrink-0 text-left text-[11px] font-bold text-[#b7aac6]">
                            {act.audio_seconds > 0
                              ? `${act.audio_seconds} ثانیه صوت`
                              : `${(
                                  act.input_tokens + act.output_tokens
                                ).toLocaleString("fa-IR")} توکن`}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* ============================================================== */}
          {/* VIEW 2: FULL ORDERS & INVOICES                                 */}
          {/* ============================================================== */}
          {data && activeTab === "orders" && (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: "all", label: "همه سفارش‌ها" },
                    { id: "paid", label: "پرداخت‌شده" },
                    { id: "pending", label: "در انتظار پرداخت" },
                    { id: "failed", label: "ناموفق" },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setOrderStatusFilter(st.id)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        orderStatusFilter === st.id
                          ? "border border-purple-400/35 bg-purple-500/20 text-white"
                          : "border border-white/[0.06] bg-[#070709] text-[#9e93a8] hover:text-white"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                <div className="flex w-full items-center gap-2 sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="pointer-events-none absolute top-2.5 right-3 h-3.5 w-3.5 text-[#7c758a]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="جستجوی کد پیگیری یا ماژول..."
                      className="veloa-input h-9 w-full rounded-xl pr-9 pl-3 text-xs"
                    />
                  </div>
                  <Link
                    href="/app/preply/billing"
                    className="veloa-btn-glow inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold text-white"
                  >
                    + سفارش جدید
                  </Link>
                </div>
              </div>

              {/* Orders Table (Desktop) + Cards (Mobile) */}
              {filteredOrders.length === 0 ? (
                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-10 text-center">
                  <FileText className="mx-auto h-8 w-8 text-[#7c758a]" />
                  <p className="mt-3 text-sm font-bold text-white">
                    سفارشی با این فیلتر پیدا نشد
                  </p>
                  <p className="mt-1 text-xs text-[#8a8298]">
                    می‌توانید فیلتر را تغییر دهید یا یک بسته جدید انتخاب کنید.
                  </p>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden overflow-x-auto rounded-2xl border border-white/[0.07] bg-[#0f0f12] md:block">
                    <table className="w-full text-right text-xs">
                      <thead className="border-b border-white/[0.07] bg-[#070709] text-[#9e93a8]">
                        <tr>
                          <th className="px-4 py-3.5 font-bold">اقلام سفارش</th>
                          <th className="px-4 py-3.5 font-bold">تیر مدل</th>
                          <th className="px-4 py-3.5 font-bold">مبلغ</th>
                          <th className="px-4 py-3.5 font-bold">وضعیت</th>
                          <th className="px-4 py-3.5 font-bold">کد پیگیری</th>
                          <th className="px-4 py-3.5 font-bold">تاریخ</th>
                          <th className="px-4 py-3.5 font-bold">عملیات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {filteredOrders.map((ord) => {
                          const st =
                            STATUS_META[ord.status] || STATUS_META.pending;
                          return (
                            <tr
                              key={ord.id}
                              className="transition hover:bg-white/[0.02]"
                            >
                              <td className="max-w-xs px-4 py-3.5 font-bold text-white">
                                <div className="truncate">
                                  {ord.items_titles_fa.join(" + ") ||
                                    "سفارش اشتراک"}
                                </div>
                                {ord.bonus_mod1_unlocked && (
                                  <span className="mt-1 inline-block rounded bg-purple-500/15 px-1.5 py-0.5 text-[10px] text-[#e2b6ff]">
                                    + هدیه ماژول ۱ رایگان
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3.5">
                                <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-bold text-[#d2cbd8]">
                                  {ord.model_tier === "strong"
                                    ? "قوی (Strong)"
                                    : "اقتصادی"}
                                </span>
                              </td>
                              <td className="tabular-nums px-4 py-3.5 font-extrabold text-white">
                                {ord.amount_toman.toLocaleString("fa-IR")} تومان
                              </td>
                              <td className="px-4 py-3.5">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${st.badgeCls}`}
                                >
                                  <span
                                    className={`h-1.5 w-1.5 rounded-full ${st.dotCls}`}
                                  />
                                  {st.label}
                                </span>
                              </td>
                              <td
                                dir="ltr"
                                className="px-4 py-3.5 text-left font-mono text-[11px] text-[#9e93a8]"
                              >
                                {ord.ref_id || ord.authority.slice(0, 14)}
                              </td>
                              <td className="px-4 py-3.5 text-[#9e93a8]">
                                {formatDateFa(ord.created_at)}
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedOrder(ord)}
                                    className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-[11px] font-bold text-white hover:border-purple-400/40"
                                  >
                                    فاکتور
                                  </button>
                                  {ord.status === "pending" && (
                                    <button
                                      type="button"
                                      disabled={
                                        verifyingAuthority === ord.authority
                                      }
                                      onClick={() =>
                                        handleVerifyPendingOrder(ord.authority)
                                      }
                                      className="rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-extrabold text-emerald-200 hover:bg-emerald-500/25"
                                    >
                                      {verifyingAuthority === ord.authority
                                        ? "..."
                                        : "تایید پرداخت"}
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Cards */}
                  <div className="space-y-3 md:hidden">
                    {filteredOrders.map((ord) => {
                      const st = STATUS_META[ord.status] || STATUS_META.pending;
                      return (
                        <div
                          key={ord.id}
                          className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-4"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-extrabold text-white">
                                {ord.items_titles_fa.join(" + ") ||
                                  "سفارش اشتراک"}
                              </div>
                              <div className="mt-1 text-[11px] text-[#8a8298]">
                                {formatDateFa(ord.created_at)}
                              </div>
                            </div>
                            <span
                              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${st.badgeCls}`}
                            >
                              {st.label}
                            </span>
                          </div>
                          <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
                            <span className="tabular-nums text-sm font-black text-white">
                              {ord.amount_toman.toLocaleString("fa-IR")} تومان
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(ord)}
                                className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-[11px] font-bold text-white"
                              >
                                جزئیات فاکتور
                              </button>
                              {ord.status === "pending" && (
                                <button
                                  type="button"
                                  disabled={
                                    verifyingAuthority === ord.authority
                                  }
                                  onClick={() =>
                                    handleVerifyPendingOrder(ord.authority)
                                  }
                                  className="rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-extrabold text-emerald-200"
                                >
                                  تایید پرداخت
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 3: AGENTS & MODULE QUOTAS                                 */}
          {/* ============================================================== */}
          {data && activeTab === "agents" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-extrabold text-white">
                      ماژول‌ها و سهمیه‌های فعال شما
                    </h2>
                    <p className="text-[11px] text-[#8a8298]">
                      وضعیت مصرف لحظه‌ای و دسترسی مستقیم به ابزارهای فعال
                    </p>
                  </div>
                  <Link
                    href="/app/preply/billing"
                    className="rounded-xl border border-purple-400/30 bg-purple-500/15 px-3.5 py-2 text-xs font-extrabold text-[#e2b6ff] hover:bg-purple-500/25"
                  >
                    + افزودن ماژول جدید
                  </Link>
                </div>

                {data.entitlements.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#070709] p-6 text-center">
                    <p className="text-xs text-[#9e93a8]">
                      هنوز ماژول فعالی در حساب شما ثبت نشده است.
                    </p>
                    <Link
                      href="/app/preply/billing"
                      className="veloa-btn-glow mt-3 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-white"
                    >
                      فعال‌سازی ماژول‌های Preply
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {data.entitlements.map((ent) => {
                      const remainingPct = Math.max(
                        0,
                        Math.min(100, 100 - ent.used_pct)
                      );
                      const targetUrl =
                        MODULE_LINKS[ent.module_code] ||
                        "/app/preply/onboarding";
                      return (
                        <div
                          key={ent.module_code}
                          className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#070709] p-4"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-sm font-extrabold text-white">
                                  {ent.title_fa}
                                </div>
                                <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-[#8a8298]">
                                  <span className="rounded bg-white/[0.06] px-2 py-0.5">
                                    {ent.billing_cycle === "one_time"
                                      ? "دائمی (یک‌بار)"
                                      : "ماهانه"}
                                  </span>
                                  <span>موتور: {ent.audio_engine}</span>
                                </div>
                              </div>
                              <span className="rounded-full border border-emerald-400/30 bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                                فعال
                              </span>
                            </div>

                            <div className="mt-4">
                              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                                <span className="text-[#9e93a8]">
                                  سهمیه باقی‌مانده
                                </span>
                                <span className="tabular-nums font-extrabold text-white">
                                  {ent.quota_remaining.toLocaleString("fa-IR")}{" "}
                                  از {ent.quota_total.toLocaleString("fa-IR")}
                                </span>
                              </div>
                              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                                <div
                                  className="h-full rounded-full bg-gradient-to-l from-[#a855f7] to-[#34d399]"
                                  style={{ width: `${remainingPct}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                            <span className="flex items-center gap-1 text-[10px] text-[#8a8298]">
                              <Clock className="h-3 w-3" />
                              {ent.resets_at
                                ? `تمدید: ${formatDateFa(ent.resets_at)}`
                                : "بدون انقضا"}
                            </span>
                            <Link
                              href={targetUrl}
                              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#e2b6ff] hover:underline"
                            >
                              ورود به ابزار
                              <ArrowLeft className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Multi-Agent Ecosystem Shortcuts */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    name: "ایجنت Preply",
                    status: "فعال",
                    desc: "پروفایل، چت ایمن، CRM و همیار زنده",
                    href: "/app/preply/onboarding",
                    live: true,
                  },
                  {
                    name: "ایجنت Upwork",
                    status: "معرفی",
                    desc: "پروپوزال هوشمند و تحلیل رقبای جاب‌برد",
                    href: "/agents/upwork",
                    live: false,
                  },
                  {
                    name: "ایجنت Freelancer",
                    status: "معرفی",
                    desc: "بیدگذاری سریع و مدیریت مایلستون",
                    href: "/agents/freelancer",
                    live: false,
                  },
                  {
                    name: "ایجنت Fiverr",
                    status: "معرفی",
                    desc: "سئوی گیگ و افزایش نرخ تبدیل خریدار",
                    href: "/agents/fiverr",
                    live: false,
                  },
                ].map((ag) => (
                  <Link
                    key={ag.name}
                    href={ag.href}
                    className="group rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-4 transition hover:border-purple-400/40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-white">
                        {ag.name}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          ag.live
                            ? "border-emerald-400/30 bg-emerald-500/12 text-emerald-300"
                            : "border-white/[0.1] bg-white/[0.04] text-[#9e93a8]"
                        }`}
                      >
                        {ag.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-[#8a8298]">
                      {ag.desc}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 4: ACCOUNT SETTINGS                                       */}
          {/* ============================================================== */}
          {data && activeTab === "account" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleSaveAccount}
                className="space-y-4 rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 sm:p-6 lg:col-span-7"
              >
                <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/15 text-[#e2b6ff]">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold text-white">
                      مشخصات حساب کاربری
                    </h2>
                    <p className="text-[11px] text-[#8a8298]">
                      تغییرات بلافاصله در کل داشبورد و ایجنت‌ها اعمال می‌شود
                    </p>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                    نام و نام خانوادگی
                  </label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="veloa-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                      شماره موبایل تاییدشده
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      disabled
                      value={data.user.phone_e164}
                      className="veloa-input w-full cursor-not-allowed rounded-xl px-3.5 py-2.5 text-left text-sm opacity-65"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                      زبان رابط کاربری
                    </label>
                    <select
                      value={profileLocale}
                      onChange={(e) =>
                        setProfileLocale(e.target.value === "en" ? "en" : "fa")
                      }
                      className="veloa-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    >
                      <option value="fa">فارسی (Persian)</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="text-[11px] text-[#8a8298]">
                    عضویت از: {formatDateFa(data.user.created_at)}
                  </span>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="veloa-btn-glow inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold text-white"
                  >
                    <Save className="h-4 w-4" />
                    {savingProfile ? "در حال ذخیره..." : "ذخیره تغییرات"}
                  </button>
                </div>
              </form>

              <div className="space-y-4 rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 sm:p-6 lg:col-span-5">
                <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold text-white">
                      امنیت و نشست فعلی
                    </h2>
                    <p className="text-[11px] text-[#8a8298]">
                      احراز هویت با توکن اختصاصی JWT و رمزنگاری HTTPS
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#070709] p-4 text-xs leading-6 text-[#9e93a8]">
                  شما هم‌اکنون با شماره{" "}
                  <span dir="ltr" className="font-mono font-bold text-white">
                    {data.user.phone_e164}
                  </span>{" "}
                  وارد شده‌اید. در صورت استفاده از سیستم مشترک، پس از پایان کار
                  از حساب خارج شوید.
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/12 px-4 py-3 text-xs font-extrabold text-rose-200 transition hover:bg-rose-500/20"
                >
                  <LogOut className="h-4 w-4" />
                  خروج امن از حساب کاربری
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ================================================================== */}
      {/* INVOICE DETAIL MODAL                                               */}
      {/* ================================================================== */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-[26px] border border-white/[0.1] bg-[#0f0f12] p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/15 text-[#e2b6ff]">
                  <Receipt className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">
                    جزئیات فاکتور سفارش
                  </h3>
                  <div
                    dir="ltr"
                    className="font-mono text-[10px] text-[#8a8298]"
                  >
                    #{selectedOrder.id.slice(0, 12)}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#b7aac6] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#070709] px-3.5 py-2.5">
                <span className="text-[#8a8298]">وضعیت پرداخت</span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
                    (
                      STATUS_META[selectedOrder.status] || STATUS_META.pending
                    ).badgeCls
                  }`}
                >
                  {(STATUS_META[selectedOrder.status] || STATUS_META.pending)
                    .label}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#070709] px-3.5 py-2.5">
                <span className="text-[#8a8298]">مبلغ کل</span>
                <span className="tabular-nums text-sm font-black text-white">
                  {selectedOrder.amount_toman.toLocaleString("fa-IR")} تومان
                </span>
              </div>

              <div className="rounded-xl border border-white/[0.06] bg-[#070709] p-3.5">
                <div className="mb-2 text-[11px] font-bold text-[#9e93a8]">
                  ماژول‌ها و اقلام این سفارش:
                </div>
                <ul className="space-y-1.5">
                  {selectedOrder.items_titles_fa.map((title) => (
                    <li
                      key={title}
                      className="flex items-center gap-2 font-bold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{title}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-white/[0.06] bg-[#070709] p-3">
                  <div className="text-[10px] text-[#8a8298]">درگاه و تیر</div>
                  <div className="mt-1 font-bold text-white">
                    {selectedOrder.gateway} •{" "}
                    {selectedOrder.model_tier === "strong"
                      ? "قوی (Strong)"
                      : "اقتصادی"}
                  </div>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-[#070709] p-3">
                  <div className="text-[10px] text-[#8a8298]">تاریخ ثبت</div>
                  <div className="mt-1 font-bold text-white">
                    {formatDateFa(selectedOrder.created_at)}
                  </div>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-[#070709] p-3">
                  <div className="text-[10px] text-[#8a8298]">کد Authority</div>
                  <div
                    dir="ltr"
                    className="mt-1 truncate text-left font-mono text-[11px] text-[#d7b8ff]"
                  >
                    {selectedOrder.authority}
                  </div>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-[#070709] p-3">
                  <div className="text-[10px] text-[#8a8298]">
                    کد پیگیری (Ref ID)
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 truncate text-left font-mono text-[11px] text-emerald-300"
                  >
                    {selectedOrder.ref_id || "—"}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              {selectedOrder.status === "pending" && (
                <button
                  type="button"
                  disabled={verifyingAuthority === selectedOrder.authority}
                  onClick={() =>
                    handleVerifyPendingOrder(selectedOrder.authority)
                  }
                  className="veloa-btn-glow inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {verifyingAuthority === selectedOrder.authority
                    ? "در حال تایید..."
                    : "تکمیل و تایید پرداخت"}
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-xs font-bold text-white hover:bg-white/[0.08]"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
