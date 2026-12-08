"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Coins,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Wallet,
  XCircle,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { PreplyAppNav } from "@/components/preply/PreplyAppNav";
import {
  createBillingCheckout,
  getBillingCatalog,
  getCustomerDashboard,
  getStoredToken,
  switchCustomerModelTier,
  verifyBillingPayment,
  type CatalogResponse,
  type CatalogSKUOut,
  type CustomerDashboardOut,
} from "@/lib/api";

const TOKEN_COST_GUIDE = [
  { task: "۳ پاسخ ایمن چت (ماژول ۲)", econ: "۲ توکن", strong: "۳ تا ۲۰ توکن" },
  { task: "سناریوی Trial و برنامه ۲۴ ساعته (ماژول ۳)", econ: "۷ توکن", strong: "۱۲۰ توکن" },
  { task: "تولید کامل پروفایل و اسکریپت ویدیو (ماژول ۱)", econ: "۹ توکن", strong: "۱۷۰ توکن" },
  { task: "اصلاح هر بخش پروفایل با چت AI", econ: "۳ توکن", strong: "۴۵ توکن" },
  { task: "همیار صوتی زنده Whisper-1 (هر ۱ دقیقه)", econ: "مرورگر: رایگان", strong: "۴۲ توکن / دقیقه" },
];

export default function PreplyBillingPage() {
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [dashboard, setDashboard] = useState<CustomerDashboardOut | null>(null);
  const [buyingSku, setBuyingSku] = useState<string | null>(null);
  const [switchingTier, setSwitchingTier] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!getStoredToken()) return;
    try {
      const [cat, dash] = await Promise.all([
        getBillingCatalog("economic"),
        getCustomerDashboard(),
      ]);
      setCatalog(cat);
      setDashboard(dash);
    } catch {
      // unauthenticated or network error
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const authority = params.get("Authority");
    if (params.get("verify") === "1" && authority) {
      verifyBillingPayment(authority)
        .then((res) => {
          setNotice(
            `پرداخت با موفقیت تأیید شد (کد پیگیری: ${res.ref_id}) و توکن‌های شما بلافاصله به کیف‌پول اضافه شدند!`
          );
          loadAll();
        })
        .catch((err) =>
          setError(err instanceof Error ? err.message : "خطا در تأیید پرداخت")
        );
    }
  }, [loadAll]);

  const handleToggleTier = async (next: "economic" | "strong") => {
    if (!dashboard || switchingTier) return;
    setSwitchingTier(true);
    setError(null);
    setNotice(null);
    try {
      await switchCustomerModelTier(next);
      setNotice(
        next === "strong"
          ? "حالت پردازش روی «قوی‌ترین مدل (Claude-Sonnet-5.5)» فعال شد."
          : "حالت پردازش روی «اقتصادی سریع (GPT-6-Luna / Flash-lite)» فعال شد."
      );
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در تغییر مدل");
    } finally {
      setSwitchingTier(false);
    }
  };

  const handleBuyItem = async (item: CatalogSKUOut) => {
    if (!getStoredToken()) {
      setError("برای خرید پلن یا شارژ توکن ابتدا وارد حساب کاربری خود شوید.");
      return;
    }
    setBuyingSku(item.sku);
    setError(null);
    setNotice(null);
    try {
      const res = await createBillingCheckout({
        skus: [item.sku],
        model_tier:
          dashboard?.active_plan.model_tier === "strong" ? "strong" : "economic",
        currency: "IRR",
        gateway: "zarinpal",
      });
      if (res.gateway === "sandbox") {
        const verified = await verifyBillingPayment(res.authority);
        setNotice(
          `سفارش «${item.title_fa}» با موفقیت تکمیل شد (کد پیگیری: ${verified.ref_id}) و +${(
            item.tokens_granted || 0
          ).toLocaleString("fa-IR")} توکن به کیف‌پول شما اضافه شد!`
        );
        await loadAll();
      } else {
        window.location.href = res.payment_url;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در شروع پرداخت");
    } finally {
      setBuyingSku(null);
    }
  };

  const subscriptionPlans =
    catalog?.items.filter((i) => i.layer === "subscription") ?? [];
  const topupPacks =
    catalog?.items.filter((i) => i.layer === "token_topup") ?? [];
  const activeTier =
    dashboard?.active_plan.model_tier === "strong" ? "strong" : "economic";

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#08060c] pb-28 text-[#f9f7fa]">
      <Navbar />
      <PreplyAppNav active="billing" />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        {notice && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
            <XCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. Live Wallet & Universal Model Switcher Hero */}
        <section className="rounded-[28px] border border-purple-400/20 bg-gradient-to-l from-[#170f29] via-[#0f0f12] to-[#0f0f12] p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-500/15 text-amber-300 shadow-[0_0_28px_rgba(251,191,36,0.18)]">
                <Wallet className="h-7 w-7" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#e2b6ff]">
                  سیستم یکپارچه کیف‌پول توکن ولوآ
                </span>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                  <span className="tabular-nums text-2xl font-black text-white sm:text-3xl">
                    {dashboard
                      ? (dashboard.wallet?.token_balance ?? 0).toLocaleString(
                          "fa-IR"
                        )
                      : "—"}
                  </span>
                  <span className="text-xs font-bold text-amber-300">
                    توکن ولوآ موجود
                  </span>
                  <span className="text-[11px] text-[#8a8298]">
                    (هر ۱ توکن = ۱۰۰ تومان)
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#9e93a8]">
                  با خرید هر پلن، هر ۴ ماژول باز است و هر لحظه می‌توانید بین مدل
                  اقتصادی و قوی‌ترین مدل آروان‌کلاد سوییچ کنید.
                </p>
              </div>
            </div>

            {dashboard ? (
              <div className="flex flex-col items-stretch gap-2 sm:items-end">
                <span className="text-[11px] font-bold text-[#9e93a8]">
                  موتور فعال فعلی شما:
                </span>
                <div className="inline-flex items-center rounded-2xl border border-white/[0.1] bg-[#07050c] p-1 text-xs font-extrabold">
                  <button
                    type="button"
                    disabled={switchingTier}
                    onClick={() => handleToggleTier("economic")}
                    className={`rounded-xl px-4 py-2 transition ${
                      activeTier === "economic"
                        ? "bg-emerald-500/25 text-emerald-200 shadow-[inset_0_0_0_1px_rgba(52,211,153,0.45)]"
                        : "text-[#8a8298] hover:text-white"
                    }`}
                  >
                    اقتصادی سریع
                  </button>
                  <button
                    type="button"
                    disabled={switchingTier}
                    onClick={() => handleToggleTier("strong")}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 transition ${
                      activeTier === "strong"
                        ? "bg-purple-500/30 text-[#e2b6ff] shadow-[inset_0_0_0_1px_rgba(192,132,252,0.45)]"
                        : "text-[#8a8298] hover:text-white"
                    }`}
                  >
                    <Zap className="h-3.5 w-3.5" />
                    قوی‌ترین مدل (Claude 5.5)
                  </button>
                </div>
              </div>
            ) : (
              <Link
                href="/login"
                className="veloa-btn-glow inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-xs font-extrabold text-white"
              >
                ورود برای مشاهده کیف‌پول (۱۲۰ توکن هدیه)
              </Link>
            )}
          </div>
        </section>

        {/* 2. Monthly All-Access Plans */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h1 className="text-xl font-black text-white sm:text-2xl">
                پلن‌های اشتراک ماهانه (هر ۴ ماژول باز + سوییچ آزاد مدل)
              </h1>
              <p className="mt-1 text-xs text-[#9e93a8]">
                در همه پلن‌ها به تمام ۴ ماژول Preply و هر دو حالت اقتصادی و قوی
                دسترسی کامل دارید؛ تفاوت فقط در حجم توکن ماهانه است.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-3 py-1 text-[11px] font-bold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              تأیید و شارژ آنی کیف‌پول
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {subscriptionPlans.map((plan) => {
              const isPopular = plan.sku === "sub_pro";
              return (
                <div
                  key={plan.sku}
                  className={`relative flex flex-col justify-between rounded-[26px] border p-6 transition ${
                    isPopular
                      ? "border-purple-400/55 bg-gradient-to-b from-[#1e1236] via-[#120d1e] to-[#0d0a14] shadow-[0_0_48px_rgba(168,85,247,0.18)]"
                      : "border-white/[0.08] bg-[#0f0f12] hover:border-purple-400/35"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-black text-white">
                        {plan.title_fa}
                      </h2>
                      {plan.badge_fa && (
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
                            isPopular
                              ? "border-purple-400/50 bg-purple-500/25 text-[#f0d8ff]"
                              : "border-white/[0.12] bg-white/[0.05] text-[#c7bdd2]"
                          }`}
                        >
                          {plan.badge_fa}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-baseline gap-1.5">
                      <span className="tabular-nums text-3xl font-black text-white">
                        {plan.price_toman.toLocaleString("fa-IR")}
                      </span>
                      <span className="text-xs font-bold text-[#9e93a8]">
                        تومان / ماه
                      </span>
                    </div>

                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/12 px-3 py-1.5 text-xs font-extrabold text-amber-200">
                      <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                      <span className="tabular-nums">
                        {(plan.tokens_granted || 0).toLocaleString("fa-IR")}{" "}
                        توکن داخلی ولوآ
                      </span>
                    </div>

                    <p className="mt-3 text-xs leading-6 text-[#b7aac6]">
                      {plan.description_fa}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-white/[0.07] pt-4 text-xs text-[#d2cbd8]">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        دسترسی کامل به هر ۴ ماژول Preply
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        سوییچ آزاد اقتصادی ↔ قوی (Claude 5.5)
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        نمایش شفاف توکن مصرفی در هر درخواست
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    disabled={buyingSku !== null}
                    onClick={() => handleBuyItem(plan)}
                    className={`mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-xs font-extrabold transition ${
                      isPopular
                        ? "veloa-btn-glow text-white"
                        : "border border-purple-400/35 bg-purple-500/15 text-white hover:bg-purple-500/25"
                    }`}
                  >
                    <CreditCard className="h-4 w-4" />
                    {buyingSku === plan.sku
                      ? "در حال اتصال به درگاه..."
                      : "انتخاب و پرداخت آنی"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. No-Expiry Token Top-Up Packs */}
        <section className="space-y-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-black text-white">
              <Coins className="h-5 w-5 text-amber-300" />
              بسته‌های شارژ اضافه توکن (Top-Up • بدون تاریخ انقضا)
            </h2>
            <p className="mt-1 text-xs text-[#9e93a8]">
              اگر وسط ماه به توکن بیشتری برای مدل قوی یا همیار صوتی نیاز داشتید،
              هر زمان با یک کلیک کیف‌پول خود را شارژ کنید.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {topupPacks.map((pack) => (
              <div
                key={pack.sku}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0f0f12] p-5 transition hover:border-amber-400/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-white">
                      {pack.title_fa}
                    </span>
                    {pack.badge_fa && (
                      <span className="rounded-full border border-amber-400/30 bg-amber-500/12 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                        {pack.badge_fa}
                      </span>
                    )}
                  </div>
                  <div className="tabular-nums mt-3 text-2xl font-black text-white">
                    {pack.price_toman.toLocaleString("fa-IR")}{" "}
                    <span className="text-xs font-bold text-[#8a8298]">
                      تومان
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-[#9e93a8]">
                    {pack.description_fa}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={buyingSku !== null}
                  onClick={() => handleBuyItem(pack)}
                  className="mt-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/12 text-xs font-extrabold text-amber-200 transition hover:bg-amber-500/20"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {buyingSku === pack.sku ? "در حال شارژ..." : "شارژ فوری توکن"}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Transparent Per-Action Token Consumption Guide */}
        <section className="rounded-[24px] border border-white/[0.08] bg-[#0f0f12] p-5 sm:p-6">
          <h3 className="text-sm font-black text-white">
            جدول شفاف مصرف تقریبی توکن در هر عملیات
          </h3>
          <p className="mt-1 text-xs text-[#8a8298]">
            توکن دقیق بر اساس مصرف واقعی مدل محاسبه و از کیف‌پول شما کسر می‌شود
            و جزئیاتش در داشبورد ثبت می‌گردد.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="border-b border-white/[0.07] text-[#9e93a8]">
                <tr>
                  <th className="py-2.5 pr-2 font-bold">نوع عملیات</th>
                  <th className="py-2.5 font-bold text-emerald-300">
                    حالت اقتصادی (سریع)
                  </th>
                  <th className="py-2.5 pl-2 font-bold text-[#e2b6ff]">
                    حالت قوی (Claude-Sonnet-5.5)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {TOKEN_COST_GUIDE.map((row) => (
                  <tr key={row.task}>
                    <td className="py-2.5 pr-2 font-bold text-white">
                      {row.task}
                    </td>
                    <td className="py-2.5 font-bold text-emerald-200">
                      {row.econ}
                    </td>
                    <td className="py-2.5 pl-2 font-bold text-[#e2b6ff]">
                      {row.strong}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
