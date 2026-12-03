"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, Gauge, Gift, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { PreplyAppNav } from "@/components/preply/PreplyAppNav";
import {
  createBillingCheckout,
  getBillingCatalog,
  getEntitlements,
  verifyBillingPayment,
  type CatalogResponse,
  type EntitlementOut,
} from "@/lib/api";

const MODULE_NAMES_FA: Record<string, string> = {
  mod_1_profile: "ماژول ۱: پروفایل و ویدیو",
  mod_2_chat: "ماژول ۲: پاسخ‌ساز چت و تلگرام",
  mod_3_crm: "ماژول ۳: Trial و CRM",
  mod_4_live_audio: "ماژول ۴: دستیار زنده کلاس",
};

const LAYER_LABELS: Record<string, { text: string; cls: string }> = {
  one_time: { text: "تک‌خرید راه‌اندازی", cls: "bg-indigo-100 text-indigo-800" },
  monthly: { text: "اشتراک ماهانه", cls: "bg-emerald-100 text-emerald-800" },
  metered_pack: { text: "بسته ساعتی (Whisper)", cls: "bg-rose-100 text-rose-800" },
};

export default function PreplyBillingPage() {
  const [tier, setTier] = useState<"economic" | "strong">("economic");
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [entitlements, setEntitlements] = useState<EntitlementOut[]>([]);
  const [selectedSkus, setSelectedSkus] = useState<string[]>(["bundle_2_3_monthly"]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = async (selectedTier: "economic" | "strong") => {
    try {
      const [cat, ents] = await Promise.all([
        getBillingCatalog(selectedTier),
        getEntitlements("preply_tutor"),
      ]);
      setCatalog(cat);
      setEntitlements(ents);
    } catch {
      // User not signed in yet
    }
  };

  useEffect(() => {
    loadAll(tier);
  }, [tier]);

  // Handle gateway callback verification (?verify=1&Authority=...)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const authority = params.get("Authority");
    if (params.get("verify") === "1" && authority) {
      verifyBillingPayment(authority)
        .then((res) => {
          setNotice(
            res.bonus_mod1_unlocked
              ? `✅ پرداخت تایید شد (کد پیگیری: ${res.ref_id}) و هدیه ۷۲ ساعته ماژول ۱ به‌صورت رایگان باز شد!`
              : `✅ پرداخت با موفقیت تایید شد (کد پیگیری: ${res.ref_id}). سهمیه ماژول‌ها فعال است.`
          );
          loadAll(tier);
        })
        .catch((err) => setError(err instanceof Error ? err.message : "خطا در تایید پرداخت"));
    }
  }, [tier]);

  const toggleSku = (sku: string) => {
    setSelectedSkus((prev) =>
      prev.includes(sku) ? prev.filter((s) => s !== sku) : [...prev, sku]
    );
  };

  const totalToman =
    catalog?.items
      .filter((i) => selectedSkus.includes(i.sku))
      .reduce((acc, item) => {
        const qualifiesBonus =
          catalog.eligible_for_72h_mod1_bonus &&
          (selectedSkus.includes("bundle_2_3_monthly") ||
            (selectedSkus.includes("mod_2_monthly") && selectedSkus.includes("mod_3_monthly")));
        if (item.sku === "mod_1_launch" && qualifiesBonus) return acc;
        return acc + item.price_toman;
      }, 0) ?? 0;

  const handleCheckout = async () => {
    if (selectedSkus.length === 0) return;
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const res = await createBillingCheckout({
        skus: selectedSkus,
        model_tier: tier,
        currency: "IRR",
        gateway: "zarinpal",
      });
      if (res.gateway === "sandbox") {
        // Instant local sandbox verification for smooth MVP testing
        const verified = await verifyBillingPayment(res.authority);
        setNotice(
          verified.bonus_mod1_unlocked
            ? `✅ پرداخت آزمایشی موفق بود (${verified.ref_id}) — کل ماژول ۱ با هدیه ۷۲ ساعته رایگان باز شد!`
            : `✅ پرداخت آزمایشی موفق بود (${verified.ref_id}) — ماژول‌های انتخابی فعال شدند.`
        );
        await loadAll(tier);
      } else {
        window.location.href = res.payment_url;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "ابتدا از بخش پروفایل وارد حساب خود شوید.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <PreplyAppNav active="billing" />

        {notice && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
            {notice}
          </div>
        )}
        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
            {error}
          </div>
        )}

        {/* QuotaMeter Section */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Gauge className="h-5 w-5 text-indigo-600" />
            وضعیت زنده سهمیه‌ها و ماژول‌های فعال شما (QuotaMeter)
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {entitlements.length === 0 ? (
              <div className="col-span-full rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
                برای مشاهده سهمیه زنده، ابتدا از تب «پروفایل» با شماره موبایل وارد شوید.
              </div>
            ) : (
              entitlements.map((e, idx) => {
                const pct = e.quota_total > 0 ? Math.round((e.quota_remaining / e.quota_total) * 100) : 0;
                const unitVal =
                  e.quota_unit === "seconds"
                    ? `${Math.floor(e.quota_remaining / 60)} دقیقه`
                    : `${e.quota_remaining} از ${e.quota_total}`;
                return (
                  <div key={`${e.module_code}-${idx}`} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="text-xs font-extrabold text-slate-900">
                      {MODULE_NAMES_FA[e.module_code] || e.module_code}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                      <span>{e.billing_cycle}</span>
                      <span className="tabular-nums font-bold text-indigo-700">{unitVal}</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-l from-indigo-600 to-emerald-500"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Tier Selector + 72h Bonus Banner */}
        <section className="mt-6 rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                سبد خرید ماژولار (یک‌باره • ماهانه • بسته ساعتی)
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                فقط ماژول‌هایی که الان نیاز دارید را روشن کنید و سطح کیفیت هوش مصنوعی را انتخاب نمایید.
              </p>
            </div>

            {/* Economic vs Strong Model Tier Toggle */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-extrabold">
              <button
                type="button"
                onClick={() => setTier("economic")}
                className={`rounded-lg px-3.5 py-2 transition ${
                  tier === "economic" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-600"
                }`}
              >
                تیِر اقتصادی (سریع و به‌صرفه)
              </button>
              <button
                type="button"
                onClick={() => setTier("strong")}
                className={`rounded-lg px-3.5 py-2 transition ${
                  tier === "strong" ? "bg-indigo-600 text-white shadow-xs" : "text-slate-600"
                }`}
              >
                تیِر قوی (Claude Sonnet / Pro)
              </button>
            </div>
          </div>

          {catalog?.eligible_for_72h_mod1_bonus && (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-bold text-amber-900">
              <Gift className="h-5 w-5 shrink-0 text-amber-600" />
              <span>{catalog.bonus_message_fa}</span>
            </div>
          )}

          {/* Modular SKU Cards */}
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {catalog?.items.map((item) => {
              const checked = selectedSkus.includes(item.sku);
              const badge = LAYER_LABELS[item.layer];
              return (
                <button
                  key={item.sku}
                  type="button"
                  onClick={() => toggleSku(item.sku)}
                  className={`flex flex-col justify-between rounded-2xl border-2 p-4 text-right transition ${
                    checked
                      ? "border-indigo-600 bg-indigo-50/40 shadow-xs"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${badge.cls}`}>
                        {badge.text}
                      </span>
                      {checked && <CheckCircle2 className="h-5 w-5 text-indigo-600" />}
                    </div>
                    <div className="mt-2.5 text-sm font-extrabold text-slate-900">{item.title_fa}</div>
                    <p className="mt-1 text-xs leading-5 text-slate-600">{item.description_fa}</p>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between border-t border-slate-100 pt-2.5">
                    <span className="tabular-nums text-base font-extrabold text-indigo-700">
                      {item.price_toman.toLocaleString("fa-IR")} تومان
                    </span>
                    <span className="tabular-nums text-xs font-bold text-slate-400">
                      معادل دلاری: ${item.price_usd}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Checkout Sticky Footer */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-900 p-5 text-white">
            <div>
              <div className="text-xs text-slate-300">جمع سبد انتخابی ({selectedSkus.length} مورد)</div>
              <div className="tabular-nums mt-1 text-2xl font-extrabold text-amber-300">
                {totalToman.toLocaleString("fa-IR")} تومان
              </div>
            </div>
            <button
              type="button"
              disabled={loading || selectedSkus.length === 0}
              onClick={handleCheckout}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-indigo-500 px-6 text-sm font-extrabold text-white shadow-md transition hover:bg-indigo-400 disabled:opacity-50"
            >
              <CreditCard className="h-4 w-4" />
              {loading ? "در حال اتصال به درگاه..." : "پرداخت و فعال‌سازی آنی ماژول‌ها"}
              <Sparkles className="h-4 w-4" />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
