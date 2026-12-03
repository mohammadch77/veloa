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
  one_time: { text: "تک‌خرید راه‌اندازی", cls: "border-purple-400/35 bg-purple-500/20 text-[#e2b6ff]" },
  monthly: { text: "اشتراک ماهانه", cls: "border-emerald-400/35 bg-emerald-500/20 text-emerald-300" },
  metered_pack: { text: "بسته ساعتی (Whisper)", cls: "border-rose-400/35 bg-rose-500/20 text-rose-300" },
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
    } catch {}
  };

  useEffect(() => {
    loadAll(tier);
  }, [tier]);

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
    <div className="min-h-screen bg-[#08060c] pb-28 text-[#f9f7fa]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <PreplyAppNav active="billing" />

        {notice && (
          <div className="mb-5 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-200">
            {notice}
          </div>
        )}
        {error && (
          <div className="mb-5 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
            {error}
          </div>
        )}

        {/* QuotaMeter */}
        <section className="veloa-card rounded-[26px] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-base font-extrabold text-white">
            <Gauge className="h-5 w-5 text-[#d7b8ff]" />
            وضعیت زنده سهمیه‌ها و ماژول‌های فعال شما (QuotaMeter)
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {entitlements.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-dashed border-purple-300/20 bg-[#0b0813]/70 p-4 text-center text-xs text-[#9e93a8]">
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
                  <div
                    key={`${e.module_code}-${idx}`}
                    className="rounded-2xl border border-purple-300/15 bg-[#0b0813]/85 p-3.5"
                  >
                    <div className="text-xs font-extrabold text-white">
                      {MODULE_NAMES_FA[e.module_code] || e.module_code}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-[#aea4b4]">
                      <span>{e.billing_cycle}</span>
                      <span className="tabular-nums font-bold text-[#e2b6ff]">{unitVal}</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-l from-[#a855f7] to-emerald-400"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Modular Cart */}
        <section className="veloa-card mt-6 rounded-[26px] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-lg font-extrabold text-white">
                سبد خرید ماژولار (یک‌باره • ماهانه • بسته ساعتی)
              </h1>
              <p className="mt-1 text-xs text-[#aea4b4]">
                فقط ماژول‌هایی که الان نیاز دارید را روشن کنید و سطح کیفیت هوش مصنوعی را انتخاب نمایید.
              </p>
            </div>

            <div className="veloa-glass inline-flex rounded-full p-1 text-xs font-extrabold">
              <button
                type="button"
                onClick={() => setTier("economic")}
                className={`rounded-full px-4 py-2 transition ${
                  tier === "economic" ? "bg-white/15 text-white" : "text-[#aea4b4]"
                }`}
              >
                تیِر اقتصادی
              </button>
              <button
                type="button"
                onClick={() => setTier("strong")}
                className={`rounded-full px-4 py-2 transition ${
                  tier === "strong" ? "veloa-btn-glow text-white" : "text-[#aea4b4]"
                }`}
              >
                تیِر قوی (Sonnet / Pro)
              </button>
            </div>
          </div>

          {catalog?.eligible_for_72h_mod1_bonus && (
            <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-amber-400/35 bg-amber-500/15 p-3.5 text-xs font-bold text-amber-200">
              <Gift className="h-5 w-5 shrink-0 text-amber-300" />
              <span>{catalog.bonus_message_fa}</span>
            </div>
          )}

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {catalog?.items.map((item) => {
              const checked = selectedSkus.includes(item.sku);
              const badge = LAYER_LABELS[item.layer];
              return (
                <button
                  key={item.sku}
                  type="button"
                  onClick={() => toggleSku(item.sku)}
                  className={`flex flex-col justify-between rounded-[24px] border p-4.5 text-right transition ${
                    checked
                      ? "veloa-beam-border border-purple-400/60 bg-purple-500/15 shadow-[0_0_32px_rgba(168,85,247,0.2)]"
                      : "border-purple-300/12 bg-[#0b0813]/85 hover:border-purple-400/35"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${badge.cls}`}>
                        {badge.text}
                      </span>
                      {checked && <CheckCircle2 className="h-5 w-5 text-[#e2b6ff]" />}
                    </div>
                    <div className="mt-2.5 text-sm font-extrabold text-white">{item.title_fa}</div>
                    <p className="mt-1 text-xs leading-5 text-[#d2cbd8]">{item.description_fa}</p>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between border-t border-purple-300/12 pt-2.5">
                    <span className="tabular-nums text-base font-extrabold text-[#e2b6ff]">
                      {item.price_toman.toLocaleString("fa-IR")} تومان
                    </span>
                    <span className="tabular-nums text-xs font-bold text-[#9e93a8]">
                      معادل دلاری: ${item.price_usd}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="veloa-glass mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
            <div>
              <div className="text-xs text-[#d2cbd8]">جمع سبد انتخابی ({selectedSkus.length} مورد)</div>
              <div className="tabular-nums mt-1 text-2xl font-extrabold text-amber-300">
                {totalToman.toLocaleString("fa-IR")} تومان
              </div>
            </div>
            <button
              type="button"
              disabled={loading || selectedSkus.length === 0}
              onClick={handleCheckout}
              className="veloa-btn-glow inline-flex h-12 items-center gap-2 rounded-full px-7 text-sm font-extrabold text-white disabled:opacity-50"
            >
              <CreditCard className="h-4 w-4" />
              {loading ? "در حال اتصال به درگاه..." : "پرداخت و فعال‌سازی آنی"}
              <Sparkles className="h-4 w-4" />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
