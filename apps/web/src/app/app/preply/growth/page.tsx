"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Chrome, Download, Megaphone, ShieldAlert, Star, XCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { PreplyAppNav } from "@/components/preply/PreplyAppNav";
import {
  getSuperTutorStatus,
  getWeeklyFunnel,
  updateSuperTutorStatus,
  type ExternalFunnelResponse,
  type SuperTutorStatusOut,
} from "@/lib/api";

export default function PreplyGrowthPage() {
  const [status, setStatus] = useState<SuperTutorStatusOut | null>(null);
  const [funnel, setFunnel] = useState<ExternalFunnelResponse | null>(null);
  const [lessons90d, setLessons90d] = useState(12);
  const [rating, setRating] = useState(4.9);
  const [convPct, setConvPct] = useState(55);
  const [respPct, setRespPct] = useState(92);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSuperTutorStatus()
      .then((res) => {
        setStatus(res);
        setLessons90d(res.raw_metrics.lessons_90d ?? 0);
        setRating(res.raw_metrics.avg_rating ?? 5.0);
        setConvPct(res.raw_metrics.trial_conversion_pct ?? 0);
        setRespPct(res.raw_metrics.response_24h_pct ?? 100);
      })
      .catch(() => {});
    getWeeklyFunnel().then(setFunnel).catch(() => {});
  }, []);

  const handleSaveMetrics = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateSuperTutorStatus({
        lessons_90d: lessons90d,
        avg_rating: rating,
        trial_conversion_pct: convPct,
        response_24h_pct: respPct,
        followup_24h_pct: 90,
        classroom_usage_pct: 95,
        unexcused_absences: 0,
        trial_cancel_pct: 0,
        regular_cancel_pct: 5,
      });
      setStatus(updated);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08060c] pb-28 text-[#f9f7fa]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <PreplyAppNav active="growth" />

        {/* Super Tutor Tracker */}
        <section className="veloa-card rounded-[26px] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-amber-400" />
                <h1 className="text-lg font-extrabold text-white">
                  ردیاب زنده مسیر نشان Super Tutor (بازه ۹۰ روزه)
                </h1>
              </div>
              <p className="mt-1 text-xs text-[#aea4b4]">
                ارزیابی Preply اول هر ماه میلادی بر اساس آمار ۹۰ روز گذشته انجام می‌شود.
              </p>
            </div>
            <div className="rounded-2xl border border-amber-400/35 bg-amber-500/15 px-5 py-2.5 text-center">
              <div className="tabular-nums text-2xl font-extrabold text-amber-300">
                {status?.overall_readiness_pct ?? 0}٪
              </div>
              <div className="text-[11px] font-bold text-amber-200/80">آمادگی فعلی</div>
            </div>
          </div>

          <form
            onSubmit={handleSaveMetrics}
            className="mt-4 grid gap-3 rounded-2xl border border-purple-300/12 bg-[#0b0813]/85 p-4 sm:grid-cols-5"
          >
            <label className="text-xs font-bold text-[#d2cbd8]">
              کلاس ۹۰ روزه
              <input
                type="number"
                value={lessons90d}
                onChange={(e) => setLessons90d(Number(e.target.value))}
                className="veloa-input mt-1 h-9 w-full rounded-lg px-2.5 text-sm"
              />
            </label>
            <label className="text-xs font-bold text-[#d2cbd8]">
              امتیاز (۰–۵)
              <input
                type="number"
                step="0.1"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="veloa-input mt-1 h-9 w-full rounded-lg px-2.5 text-sm"
              />
            </label>
            <label className="text-xs font-bold text-[#d2cbd8]">
              تبدیل Trial (%)
              <input
                type="number"
                value={convPct}
                onChange={(e) => setConvPct(Number(e.target.value))}
                className="veloa-input mt-1 h-9 w-full rounded-lg px-2.5 text-sm"
              />
            </label>
            <label className="text-xs font-bold text-[#d2cbd8]">
              پاسخ ۲۴h (%)
              <input
                type="number"
                value={respPct}
                onChange={(e) => setRespPct(Number(e.target.value))}
                className="veloa-input mt-1 h-9 w-full rounded-lg px-2.5 text-sm"
              />
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={saving}
                className="h-9 w-full rounded-full bg-amber-500 text-xs font-extrabold text-slate-950 hover:bg-amber-400"
              >
                {saving ? "ذخیره..." : "بروزرسانی آمار"}
              </button>
            </div>
          </form>

          {status && (
            <>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {status.criteria.map((c) => (
                  <div
                    key={c.key}
                    className={`rounded-2xl border p-3.5 ${
                      c.met
                        ? "border-emerald-400/30 bg-emerald-500/10"
                        : "border-purple-300/12 bg-[#0b0813]/80"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#e2d9ec]">{c.label_fa}</span>
                      {c.met ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <XCircle className="h-4 w-4 text-amber-400" />
                      )}
                    </div>
                    <div className="tabular-nums mt-1.5 text-lg font-extrabold text-white">
                      {c.current_value}
                    </div>
                    <div className="text-[11px] text-[#9e93a8]">هدف: {c.target_label}</div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-purple-400/25 bg-purple-500/12 p-4 text-xs leading-6 text-[#e8d5ff]">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#d7b8ff]" />
                <div>
                  <strong>محافظ آمار کنسلی:</strong> {status.cancellation_guard_tip}
                </div>
              </div>
            </>
          )}
        </section>

        {/* Weekly External Funnel */}
        {funnel && (
          <section className="veloa-card mt-6 rounded-[26px] p-5 sm:p-6">
            <div className="flex items-center gap-2 text-base font-extrabold text-white">
              <Megaphone className="h-5 w-5 text-[#d7b8ff]" />
              موتور جذب شاگرد از بیرون Preply (۳ ایده محتوای این هفته)
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {funnel.weekly_ideas.map((idea) => (
                <div
                  key={idea.platform}
                  className="rounded-2xl border border-purple-300/15 bg-[#0b0813]/85 p-4"
                >
                  <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-2.5 py-0.5 text-[11px] font-bold text-[#e2b6ff]">
                    {idea.platform}
                  </span>
                  <h4 className="mt-2.5 text-sm font-extrabold text-white">{idea.hook}</h4>
                  <p className="mt-2 whitespace-pre-line text-xs leading-6 text-[#d2cbd8]">
                    {idea.script}
                  </p>
                  <div className="mt-3 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-2 text-[11px] font-bold text-emerald-300">
                    CTA: {idea.cta}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Chrome Extension Download & Install Card */}
        <section className="veloa-beam-border veloa-glass mt-6 rounded-[26px] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-base font-extrabold text-white">
              <Chrome className="h-5 w-5 text-[#d7b8ff]" />
              نصب دستی افزونه مرورگر Veloa Copilot (نسخه `0.2.0` + کلاس زنده Dark Glass)
            </div>
            <a
              href="/downloads/veloa-copilot-extension.zip"
              className="veloa-btn-glow inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-extrabold text-white"
            >
              <Download className="h-4 w-4" />
              دانلود فایل زیپ افزونه
            </a>
          </div>
          <ol className="mt-4 space-y-1.5 text-xs leading-6 text-[#d2cbd8]">
            <li>۱. فایل زیپ `veloa-copilot-extension.zip` را اکسترکت کنید.</li>
            <li>
              ۲. در مرورگر کروم آدرس{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#e2b6ff]">chrome://extensions</code>{" "}
              را باز کنید.
            </li>
            <li>۳. گزینه <strong className="text-white">Developer mode</strong> را فعال و دکمه <strong className="text-white">Load unpacked</strong> را بزنید.</li>
            <li>۴. پوشه اکسترکت‌شده را انتخاب کنید؛ سایدبار ایمن و کلاس زنده آماده است.</li>
          </ol>
        </section>
      </main>
    </div>
  );
}
