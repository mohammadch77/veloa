"use client";

import { useState } from "react";
import {
  Activity,
  BarChart3,
  Bot,
  CheckCircle2,
  Cpu,
  CreditCard,
  KeyRound,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  TrendingUp,
  Wifi,
  XCircle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import {
  getAdminSettings,
  getAdminUsageSummary,
  testArvanConnection,
  updateAdminSettings,
  type AdminSettingsOut,
  type AdminUsageSummaryOut,
  type ArvanTestOut,
} from "@/lib/api";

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

export default function AdminPanelPage() {
  const [adminKey, setAdminKey] = useState("veloa-dev-admin-key");
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<"ledger" | "settings">("settings");

  const [summary, setSummary] = useState<AdminUsageSummaryOut | null>(null);
  const [settings, setSettings] = useState<AdminSettingsOut | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Editable settings form state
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

  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [testingArvan, setTestingArvan] = useState(false);
  const [testModel, setTestModel] = useState("GPT-5-Nano");
  const [arvanTestResult, setArvanTestResult] = useState<ArvanTestOut | null>(null);

  const hydrateForm = (cfg: AdminSettingsOut) => {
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
  };

  const loadAll = async (keyToUse: string) => {
    setError(null);
    setSaveNotice(null);
    setLoading(true);
    try {
      const [usageData, settingsData] = await Promise.all([
        getAdminUsageSummary(keyToUse),
        getAdminSettings(keyToUse),
      ]);
      setSummary(usageData);
      hydrateForm(settingsData);
      setAuthenticated(true);
    } catch (err) {
      setAuthenticated(false);
      setError(err instanceof Error ? err.message : "کلید ادمین نامعتبر است");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await loadAll(adminKey);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaveNotice(null);
    setSaving(true);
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

      hydrateForm(res.settings);
      setArvanApiKeyInput("");
      setZarinpalMerchantInput("");
      setTelegramTokenInput("");

      if (res.admin_key_rotated && newAdminKeyInput.trim()) {
        setAdminKey(newAdminKeyInput.trim());
        setNewAdminKeyInput("");
        setSaveNotice(
          `تنظیمات با موفقیت ذخیره و کلید جدید ادمین بلافاصله فعال شد (${res.saved_keys.length} مورد).`
        );
      } else {
        setSaveNotice(
          `تنظیمات بدون نیاز به ری‌استارت ذخیره و بلافاصله روی سرور اعمال شد (${res.saved_keys.length} کلید به‌روزرسانی شد).`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ذخیره تنظیمات");
    } finally {
      setSaving(false);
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

  return (
    <div className="min-h-screen bg-[#08060c] text-[#f9f7fa]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-[#d7b8ff]" />
            <div>
              <h1 className="veloa-gradient-text text-xl font-black sm:text-2xl">
                پنل مدیریت ولوآ (Veloa Admin)
              </h1>
              <p className="mt-0.5 text-xs text-[#9e93a8]">
                تنظیمات مستقیم آروان‌کلاد، درگاه زرین‌پال، تلگرام و گزارش زنده درآمد و هزینه
              </p>
            </div>
          </div>

          {authenticated && (
            <button
              type="button"
              onClick={() => loadAll(adminKey)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/25 bg-white/5 px-4 py-2 text-xs font-bold text-[#e2b6ff] transition hover:border-purple-400/50 hover:bg-purple-500/15"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              بروزرسانی زنده
            </button>
          )}
        </div>

        {/* Admin Key Bar */}
        <form
          onSubmit={handleLogin}
          className="veloa-card mt-5 flex flex-wrap items-center gap-3 rounded-2xl p-4"
        >
          <div className="relative flex-1 min-w-[220px]">
            <KeyRound className="pointer-events-none absolute top-3 right-3 h-4 w-4 text-[#9e93a8]" />
            <input
              type="password"
              dir="ltr"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              placeholder="X-Admin-Key"
              className="veloa-input h-10 w-full rounded-xl pr-9 pl-3 text-left text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="veloa-btn-glow h-10 rounded-full px-6 text-xs font-extrabold text-white"
          >
            {loading
              ? "در حال اتصال..."
              : authenticated
              ? "بارگذاری مجدد پنل"
              : "ورود به پنل ادمین"}
          </button>
        </form>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
            <XCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {saveNotice && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{saveNotice}</span>
          </div>
        )}

        {/* Tabs */}
        {authenticated && (
          <>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("settings")}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-extrabold transition ${
                  activeTab === "settings"
                    ? "border-purple-400/70 bg-purple-500/25 text-white shadow-[0_0_24px_rgba(168,85,247,0.3)]"
                    : "border-purple-300/15 bg-[#120b20] text-[#b7aac6] hover:text-white"
                }`}
              >
                <Settings className="h-4 w-4" />
                تنظیمات سیستم و تست اتصال
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("ledger")}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-extrabold transition ${
                  activeTab === "ledger"
                    ? "border-purple-400/70 bg-purple-500/25 text-white shadow-[0_0_24px_rgba(168,85,247,0.3)]"
                    : "border-purple-300/15 bg-[#120b20] text-[#b7aac6] hover:text-white"
                }`}
              >
                <BarChart3 className="h-4 w-4" />
                گزارش درآمد و هزینه مدل‌ها
              </button>
            </div>

            {/* ============================================================ */}
            {/* TAB 1: SYSTEM SETTINGS & LIVE ARVANCLOUD TEST                */}
            {/* ============================================================ */}
            {activeTab === "settings" && settings && (
              <form onSubmit={handleSaveSettings} className="mt-6 space-y-6">
                {/* 1. ArvanCloud AI Gateway Card */}
                <div className="veloa-card rounded-[26px] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-300/15 pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-purple-400/35 bg-purple-500/15 text-[#e2b6ff]">
                        <Cpu className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold text-white">
                          اتصال به AI Gateway آروان‌کلاد
                        </h2>
                        <p className="text-[11px] text-[#9e93a8]">
                          با وارد کردن کلید و Base URL، تمام ایجنت‌ها از حالت شبیه‌ساز به هوش مصنوعی واقعی تغییر می‌کنند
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
                        ? `کلید ذخیره شده (${settings.arvan_api_key_masked})`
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
                        placeholder="https://your-gateway.arvancloud.ir/v1"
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
                  <div className="mt-5 rounded-2xl border border-purple-300/15 bg-[#0b0714]/85 p-4">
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
                        className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-4 py-2 text-xs font-extrabold text-emerald-200 transition hover:bg-emerald-500/25"
                      >
                        <Wifi className={`h-3.5 w-3.5 ${testingArvan ? "animate-pulse" : ""}`} />
                        {testingArvan ? "در حال ارسال پینگ زنده..." : "تست اتصال زنده به آروان‌کلاد"}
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
                            <span dir="ltr" className="rounded-full bg-emerald-500/25 px-2.5 py-0.5 text-[11px]">
                              {arvanTestResult.latency_ms} ms • {arvanTestResult.reply_preview}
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
                        { label: "اقتصادی • استراتژی (Mod 1)", val: modelEconStrategy, set: setModelEconStrategy },
                        { label: "اقتصادی • چت سریع (Mod 2)", val: modelEconFast, set: setModelEconFast },
                        { label: "اقتصادی • CRM و Trial (Mod 3)", val: modelEconCrm, set: setModelEconCrm },
                        { label: "قوی • استراتژی (Strong)", val: modelStrongStrategy, set: setModelStrongStrategy },
                        { label: "قوی • چت و کارت زنده", val: modelStrongFast, set: setModelStrongFast },
                        { label: "قوی • برنامه مطالعاتی", val: modelStrongCrm, set: setModelStrongCrm },
                        { label: "مدل حافظه معنایی (Embedding)", val: modelEmbedding, set: setModelEmbedding },
                        { label: "مدل تبدیل گفتار به متن (STT)", val: modelStt, set: setModelStt },
                      ].map((item) => (
                        <div key={item.label}>
                          <label className="mb-1 block text-[11px] font-bold text-[#aea4b4]">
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

                {/* 2. Zarinpal Payment Gateway & Telegram Bot */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {/* Zarinpal Card */}
                  <div className="veloa-card rounded-[26px] p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-2 border-b border-purple-300/15 pb-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-300">
                          <CreditCard className="h-5 w-5" />
                        </div>
                        <div>
                          <h2 className="text-base font-extrabold text-white">
                            درگاه پرداخت زرین‌پال
                          </h2>
                          <p className="text-[11px] text-[#9e93a8]">
                            تنظیم حالت تستی (Sandbox) یا پرداخت واقعی
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 space-y-4">
                      <div className="flex items-center justify-between rounded-2xl border border-purple-300/15 bg-[#0b0714]/85 px-4 py-3">
                        <div>
                          <div className="text-xs font-extrabold text-white">
                            حالت تست زرین‌پال (Sandbox)
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#9e93a8]">
                            {zarinpalSandbox
                              ? "فعال — پرداخت‌ها بدون کسر پول واقعی تست می‌شوند"
                              : "غیرفعال — درگاه روی پرداخت واقعی (Production) است"}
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
                            مرچنت‌کد ۳۶ کاراکتری زرین‌پال (Merchant ID)
                          </label>
                          <span className="text-[11px] text-[#aea4b4]">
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

                  {/* Telegram & System Security Card */}
                  <div className="veloa-card rounded-[26px] p-5 sm:p-6">
                    <div className="flex items-center gap-2.5 border-b border-purple-300/15 pb-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-sky-400/35 bg-sky-500/15 text-sky-300">
                        <Bot className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold text-white">
                          بات تلگرام، محیط اجرا و رمز ادمین
                        </h2>
                        <p className="text-[11px] text-[#9e93a8]">
                          کنترل نمایش کد OTP تستی و چرخش امن کلید پنل مدیریت
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 space-y-4">
                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <label className="font-bold text-[#d2cbd8]">
                            توکن بات تلگرام (BotFather Token)
                          </label>
                          <span className="text-[11px] text-[#aea4b4]">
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
                            حالت محیط (APP_ENV)
                          </label>
                          <select
                            dir="ltr"
                            value={appEnv}
                            onChange={(e) => setAppEnv(e.target.value)}
                            className="veloa-input w-full rounded-xl px-3 py-2.5 text-left text-xs"
                          >
                            <option value="development">development (نمایش کد OTP تستی)</option>
                            <option value="production">production (محیط عملیاتی)</option>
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
                          تغییر کلید ورود پنل ادمین (اختیاری • حداقل ۸ کاراکتر)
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

                {/* Save Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-300/20 bg-[#120b20]/90 p-4">
                  <span className="text-xs text-[#b7aac6]">
                    تغییرات در فایل <code dir="ltr" className="text-[#e2b6ff]">.env</code> سرور ذخیره شده و بلافاصله بدون ری‌استارت اعمال می‌شوند.
                  </span>
                  <button
                    type="submit"
                    disabled={saving}
                    className="veloa-btn-glow inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold sm:text-sm"
                  >
                    <Save className="h-4 w-4" />
                    {saving ? "در حال ذخیره..." : "ذخیره و اعمال فوری تنظیمات"}
                  </button>
                </div>
              </form>
            )}

            {/* ============================================================ */}
            {/* TAB 2: REVENUE & ARVANCLOUD MODEL COST LEDGER                */}
            {/* ============================================================ */}
            {activeTab === "ledger" && summary && (
              <div className="mt-6 space-y-6">
                <div className="grid gap-4 sm:grid-cols-4">
                  <div className="veloa-card rounded-2xl p-4">
                    <div className="text-xs text-[#aea4b4]">تعداد کل مدرسان</div>
                    <div className="tabular-nums mt-1 text-2xl font-extrabold text-white">
                      {summary.total_users}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/12 p-4">
                    <div className="text-xs text-emerald-300">درآمد تاییدشده</div>
                    <div className="tabular-nums mt-1 text-xl font-extrabold text-emerald-200">
                      {summary.total_revenue_toman.toLocaleString("fa-IR")} ت
                    </div>
                  </div>
                  <div className="rounded-2xl border border-rose-400/30 bg-rose-500/12 p-4">
                    <div className="text-xs text-rose-300">هزینه برآوردی آروان‌کلاد</div>
                    <div className="tabular-nums mt-1 text-xl font-extrabold text-rose-200">
                      {summary.total_arvan_cost_toman.toLocaleString("fa-IR")} ت
                    </div>
                  </div>
                  <div className="rounded-2xl border border-purple-400/35 bg-purple-500/15 p-4">
                    <div className="flex items-center gap-1 text-xs text-[#d7b8ff]">
                      <TrendingUp className="h-3.5 w-3.5" />
                      حاشیه سود ناخالص
                    </div>
                    <div className="tabular-nums mt-1 text-2xl font-extrabold text-white">
                      {summary.estimated_gross_margin_pct}٪
                    </div>
                  </div>
                </div>

                <div className="veloa-card overflow-x-auto rounded-2xl">
                  <table className="w-full text-right text-xs">
                    <thead className="border-b border-purple-300/15 bg-white/5 text-[#d7b8ff]">
                      <tr>
                        <th className="px-4 py-3">مدل آروان‌کلاد</th>
                        <th className="px-4 py-3">تعداد درخواست</th>
                        <th className="px-4 py-3">توکن ورودی</th>
                        <th className="px-4 py-3">توکن خروجی</th>
                        <th className="px-4 py-3">ثانیه صوت (STT)</th>
                        <th className="px-4 py-3">هزینه (تومان)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.breakdown_by_model.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-4 py-6 text-center text-[#9e93a8]"
                          >
                            هنوز مصرف مدلی ثبت نشده است.
                          </td>
                        </tr>
                      ) : (
                        summary.breakdown_by_model.map((row) => (
                          <tr
                            key={row.arvan_model_id}
                            className="border-t border-purple-300/10"
                          >
                            <td dir="ltr" className="px-4 py-3 text-left font-bold text-white">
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
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
