"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  Bot,
  CheckCircle2,
  Cpu,
  CreditCard,
  DollarSign,
  Home,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Receipt,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
  Wifi,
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
  adminProvisionUser,
  adminUpdateOrderStatus,
  getAdminOverview,
  getAdminSettings,
  testArvanConnection,
  updateAdminSettings,
  type AdminOverviewOut,
  type AdminSettingsOut,
  type ArvanTestOut,
} from "@/lib/api";

type AdminTab = "overview" | "users" | "orders" | "ledger" | "settings";

const ADMIN_KEY_STORAGE = "veloa_admin_session_key";

const BAZAAR_CHAT_MODELS = [
  "DeepSeek-V4.1-Flash",
  "DeepSeek-V4-Flash",
  "DeepSeek-V4-Pro",
  "GPT-5-Nano",
  "GPT-6-Luna",
  "Claude-Sonnet-5.5",
  "Claude-Haiku-5.5",
  "Gemini-2.5-Pro",
  "Gemini-2.5-Flash-lite",
];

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
    label: "در انتظار",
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

const DONUT_COLORS = ["#a855f7", "#10b981", "#38bdf8", "#f59e0b", "#f43f5e", "#c084fc"];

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

export default function AdminControlCenterPage() {
  const [adminKey, setAdminKey] = useState("veloa-dev-admin-key");
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewOut | null>(null);
  const [settings, setSettings] = useState<AdminSettingsOut | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Overview chart toggle & global search
  const [chartMetric, setChartMetric] = useState<"calls" | "revenue">("calls");
  const [searchQuery, setSearchQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");

  // User Provisioning Modal state
  const [provisionOpen, setProvisionOpen] = useState(false);
  const [provName, setProvName] = useState("");
  const [provPhone, setProvPhone] = useState("");
  const [provTier, setProvTier] = useState<"economic" | "strong">("strong");
  const [provPreset, setProvPreset] = useState<
    "free" | "mod1_only" | "growth_bundle" | "full_all_modules"
  >("full_all_modules");
  const [provDays, setProvDays] = useState(30);
  const [provTokens, setProvTokens] = useState(3000);
  const [provisioning, setProvisioning] = useState(false);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);

  // System Settings state (preserving 100% of live hot-reload .env functionality)
  const [arvanBaseUrl, setArvanBaseUrl] = useState("");
  const [arvanAuthPrefix, setArvanAuthPrefix] = useState("apikey");
  const [arvanApiKeyInput, setArvanApiKeyInput] = useState("");
  const [modelEconStrategy, setModelEconStrategy] = useState("DeepSeek-V4.1-Flash");
  const [modelEconFast, setModelEconFast] = useState("GPT-5-Nano");
  const [modelEconCrm, setModelEconCrm] = useState("DeepSeek-V4-Flash");
  const [modelStrongStrategy, setModelStrongStrategy] = useState("Claude-Sonnet-5.5");
  const [modelStrongFast, setModelStrongFast] = useState("Claude-Haiku-5.5");
  const [modelStrongCrm, setModelStrongCrm] = useState("Gemini-2.5-Pro");
  const [modelEmbedding, setModelEmbedding] = useState("Bge-m3");
  const [modelStt, setModelStt] = useState("Whisper-1");
  const [zarinpalSandbox, setZarinpalSandbox] = useState(true);
  const [zarinpalMerchantInput, setZarinpalMerchantInput] = useState("");
  const [telegramTokenInput, setTelegramTokenInput] = useState("");
  const [appEnv, setAppEnv] = useState("development");
  const [frontendBaseUrl, setFrontendBaseUrl] = useState("");
  const [newAdminKeyInput, setNewAdminKeyInput] = useState("");

  const [savingSettings, setSavingSettings] = useState(false);
  const [testingArvan, setTestingArvan] = useState(false);
  const [testModel, setTestModel] = useState("GPT-5-Nano");
  const [arvanTestResult, setArvanTestResult] = useState<ArvanTestOut | null>(null);

  const hydrateSettingsForm = useCallback((cfg: AdminSettingsOut) => {
    setSettings(cfg);
    setArvanBaseUrl(cfg.arvan_base_url);
    setArvanAuthPrefix(cfg.arvan_auth_prefix);
    setModelEconStrategy(cfg.model_econ_strategy);
    setModelEconFast(cfg.model_econ_fast);
    setModelEconCrm(cfg.model_econ_crm);
    setModelStrongStrategy(cfg.model_strong_strategy);
    setModelStrongFast(cfg.model_strong_fast);
    setModelStrongCrm(cfg.model_strong_crm);
    setModelEmbedding(cfg.model_embedding);
    setModelStt(cfg.model_stt);
    setTestModel(cfg.model_econ_fast || "GPT-5-Nano");
    setZarinpalSandbox(cfg.zarinpal_sandbox);
    setAppEnv(cfg.app_env);
    setFrontendBaseUrl(cfg.frontend_base_url);
  }, []);

  const loadAll = useCallback(
    async (keyToUse: string) => {
      setError(null);
      setLoading(true);
      try {
        const [ovData, cfgData] = await Promise.all([
          getAdminOverview(keyToUse),
          getAdminSettings(keyToUse),
        ]);
        setOverview(ovData);
        hydrateSettingsForm(cfgData);
        setAuthenticated(true);
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(ADMIN_KEY_STORAGE, keyToUse);
        }
      } catch (err) {
        setAuthenticated(false);
        setError(err instanceof Error ? err.message : "کلید ادمین نامعتبر است");
      } finally {
        setLoading(false);
      }
    },
    [hydrateSettingsForm]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.sessionStorage.getItem(ADMIN_KEY_STORAGE);
    if (saved) {
      setAdminKey(saved);
      loadAll(saved);
    }
  }, [loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    await loadAll(adminKey.trim());
  };

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(ADMIN_KEY_STORAGE);
    }
    setAuthenticated(false);
    setOverview(null);
    setSettings(null);
    setDrawerOpen(false);
  };

  const handleProvisionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProvisioning(true);
    setError(null);
    setNotice(null);
    try {
      const res = await adminProvisionUser(adminKey, {
        full_name: provName.trim(),
        phone: provPhone.trim(),
        model_tier: provTier,
        plan_preset: provPreset,
        duration_days: provDays,
        grant_tokens: provTokens,
      });
      setNotice(
        `${res.created ? "کاربر جدید ساخته شد" : "اشتراک کاربر ارتقا یافت"}: ${res.full_name} (${res.phone_e164})`
      );
      setProvisionOpen(false);
      setProvName("");
      setProvPhone("");
      await loadAll(adminKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ثبت/ارتقای کاربر");
    } finally {
      setProvisioning(false);
    }
  };

  const handleQuickUpgradeUser = async (
    u: AdminOverviewOut["users"][number],
    tier: "economic" | "strong"
  ) => {
    setBusyActionId(u.id);
    setError(null);
    setNotice(null);
    try {
      await adminProvisionUser(adminKey, {
        full_name: u.full_name,
        phone: u.phone_e164,
        model_tier: tier,
        plan_preset: "full_all_modules",
        duration_days: 30,
      });
      setNotice(
        `حساب ${u.full_name} با تمام ۴ ماژول روی تیر ${
          tier === "strong" ? "قوی (Strong)" : "اقتصادی"
        } فعال شد.`
      );
      await loadAll(adminKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ارتقای سریع");
    } finally {
      setBusyActionId(null);
    }
  };

  const handleOrderStatusChange = async (
    orderId: string,
    status: "paid" | "failed" | "refunded"
  ) => {
    setBusyActionId(orderId);
    setError(null);
    setNotice(null);
    try {
      const res = await adminUpdateOrderStatus(adminKey, orderId, status);
      setNotice(
        status === "paid"
          ? `سفارش تایید و ماژول‌های مشتری بلافاصله فعال شدند (Ref: ${res.ref_id || "—"}).`
          : `وضعیت سفارش به «${STATUS_META[status]?.label || status}» تغییر یافت.`
      );
      await loadAll(adminKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : "تغییر وضعیت سفارش ناموفق بود");
    } finally {
      setBusyActionId(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSavingSettings(true);
    try {
      const res = await updateAdminSettings(adminKey, {
        app_env: appEnv,
        frontend_base_url: frontendBaseUrl,
        arvan_base_url: arvanBaseUrl,
        arvan_auth_prefix: arvanAuthPrefix,
        arvan_api_key: arvanApiKeyInput || undefined,
        model_econ_strategy: modelEconStrategy,
        model_econ_fast: modelEconFast,
        model_econ_crm: modelEconCrm,
        model_strong_strategy: modelStrongStrategy,
        model_strong_fast: modelStrongFast,
        model_strong_crm: modelStrongCrm,
        model_embedding: modelEmbedding,
        model_stt: modelStt,
        zarinpal_sandbox: zarinpalSandbox,
        zarinpal_merchant_id: zarinpalMerchantInput || undefined,
        telegram_bot_token: telegramTokenInput || undefined,
        new_admin_api_key: newAdminKeyInput || undefined,
      });

      hydrateSettingsForm(res.settings);
      setArvanApiKeyInput("");
      setZarinpalMerchantInput("");
      setTelegramTokenInput("");

      if (res.admin_key_rotated && newAdminKeyInput.trim()) {
        const nextKey = newAdminKeyInput.trim();
        setAdminKey(nextKey);
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(ADMIN_KEY_STORAGE, nextKey);
        }
        setNewAdminKeyInput("");
        setNotice(
          `تنظیمات ذخیره و کلید جدید ادمین بلافاصله فعال شد (${res.saved_keys.length} مورد).`
        );
      } else {
        setNotice(
          `تنظیمات بدون نیاز به ری‌استارت ذخیره و بلافاصله روی سرور اعمال شد (${res.saved_keys.length} کلید).`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ذخیره تنظیمات");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleTestArvan = async () => {
    setTestingArvan(true);
    setArvanTestResult(null);
    setError(null);
    try {
      const result = await testArvanConnection(adminKey, {
        arvan_base_url: arvanBaseUrl,
        arvan_api_key: arvanApiKeyInput || undefined,
        arvan_auth_prefix: arvanAuthPrefix,
        model_id: testModel,
      });
      setArvanTestResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در اجرای تست اتصال");
    } finally {
      setTestingArvan(false);
    }
  };

  // Filtered Lists
  const filteredUsers = useMemo(() => {
    if (!overview) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return overview.users;
    return overview.users.filter(
      (u) =>
        u.full_name.toLowerCase().includes(q) ||
        u.phone_e164.toLowerCase().includes(q) ||
        u.model_tier.toLowerCase().includes(q)
    );
  }, [overview, searchQuery]);

  const filteredOrders = useMemo(() => {
    if (!overview) return [];
    const q = searchQuery.trim().toLowerCase();
    return overview.orders.filter((o) => {
      if (orderStatusFilter !== "all" && o.status !== orderStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (o.user_name || "").toLowerCase().includes(q) ||
        (o.user_phone || "").toLowerCase().includes(q) ||
        o.authority.toLowerCase().includes(q) ||
        (o.ref_id || "").toLowerCase().includes(q) ||
        o.items_titles_fa.join(" ").toLowerCase().includes(q)
      );
    });
  }, [overview, searchQuery, orderStatusFilter]);

  const areaPoints = useMemo(() => {
    if (!overview) return [];
    return overview.daily_metrics_7d.map((d) => ({
      label: formatDayShort(d.date),
      value: chartMetric === "revenue" ? d.revenue_toman : d.ai_calls,
    }));
  }, [overview, chartMetric]);

  const modelDonutSegments = useMemo(() => {
    if (!overview || overview.model_breakdown.length === 0) {
      return [{ label: "هنوز مصرفی ثبت نشده", value: 1, color: "#3f3f46" }];
    }
    return overview.model_breakdown.slice(0, 5).map((m, idx) => ({
      label: m.arvan_model_id,
      value: Math.max(1, m.total_cost_toman || m.calls_count),
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
    }));
  }, [overview]);

  const navItems: {
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number | string;
  }[] = [
    { id: "overview", label: "نمای کلی سیستم", icon: LayoutDashboard },
    {
      id: "users",
      label: "مدیریت کاربران",
      icon: Users,
      badge: overview?.kpis.total_users ?? 0,
    },
    {
      id: "orders",
      label: "سفارش‌ها و پرداخت‌ها",
      icon: Receipt,
      badge: overview?.orders.length ?? 0,
    },
    {
      id: "ledger",
      label: "هزینه مدل‌ها و لاگ AI",
      icon: BarChart3,
      badge: overview?.kpis.total_ai_calls ?? 0,
    },
    { id: "settings", label: "تنظیمات سیستم و AI", icon: Settings },
  ];

  // =========================================================================
  // ADMIN KEY LOGIN GATE
  // =========================================================================
  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090b] px-4 py-10 text-[#f9f7fa]">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 right-1/3 h-96 w-96 rounded-full bg-purple-600/15 blur-[140px]" />
          <div className="absolute -bottom-40 left-1/4 h-96 w-96 rounded-full bg-sky-600/10 blur-[140px]" />
        </div>

        <div className="relative z-10 w-full max-w-md rounded-[28px] border border-white/[0.08] bg-[#0f0f12] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.75)] sm:p-8">
          <div className="flex items-center justify-between">
            <Link href="/">
              <VeloaLogo />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11px] font-bold text-[#b7aac6] hover:text-white"
            >
              <Home className="h-3.5 w-3.5" />
              صفحه اصلی
            </Link>
          </div>

          <div className="mt-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/10 px-3 py-1 text-[11px] font-extrabold text-[#e2b6ff]">
              <ShieldCheck className="h-3.5 w-3.5" />
              مرکز کنترل و مدیریت کل ولوآ
            </span>
            <h1 className="mt-3 text-xl font-black text-white sm:text-2xl">
              ورود به پنل ادمین (Veloa Admin)
            </h1>
            <p className="mt-1.5 text-xs leading-6 text-[#9e93a8]">
              دسترسی کامل به مدیریت کاربران، تایید سفارش‌ها، گزارش سود و هزینه
              آروان‌کلاد و تنظیمات زنده سرور.
            </p>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-bold text-rose-200">
              <XCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                کلید دسترسی مدیریت (X-Admin-Key)
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-3 right-3.5 h-4 w-4 text-[#8a8298]" />
                <input
                  type="password"
                  dir="ltr"
                  required
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  placeholder="X-Admin-Key"
                  className="veloa-input w-full rounded-xl py-2.5 pr-10 pl-3.5 text-left text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="veloa-btn-glow flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-extrabold text-white"
            >
              <ShieldCheck className="h-4 w-4" />
              {loading ? "در حال احراز هویت..." : "ورود به مرکز کنترل ادمین"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SIDEBAR CONTENT (Desktop Fixed Rail + Mobile RTL Slide-Over)
  // =========================================================================
  const renderSidebarInner = () => (
    <div className="flex h-full flex-col bg-[#050507] text-[#f9f7fa]">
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

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="mb-2 px-3 text-[10px] font-extrabold tracking-wider text-[#7c758a]">
          مرکز مدیریت ولوآ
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

        <div className="mt-6 mb-2 px-3 text-[10px] font-extrabold tracking-wider text-[#7c758a]">
          میان‌برهای سریع
        </div>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setProvisionOpen(true);
              setDrawerOpen(false);
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-bold text-[#e2b6ff] transition hover:bg-purple-500/15"
          >
            <UserPlus className="h-3.5 w-3.5" />
            افزودن / ارتقای کاربر
          </button>
          <Link
            href="/app/dashboard"
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-[#9e93a8] transition hover:bg-white/[0.04] hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5" />
            مشاهده پنل مشتری
          </Link>
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-[#9e93a8] transition hover:bg-white/[0.04] hover:text-white"
          >
            <Home className="h-3.5 w-3.5" />
            بازگشت به سایت اصلی
          </Link>
        </div>
      </div>

      {/* Bottom Admin Identity & Gateway Status */}
      <div className="border-t border-white/[0.07] p-3">
        <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/15 text-[#e2b6ff]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-white">
                  مدیر کل سیستم
                </div>
                <div className="text-[10px] text-emerald-300">
                  {settings?.arvan_api_key_set
                    ? "آروان‌کلاد متصل (زنده)"
                    : "حالت شبیه‌ساز"}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="خروج از پنل ادمین"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/25 bg-rose-500/10 text-rose-300 transition hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const tabMeta: Record<AdminTab, { title: string; sub: string }> = {
    overview: {
      title: "داشبورد مدیریتی ولوآ",
      sub: "پایش زنده درآمد، سود خالص، مصرف مدل‌های آروان‌کلاد و کاربران فعال",
    },
    users: {
      title: "مدیریت کاربران و اشتراک‌ها",
      sub: "مشاهده تمام مشتریان، ساخت کاربر جدید و ارتقای آنی به پلن‌های اقتصادی یا قوی",
    },
    orders: {
      title: "سفارش‌ها و تراکنش‌های مالی",
      sub: "بررسی همه فاکتورها و تایید/فعال‌سازی یا لغو دستی سفارش‌ها",
    },
    ledger: {
      title: "دفتر هزینه مدل‌ها و لاگ مصرف AI",
      sub: "ریز هزینه به تفکیک هر مدل ArvanCloud Model Bazaar و تاریخچه درخواست‌ها",
    },
    settings: {
      title: "تنظیمات سیستم، AI Gateway و درگاه پرداخت",
      sub: "ذخیره مستقیم در .env سرور و اعمال آنی بدون نیاز به ری‌استارت",
    },
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#09090b] text-[#f9f7fa]">
      {/* Desktop Fixed RTL Sidebar */}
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

      {/* Main Content */}
      <div className="flex min-h-screen flex-col lg:pr-64">
        {/* Sticky Top Header */}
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
                  {tabMeta[activeTab].title}
                </h1>
                <p className="hidden truncate text-[11px] text-[#8a8298] sm:block">
                  {tabMeta[activeTab].sub}
                </p>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-end gap-2 sm:flex-initial">
              <div className="relative hidden w-56 md:block">
                <Search className="pointer-events-none absolute top-2.5 right-3 h-3.5 w-3.5 text-[#7c758a]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجو کاربر، شماره یا سفارش..."
                  className="h-9 w-full rounded-xl border border-white/[0.08] bg-[#0f0f12] pr-9 pl-3 text-xs text-white placeholder-[#7c758a] outline-none transition focus:border-purple-400/50"
                />
              </div>

              <button
                type="button"
                onClick={() => loadAll(adminKey)}
                disabled={loading}
                title="بروزرسانی زنده"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#0f0f12] text-[#b7aac6] transition hover:border-purple-400/40 hover:text-white"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
              </button>

              <button
                type="button"
                onClick={() => setProvisionOpen(true)}
                className="veloa-btn-glow inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold whitespace-nowrap text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>کاربر / اشتراک</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6">
          {error && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/12 px-4 py-3 text-xs font-bold text-rose-200">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              <button type="button" onClick={() => setError(null)}>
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
              <button type="button" onClick={() => setNotice(null)}>
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 1: EXECUTIVE OVERVIEW                                     */}
          {/* ============================================================== */}
          {activeTab === "overview" && overview && (
            <>
              {/* Row 1: 4 Executive KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#9e93a8]">
                      کل کاربران سیستم
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-500/25 bg-purple-500/10 text-[#d7b8ff]">
                      <Users className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="tabular-nums mt-3 text-2xl font-black text-white">
                    {overview.kpis.total_users.toLocaleString("fa-IR")}
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-[11px] text-[#8a8298]">
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-bold text-emerald-300">
                      {overview.kpis.active_subscriptions} اشتراک فعال
                    </span>
                    <span>• {overview.kpis.total_students} شاگرد</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#9e93a8]">
                      درآمد تاییدشده
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
                      <DollarSign className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="tabular-nums mt-3 text-2xl font-black text-emerald-300">
                    {overview.kpis.total_revenue_toman.toLocaleString("fa-IR")}{" "}
                    <span className="text-xs font-bold text-[#8a8298]">ت</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-[11px] text-[#8a8298]">
                    <span>{overview.kpis.paid_orders} سفارش موفق</span>
                    {overview.kpis.pending_orders > 0 && (
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-bold text-amber-200">
                        {overview.kpis.pending_orders} در انتظار
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#9e93a8]">
                      هزینه آروان‌کلاد (AI)
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-300">
                      <Cpu className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="tabular-nums mt-3 text-2xl font-black text-rose-200">
                    {overview.kpis.total_arvan_cost_toman.toLocaleString(
                      "fa-IR"
                    )}{" "}
                    <span className="text-xs font-bold text-[#8a8298]">ت</span>
                  </div>
                  <div className="mt-2 text-[11px] text-[#8a8298]">
                    از مجموع {overview.kpis.total_ai_calls.toLocaleString("fa-IR")}{" "}
                    درخواست مدل
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#9e93a8]">
                      سود خالص و حاشیه سود
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/25 bg-sky-500/10 text-sky-300">
                      <TrendingUp className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="tabular-nums mt-3 text-2xl font-black text-white">
                    {overview.kpis.net_profit_toman.toLocaleString("fa-IR")}{" "}
                    <span className="text-xs font-bold text-[#8a8298]">ت</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-[11px]">
                    <span className="rounded-full bg-purple-500/15 px-2 py-0.5 font-extrabold text-[#e2b6ff]">
                      حاشیه سود: {overview.kpis.gross_margin_pct}٪
                    </span>
                  </div>
                </div>
              </div>

              {/* Row 2: 2-Col Charts */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 lg:col-span-7">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-extrabold text-white">
                        روند ۷ روز اخیر سیستم
                      </h2>
                      <p className="text-[11px] text-[#8a8298]">
                        مقایسه روزانه تعداد درخواست‌های AI و درآمد تاییدشده
                      </p>
                    </div>
                    <div className="flex rounded-xl border border-white/[0.08] bg-[#070709] p-0.5 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setChartMetric("calls")}
                        className={`rounded-lg px-2.5 py-1 transition ${
                          chartMetric === "calls"
                            ? "bg-purple-500/25 text-white"
                            : "text-[#8a8298] hover:text-white"
                        }`}
                      >
                        درخواست AI
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartMetric("revenue")}
                        className={`rounded-lg px-2.5 py-1 transition ${
                          chartMetric === "revenue"
                            ? "bg-emerald-500/25 text-emerald-200"
                            : "text-[#8a8298] hover:text-white"
                        }`}
                      >
                        درآمد (تومان)
                      </button>
                    </div>
                  </div>
                  <SmoothAreaLineChart
                    data={areaPoints}
                    stroke={chartMetric === "revenue" ? "#10b981" : "#a855f7"}
                    fillId={`adminGrad-${chartMetric}`}
                    unitSuffix={chartMetric === "revenue" ? "تومان" : "درخواست"}
                  />
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 lg:col-span-5">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-extrabold text-white">
                        سهم مدل‌های آروان‌کلاد
                      </h2>
                      <p className="text-[11px] text-[#8a8298]">
                        توزیع مصرف بر اساس Model Bazaar
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("ledger")}
                      className="text-[11px] font-bold text-[#d7b8ff] hover:underline"
                    >
                      دفتر کامل
                    </button>
                  </div>
                  <ThickRingDonutChart
                    segments={modelDonutSegments}
                    centerTitle="مدل فعال"
                    centerValue={String(overview.model_breakdown.length)}
                  />
                </div>
              </div>

              {/* Row 3: Recent Orders + Recent AI Usage */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 lg:col-span-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
                      <Package className="h-4 w-4 text-[#d7b8ff]" />
                      آخرین سفارش‌های مشتریان
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="text-xs font-bold text-[#d7b8ff] hover:underline"
                    >
                      مدیریت همه ({overview.orders.length})
                    </button>
                  </div>

                  {overview.orders.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#070709] p-6 text-center text-xs text-[#8a8298]">
                      هنوز سفارشی در سیستم ثبت نشده است.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {overview.orders.slice(0, 5).map((ord) => {
                        const st = STATUS_META[ord.status] || STATUS_META.pending;
                        return (
                          <div
                            key={ord.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#070709] p-3"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-extrabold text-white">
                                {ord.user_name || "مشتری"} •{" "}
                                <span className="text-[#c7bdd2]">
                                  {ord.items_titles_fa.join(" + ")}
                                </span>
                              </div>
                              <div className="mt-1 flex items-center gap-2 text-[10px] text-[#8a8298]">
                                <span dir="ltr" className="font-mono">
                                  {ord.user_phone}
                                </span>
                                <span>•</span>
                                <span>{formatDateFa(ord.created_at)}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="text-left">
                                <div className="tabular-nums text-xs font-black text-white">
                                  {ord.amount_toman.toLocaleString("fa-IR")} ت
                                </div>
                                <span
                                  className={`mt-0.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${st.badgeCls}`}
                                >
                                  {st.label}
                                </span>
                              </div>
                              {ord.status === "pending" && (
                                <button
                                  type="button"
                                  disabled={busyActionId === ord.id}
                                  onClick={() =>
                                    handleOrderStatusChange(ord.id, "paid")
                                  }
                                  className="rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1.5 text-[10px] font-extrabold text-emerald-200 hover:bg-emerald-500/25"
                                >
                                  تایید
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 lg:col-span-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
                      <Activity className="h-4 w-4 text-emerald-400" />
                      آخرین فراخوانی‌های هوش مصنوعی
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("ledger")}
                      className="text-xs font-bold text-[#d7b8ff] hover:underline"
                    >
                      لاگ کامل
                    </button>
                  </div>

                  {overview.recent_usage.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#070709] p-6 text-center text-xs text-[#8a8298]">
                      هنوز درخواست هوش مصنوعی ثبت نشده است.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {overview.recent_usage.slice(0, 5).map((u) => (
                        <div
                          key={u.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#070709] p-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-bold text-white">
                              {u.user_name} — {u.module_title_fa}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-[#8a8298]">
                              <span
                                dir="ltr"
                                className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[#d7b8ff]"
                              >
                                {u.model_id}
                              </span>
                              <span>{formatDateFa(u.created_at)}</span>
                            </div>
                          </div>
                          <div className="tabular-nums shrink-0 text-left text-[11px] font-extrabold text-[#e2b6ff]">
                            {u.cost_toman.toLocaleString("fa-IR")} ت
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
          {/* VIEW 2: USERS MANAGEMENT                                       */}
          {/* ============================================================== */}
          {activeTab === "users" && overview && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-4">
                <div className="relative flex-1 sm:max-w-sm">
                  <Search className="pointer-events-none absolute top-2.5 right-3 h-3.5 w-3.5 text-[#7c758a]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="جستجو نام، شماره موبایل یا تیر..."
                    className="veloa-input h-9 w-full rounded-xl pr-9 pl-3 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setProvisionOpen(true)}
                  className="veloa-btn-glow inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-extrabold text-white"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  افزودن یا ارتقای کاربر جدید
                </button>
              </div>

              {/* Desktop Users Table */}
              <div className="hidden overflow-x-auto rounded-2xl border border-white/[0.07] bg-[#0f0f12] md:block">
                <table className="w-full text-right text-xs">
                  <thead className="border-b border-white/[0.07] bg-[#070709] text-[#9e93a8]">
                    <tr>
                      <th className="px-4 py-3.5 font-bold">کاربر</th>
                      <th className="px-4 py-3.5 font-bold">تیر و اشتراک</th>
                      <th className="px-4 py-3.5 font-bold">ماژول فعال</th>
                      <th className="px-4 py-3.5 font-bold">سفارش / پرداختی</th>
                      <th className="px-4 py-3.5 font-bold">مصرف AI / هزینه</th>
                      <th className="px-4 py-3.5 font-bold">ارتقای سریع</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="transition hover:bg-white/[0.02]">
                        <td className="px-4 py-3.5">
                          <div className="font-extrabold text-white">
                            {u.full_name}
                          </div>
                          <div
                            dir="ltr"
                            className="mt-0.5 text-right font-mono text-[11px] text-[#8a8298]"
                          >
                            {u.phone_e164}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
                              u.model_tier === "strong"
                                ? "border-purple-400/35 bg-purple-500/15 text-[#e2b6ff]"
                                : "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                            }`}
                          >
                            <Zap className="h-3 w-3" />
                            {u.model_tier === "strong"
                              ? "قوی (Strong)"
                              : "اقتصادی"}
                          </span>
                          <div className="mt-1 text-[10px] text-[#8a8298]">
                            {u.expires_at
                              ? `تا ${formatDateFa(u.expires_at)}`
                              : u.sub_status}
                          </div>
                        </td>
                        <td className="tabular-nums px-4 py-3.5">
                          <div className="font-extrabold text-amber-300">
                            {(u.token_balance ?? 0).toLocaleString("fa-IR")} توکن
                          </div>
                          <div className="text-[10px] text-[#8a8298]">
                            {u.active_modules.length} ماژول
                          </div>
                        </td>
                        <td className="tabular-nums px-4 py-3.5">
                          <div className="font-bold text-white">
                            {u.spent_toman.toLocaleString("fa-IR")} ت
                          </div>
                          <div className="text-[10px] text-[#8a8298]">
                            {u.orders_count} سفارش
                          </div>
                        </td>
                        <td className="tabular-nums px-4 py-3.5">
                          <div className="font-bold text-[#e2b6ff]">
                            {u.arvan_cost_toman.toLocaleString("fa-IR")} ت
                          </div>
                          <div className="text-[10px] text-[#8a8298]">
                            {u.ai_calls_count} درخواست
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busyActionId === u.id}
                              onClick={() => handleQuickUpgradeUser(u, "strong")}
                              className="rounded-lg border border-purple-400/35 bg-purple-500/15 px-2.5 py-1 text-[10px] font-extrabold text-[#e2b6ff] hover:bg-purple-500/25"
                            >
                              Strong کامل
                            </button>
                            <button
                              type="button"
                              disabled={busyActionId === u.id}
                              onClick={() => handleQuickUpgradeUser(u, "economic")}
                              className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-[10px] font-bold text-[#d2cbd8] hover:bg-white/[0.08]"
                            >
                              اقتصادی
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Users Cards */}
              <div className="space-y-3 md:hidden">
                {filteredUsers.map((u) => (
                  <div
                    key={u.id}
                    className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-extrabold text-white">
                          {u.full_name}
                        </div>
                        <div
                          dir="ltr"
                          className="mt-0.5 text-right font-mono text-[11px] text-[#8a8298]"
                        >
                          {u.phone_e164}
                        </div>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
                          u.model_tier === "strong"
                            ? "border-purple-400/35 bg-purple-500/15 text-[#e2b6ff]"
                            : "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                        }`}
                      >
                        {u.model_tier === "strong" ? "Strong" : "اقتصادی"}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-white/[0.06] bg-[#070709] p-2.5 text-center text-[11px]">
                      <div>
                        <div className="text-[#8a8298]">ماژول</div>
                        <div className="tabular-nums font-bold text-white">
                          {u.active_modules.length}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#8a8298]">پرداختی</div>
                        <div className="tabular-nums font-bold text-emerald-300">
                          {u.spent_toman.toLocaleString("fa-IR")}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#8a8298]">درخواست AI</div>
                        <div className="tabular-nums font-bold text-[#e2b6ff]">
                          {u.ai_calls_count}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        disabled={busyActionId === u.id}
                        onClick={() => handleQuickUpgradeUser(u, "strong")}
                        className="flex-1 rounded-xl border border-purple-400/35 bg-purple-500/15 py-2 text-xs font-extrabold text-[#e2b6ff]"
                      >
                        فعال‌سازی Strong کامل
                      </button>
                      <button
                        type="button"
                        disabled={busyActionId === u.id}
                        onClick={() => handleQuickUpgradeUser(u, "economic")}
                        className="rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 py-2 text-xs font-bold text-white"
                      >
                        اقتصادی
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 3: ALL ORDERS MANAGEMENT                                  */}
          {/* ============================================================== */}
          {activeTab === "orders" && overview && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: "all", label: "همه" },
                    { id: "paid", label: "پرداخت‌شده" },
                    { id: "pending", label: "در انتظار" },
                    { id: "failed", label: "ناموفق" },
                    { id: "refunded", label: "مستردشده" },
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
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute top-2.5 right-3 h-3.5 w-3.5 text-[#7c758a]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="جستجو مشتری، شماره یا Ref..."
                    className="veloa-input h-9 w-full rounded-xl pr-9 pl-3 text-xs"
                  />
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-10 text-center text-xs text-[#8a8298]">
                  هیچ سفارشی با این فیلتر یافت نشد.
                </div>
              ) : (
                <>
                  <div className="hidden overflow-x-auto rounded-2xl border border-white/[0.07] bg-[#0f0f12] md:block">
                    <table className="w-full text-right text-xs">
                      <thead className="border-b border-white/[0.07] bg-[#070709] text-[#9e93a8]">
                        <tr>
                          <th className="px-4 py-3.5 font-bold">مشتری</th>
                          <th className="px-4 py-3.5 font-bold">ماژول‌ها</th>
                          <th className="px-4 py-3.5 font-bold">مبلغ</th>
                          <th className="px-4 py-3.5 font-bold">وضعیت</th>
                          <th className="px-4 py-3.5 font-bold">تاریخ</th>
                          <th className="px-4 py-3.5 font-bold">مدیریت دستی</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {filteredOrders.map((ord) => {
                          const st = STATUS_META[ord.status] || STATUS_META.pending;
                          return (
                            <tr key={ord.id} className="hover:bg-white/[0.02]">
                              <td className="px-4 py-3.5">
                                <div className="font-bold text-white">
                                  {ord.user_name}
                                </div>
                                <div
                                  dir="ltr"
                                  className="text-right font-mono text-[10px] text-[#8a8298]"
                                >
                                  {ord.user_phone}
                                </div>
                              </td>
                              <td className="max-w-xs px-4 py-3.5">
                                <div className="truncate font-bold text-white">
                                  {ord.items_titles_fa.join(" + ")}
                                </div>
                                <div className="mt-0.5 text-[10px] text-[#8a8298]">
                                  تیر: {ord.model_tier} • Ref:{" "}
                                  {ord.ref_id || "—"}
                                </div>
                              </td>
                              <td className="tabular-nums px-4 py-3.5 font-black text-white">
                                {ord.amount_toman.toLocaleString("fa-IR")} ت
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
                              <td className="px-4 py-3.5 text-[#9e93a8]">
                                {formatDateFa(ord.created_at)}
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-1.5">
                                  {ord.status !== "paid" && (
                                    <button
                                      type="button"
                                      disabled={busyActionId === ord.id}
                                      onClick={() =>
                                        handleOrderStatusChange(ord.id, "paid")
                                      }
                                      className="rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-extrabold text-emerald-200 hover:bg-emerald-500/25"
                                    >
                                      تایید و فعال‌سازی
                                    </button>
                                  )}
                                  {ord.status === "pending" && (
                                    <button
                                      type="button"
                                      disabled={busyActionId === ord.id}
                                      onClick={() =>
                                        handleOrderStatusChange(ord.id, "failed")
                                      }
                                      className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-2.5 py-1 text-[10px] font-bold text-rose-200 hover:bg-rose-500/20"
                                    >
                                      لغو
                                    </button>
                                  )}
                                  {ord.status === "paid" && (
                                    <button
                                      type="button"
                                      disabled={busyActionId === ord.id}
                                      onClick={() =>
                                        handleOrderStatusChange(
                                          ord.id,
                                          "refunded"
                                        )
                                      }
                                      className="rounded-lg border border-sky-400/30 bg-sky-500/10 px-2.5 py-1 text-[10px] font-bold text-sky-200 hover:bg-sky-500/20"
                                    >
                                      استرداد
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

                  {/* Mobile Orders Cards */}
                  <div className="space-y-3 md:hidden">
                    {filteredOrders.map((ord) => {
                      const st = STATUS_META[ord.status] || STATUS_META.pending;
                      return (
                        <div
                          key={ord.id}
                          className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-4"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-xs font-extrabold text-white">
                                {ord.user_name} ({ord.user_phone})
                              </div>
                              <div className="mt-1 text-[11px] text-[#c7bdd2]">
                                {ord.items_titles_fa.join(" + ")}
                              </div>
                            </div>
                            <span
                              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${st.badgeCls}`}
                            >
                              {st.label}
                            </span>
                          </div>
                          <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
                            <span className="tabular-nums text-sm font-black text-white">
                              {ord.amount_toman.toLocaleString("fa-IR")} ت
                            </span>
                            <div className="flex gap-1.5">
                              {ord.status !== "paid" && (
                                <button
                                  type="button"
                                  disabled={busyActionId === ord.id}
                                  onClick={() =>
                                    handleOrderStatusChange(ord.id, "paid")
                                  }
                                  className="rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-extrabold text-emerald-200"
                                >
                                  تایید و فعال‌سازی
                                </button>
                              )}
                              {ord.status === "pending" && (
                                <button
                                  type="button"
                                  disabled={busyActionId === ord.id}
                                  onClick={() =>
                                    handleOrderStatusChange(ord.id, "failed")
                                  }
                                  className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-[11px] font-bold text-rose-200"
                                >
                                  لغو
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
          {/* VIEW 4: ARVANCLOUD MODEL COST LEDGER & AUDIT LOG               */}
          {/* ============================================================== */}
          {activeTab === "ledger" && overview && (
            <div className="space-y-6">
              <div className="overflow-x-auto rounded-2xl border border-white/[0.07] bg-[#0f0f12]">
                <div className="border-b border-white/[0.07] px-5 py-4">
                  <h2 className="text-sm font-extrabold text-white">
                    تفکیک هزینه به ازای هر مدل (ArvanCloud Model Bazaar)
                  </h2>
                </div>
                <table className="w-full text-right text-xs">
                  <thead className="border-b border-white/[0.07] bg-[#070709] text-[#9e93a8]">
                    <tr>
                      <th className="px-4 py-3">مدل آروان‌کلاد</th>
                      <th className="px-4 py-3">تعداد درخواست</th>
                      <th className="px-4 py-3">توکن ورودی</th>
                      <th className="px-4 py-3">توکن خروجی</th>
                      <th className="px-4 py-3">ثانیه صوت (STT)</th>
                      <th className="px-4 py-3">هزینه (تومان)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {overview.model_breakdown.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-4 py-8 text-center text-[#8a8298]"
                        >
                          هنوز مصرف مدلی ثبت نشده است.
                        </td>
                      </tr>
                    ) : (
                      overview.model_breakdown.map((row) => (
                        <tr key={row.arvan_model_id}>
                          <td
                            dir="ltr"
                            className="px-4 py-3 text-left font-mono font-bold text-white"
                          >
                            {row.arvan_model_id}
                          </td>
                          <td className="tabular-nums px-4 py-3 text-[#d2cbd8]">
                            {row.calls_count}
                          </td>
                          <td className="tabular-nums px-4 py-3 text-[#d2cbd8]">
                            {row.total_input_tokens.toLocaleString("fa-IR")}
                          </td>
                          <td className="tabular-nums px-4 py-3 text-[#d2cbd8]">
                            {row.total_output_tokens.toLocaleString("fa-IR")}
                          </td>
                          <td className="tabular-nums px-4 py-3 text-[#d2cbd8]">
                            {row.total_audio_seconds}
                          </td>
                          <td className="tabular-nums px-4 py-3 font-extrabold text-[#e2b6ff]">
                            {row.total_cost_toman.toLocaleString("fa-IR")}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-white/[0.07] bg-[#0f0f12]">
                <div className="border-b border-white/[0.07] px-5 py-4">
                  <h2 className="text-sm font-extrabold text-white">
                    ۲۵ درخواست آخر هوش مصنوعی در سیستم
                  </h2>
                </div>
                <table className="w-full text-right text-xs">
                  <thead className="border-b border-white/[0.07] bg-[#070709] text-[#9e93a8]">
                    <tr>
                      <th className="px-4 py-3">کاربر</th>
                      <th className="px-4 py-3">ماژول</th>
                      <th className="px-4 py-3">مدل</th>
                      <th className="px-4 py-3">توکن / صوت</th>
                      <th className="px-4 py-3">هزینه (تومان)</th>
                      <th className="px-4 py-3">زمان</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {overview.recent_usage.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3">
                          <div className="font-bold text-white">
                            {u.user_name}
                          </div>
                          <div
                            dir="ltr"
                            className="text-right font-mono text-[10px] text-[#8a8298]"
                          >
                            {u.user_phone}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[#d2cbd8]">
                          {u.module_title_fa}
                        </td>
                        <td
                          dir="ltr"
                          className="px-4 py-3 text-left font-mono text-[11px] text-[#d7b8ff]"
                        >
                          {u.model_id}
                        </td>
                        <td className="tabular-nums px-4 py-3 text-[#9e93a8]">
                          {u.audio_seconds > 0
                            ? `${u.audio_seconds} ثانیه`
                            : `${(
                                u.input_tokens + u.output_tokens
                              ).toLocaleString("fa-IR")} توکن`}
                        </td>
                        <td className="tabular-nums px-4 py-3 font-extrabold text-white">
                          {u.cost_toman.toLocaleString("fa-IR")}
                        </td>
                        <td className="px-4 py-3 text-[#8a8298]">
                          {formatDateFa(u.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 5: SYSTEM SETTINGS & LIVE ARVANCLOUD TEST (100% PRESERVED)*/}
          {/* ============================================================== */}
          {activeTab === "settings" && settings && (
            <form onSubmit={handleSaveSettings} className="space-y-6">
              {/* 1. ArvanCloud AI Gateway Card */}
              <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/15 text-[#e2b6ff]">
                      <Cpu className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-extrabold text-white sm:text-base">
                        اتصال به AI Gateway آروان‌کلاد
                      </h2>
                      <p className="text-[11px] text-[#8a8298]">
                        مدیریت Base URL، کلید API، پیشوند احراز هویت و تست پینگ
                        زنده مدل‌ها
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-extrabold ${
                      settings.arvan_api_key_set
                        ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-300"
                        : "border-amber-400/35 bg-amber-500/15 text-amber-200"
                    }`}
                  >
                    <Activity className="h-3.5 w-3.5" />
                    {settings.arvan_api_key_set
                      ? `کلید متصل (${settings.arvan_api_key_masked})`
                      : "حالت شبیه‌ساز (بدون کلید API)"}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                      آدرس Base URL آروان‌کلاد
                    </label>
                    <input
                      dir="ltr"
                      value={arvanBaseUrl}
                      onChange={(e) => setArvanBaseUrl(e.target.value)}
                      placeholder="https://api.arvancloudai.ir/v1"
                      className="veloa-input w-full rounded-xl px-3.5 py-2.5 text-left text-xs"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                      پیشوند Auth
                    </label>
                    <select
                      dir="ltr"
                      value={arvanAuthPrefix}
                      onChange={(e) => setArvanAuthPrefix(e.target.value)}
                      className="veloa-input w-full rounded-xl px-3 py-2.5 text-left text-xs"
                    >
                      <option value="apikey">apikey</option>
                      <option value="Bearer">Bearer</option>
                      <option value="">(پیش‌فرض OpenAI)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-4">
                    <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                      کلید API جدید (در صورت تغییر)
                    </label>
                    <input
                      type="password"
                      dir="ltr"
                      value={arvanApiKeyInput}
                      onChange={(e) => setArvanApiKeyInput(e.target.value)}
                      placeholder={
                        settings.arvan_api_key_set
                          ? "خالی بگذارید تا کلید فعلی حفظ شود"
                          : "کلید API آروان‌کلاد را وارد کنید"
                      }
                      className="veloa-input w-full rounded-xl px-3.5 py-2.5 text-left text-xs"
                    />
                  </div>
                </div>

                {/* Live ArvanCloud Test Bar */}
                <div className="mt-5 rounded-xl border border-white/[0.07] bg-[#070709] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-[#e2b6ff]">
                        تست اتصال زنده به مدل:
                      </span>
                      <select
                        dir="ltr"
                        value={testModel}
                        onChange={(e) => setTestModel(e.target.value)}
                        className="veloa-input rounded-lg px-3 py-1.5 text-left text-xs"
                      >
                        {BAZAAR_CHAT_MODELS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={handleTestArvan}
                      disabled={testingArvan}
                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2 text-xs font-extrabold text-emerald-200 transition hover:bg-emerald-500/25"
                    >
                      <Wifi
                        className={`h-3.5 w-3.5 ${
                          testingArvan ? "animate-pulse" : ""
                        }`}
                      />
                      {testingArvan
                        ? "در حال ارسال پینگ زنده..."
                        : "تست اتصال زنده به آروان‌کلاد"}
                    </button>
                  </div>

                  {arvanTestResult && (
                    <div
                      className={`mt-3 rounded-xl border p-3 text-xs leading-6 ${
                        arvanTestResult.ok
                          ? "border-emerald-400/35 bg-emerald-500/12 text-emerald-100"
                          : "border-rose-400/35 bg-rose-500/12 text-rose-100"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold">
                        <span>{arvanTestResult.detail_fa}</span>
                        {arvanTestResult.ok && (
                          <span
                            dir="ltr"
                            className="rounded-full bg-emerald-500/25 px-2.5 py-0.5 text-[11px]"
                          >
                            {arvanTestResult.latency_ms} ms •{" "}
                            {arvanTestResult.reply_preview}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Model Routing Table */}
                <div className="mt-5">
                  <div className="mb-3 text-xs font-extrabold text-[#d7b8ff]">
                    مسیریابی مدل‌های تیر اقتصادی و قوی (ArvanCloud Model Bazaar)
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      {
                        label: "اقتصادی • استراتژی (Mod 1)",
                        val: modelEconStrategy,
                        set: setModelEconStrategy,
                      },
                      {
                        label: "اقتصادی • چت سریع (Mod 2)",
                        val: modelEconFast,
                        set: setModelEconFast,
                      },
                      {
                        label: "اقتصادی • CRM و Trial (Mod 3)",
                        val: modelEconCrm,
                        set: setModelEconCrm,
                      },
                      {
                        label: "قوی • استراتژی (Strong)",
                        val: modelStrongStrategy,
                        set: setModelStrongStrategy,
                      },
                      {
                        label: "قوی • چت و کارت زنده",
                        val: modelStrongFast,
                        set: setModelStrongFast,
                      },
                      {
                        label: "قوی • برنامه مطالعاتی",
                        val: modelStrongCrm,
                        set: setModelStrongCrm,
                      },
                      {
                        label: "مدل حافظه معنایی (Embedding)",
                        val: modelEmbedding,
                        set: setModelEmbedding,
                      },
                      {
                        label: "مدل تبدیل گفتار به متن (STT)",
                        val: modelStt,
                        set: setModelStt,
                      },
                    ].map((item) => (
                      <div key={item.label}>
                        <label className="mb-1 block text-[11px] font-bold text-[#9e93a8]">
                          {item.label}
                        </label>
                        <input
                          dir="ltr"
                          value={item.val}
                          onChange={(e) => item.set(e.target.value)}
                          list="arvan-bazaar-models"
                          className="veloa-input w-full rounded-xl px-3 py-2 text-left text-xs"
                        />
                      </div>
                    ))}
                    <datalist id="arvan-bazaar-models">
                      {BAZAAR_CHAT_MODELS.map((m) => (
                        <option key={m} value={m} />
                      ))}
                      <option value="Bge-m3" />
                      <option value="Whisper-1" />
                    </datalist>
                  </div>
                </div>
              </div>

              {/* 2. Zarinpal & Telegram */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 sm:p-6">
                  <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-extrabold text-white">
                        درگاه پرداخت زرین‌پال
                      </h2>
                      <p className="text-[11px] text-[#8a8298]">
                        تنظیم حالت تستی (Sandbox) یا پرداخت واقعی
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#070709] px-4 py-3">
                      <div>
                        <div className="text-xs font-extrabold text-white">
                          حالت تست زرین‌پال (Sandbox)
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#8a8298]">
                          {zarinpalSandbox
                            ? "فعال — پرداخت‌ها بدون کسر وجه واقعی تست می‌شوند"
                            : "غیرفعال — درگاه روی پرداخت واقعی است"}
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={zarinpalSandbox}
                        onClick={() => setZarinpalSandbox((v) => !v)}
                        className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border transition-colors ${
                          zarinpalSandbox
                            ? "border-amber-300/50 bg-amber-500/40"
                            : "border-emerald-300/50 bg-emerald-500/40"
                        }`}
                      >
                        <span
                          className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                            zarinpalSandbox ? "-translate-x-7" : "-translate-x-1"
                          }`}
                        />
                      </button>
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <label className="font-bold text-[#d2cbd8]">
                          مرچنت‌کد زرین‌پال (Merchant ID)
                        </label>
                        <span className="text-[11px] text-[#8a8298]">
                          {settings.zarinpal_merchant_id_set
                            ? `ثبت شده (${settings.zarinpal_merchant_id_masked})`
                            : "ثبت نشده"}
                        </span>
                      </div>
                      <input
                        type="password"
                        dir="ltr"
                        value={zarinpalMerchantInput}
                        onChange={(e) => setZarinpalMerchantInput(e.target.value)}
                        placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                        className="veloa-input w-full rounded-xl px-3.5 py-2.5 text-left text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#0f0f12] p-5 sm:p-6">
                  <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-sky-300">
                      <Bot className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-extrabold text-white">
                        بات تلگرام، محیط اجرا و رمز ادمین
                      </h2>
                      <p className="text-[11px] text-[#8a8298]">
                        کنترل محیط عملیاتی، آدرس بازگشت درگاه و چرخش کلید ادمین
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <label className="font-bold text-[#d2cbd8]">
                          توکن بات تلگرام (BotFather)
                        </label>
                        <span className="text-[11px] text-[#8a8298]">
                          {settings.telegram_bot_token_set
                            ? `ثبت شده (${settings.telegram_bot_token_masked})`
                            : "ثبت نشده"}
                        </span>
                      </div>
                      <input
                        type="password"
                        dir="ltr"
                        value={telegramTokenInput}
                        onChange={(e) => setTelegramTokenInput(e.target.value)}
                        placeholder="123456789:AAH..."
                        className="veloa-input w-full rounded-xl px-3.5 py-2.5 text-left text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                          محیط اجرا (APP_ENV)
                        </label>
                        <select
                          dir="ltr"
                          value={appEnv}
                          onChange={(e) => setAppEnv(e.target.value)}
                          className="veloa-input w-full rounded-xl px-3 py-2.5 text-left text-xs"
                        >
                          <option value="development">
                            development (OTP تستی)
                          </option>
                          <option value="production">
                            production (عملیاتی)
                          </option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                          آدرس سایت (بازگشت درگاه)
                        </label>
                        <input
                          dir="ltr"
                          value={frontendBaseUrl}
                          onChange={(e) => setFrontendBaseUrl(e.target.value)}
                          className="veloa-input w-full rounded-xl px-3 py-2.5 text-left text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                        تغییر کلید ادمین (اختیاری • حداقل ۸ کاراکتر)
                      </label>
                      <input
                        type="password"
                        dir="ltr"
                        value={newAdminKeyInput}
                        onChange={(e) => setNewAdminKeyInput(e.target.value)}
                        placeholder="خالی بگذارید تا کلید فعلی حفظ شود"
                        className="veloa-input w-full rounded-xl px-3.5 py-2.5 text-left text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#0f0f12] p-4">
                <span className="text-xs text-[#9e93a8]">
                  تغییرات مستقیماً در{" "}
                  <code dir="ltr" className="text-[#e2b6ff]">
                    .env
                  </code>{" "}
                  ذخیره و بدون ری‌استارت روی سرور اعمال می‌شوند.
                </span>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="veloa-btn-glow inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-xs font-extrabold text-white"
                >
                  <Save className="h-4 w-4" />
                  {savingSettings
                    ? "در حال ذخیره..."
                    : "ذخیره و اعمال فوری تنظیمات"}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* ================================================================== */}
      {/* PROVISION / UPGRADE USER MODAL                                     */}
      {/* ================================================================== */}
      {provisionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[26px] border border-white/[0.1] bg-[#0f0f12] p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/15 text-[#e2b6ff]">
                  <UserPlus className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">
                    ساخت یا ارتقای کاربر
                  </h3>
                  <p className="text-[11px] text-[#8a8298]">
                    اگر شماره موجود باشد اشتراکش فوراً ارتقا می‌یابد
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProvisionOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#b7aac6] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleProvisionSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  نام و نام خانوادگی
                </label>
                <input
                  type="text"
                  required
                  value={provName}
                  onChange={(e) => setProvName(e.target.value)}
                  placeholder="مثلاً مهدیه هادی تقی"
                  className="veloa-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  شماره موبایل
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  required
                  value={provPhone}
                  onChange={(e) => setProvPhone(e.target.value)}
                  placeholder="09037520485"
                  className="veloa-input w-full rounded-xl px-3.5 py-2.5 text-left text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                    تیر مدل AI
                  </label>
                  <select
                    value={provTier}
                    onChange={(e) =>
                      setProvTier(
                        e.target.value === "economic" ? "economic" : "strong"
                      )
                    }
                    className="veloa-input w-full rounded-xl px-3 py-2.5 text-xs"
                  >
                    <option value="strong">قوی (Strong • Claude 5.5)</option>
                    <option value="economic">اقتصادی (DeepSeek V4)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                    مدت اعتبار (روز)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={provDays}
                    onChange={(e) => setProvDays(Number(e.target.value) || 30)}
                    className="veloa-input w-full rounded-xl px-3 py-2.5 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  بسته ماژول‌ها
                </label>
                <select
                  value={provPreset}
                  onChange={(e) =>
                    setProvPreset(
                      e.target.value as
                        | "free"
                        | "mod1_only"
                        | "growth_bundle"
                        | "full_all_modules"
                    )
                  }
                  className="veloa-input w-full rounded-xl px-3 py-2.5 text-xs"
                >
                  <option value="full_all_modules">
                    بسته کامل (هر ۴ ماژول + چت و صوت کامل)
                  </option>
                  <option value="growth_bundle">
                    بسته رشد (ماژول ۱ + ۲ + ۳)
                  </option>
                  <option value="mod1_only">فقط ماژول ۱ (استودیو پروفایل)</option>
                  <option value="free">حالت پایه / رایگان</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  افزودن توکن به کیف‌پول کاربر (Grant Veloa Tokens)
                </label>
                <input
                  type="number"
                  min={0}
                  max={500000}
                  step={100}
                  value={provTokens}
                  onChange={(e) => setProvTokens(Math.max(0, Number(e.target.value) || 0))}
                  className="veloa-input w-full rounded-xl px-3.5 py-2.5 text-xs"
                />
                <p className="mt-1 text-[10px] text-[#8a8298]">
                  هر ۱٬۰۰۰ توکن ≈ ۵۰٬۰۰۰ تومان سقف هزینه واقعی آروان‌کلاد (۱۰۰٬۰۰۰ تومان ارزش فروش).
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProvisionOpen(false)}
                  className="rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-xs font-bold text-white"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={provisioning}
                  className="veloa-btn-glow inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-extrabold text-white"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {provisioning ? "در حال ثبت..." : "ثبت و فعال‌سازی آنی"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
