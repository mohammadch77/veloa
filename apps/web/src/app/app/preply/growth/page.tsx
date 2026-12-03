"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Chrome, Megaphone, ShieldAlert, Star, XCircle } from "lucide-react";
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
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <PreplyAppNav active="growth" />

        {/* Super Tutor 90-Day Tracker */}
        <section className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-amber-500" />
                <h1 className="text-lg font-extrabold text-slate-900">
                  ردیاب زنده مسیر نشان Super Tutor (بازه ۹۰ روزه)
                </h1>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                ارزیابی Preply اول هر ماه میلادی بر اساس آمار ۹۰ روز گذشته انجام می‌شود.
              </p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-2.5 text-center">
              <div className="tabular-nums text-2xl font-extrabold text-amber-700">
                {status?.overall_readiness_pct ?? 0}٪
              </div>
              <div className="text-[11px] font-bold text-amber-800">آمادگی فعلی</div>
            </div>
          </div>

          <form onSubmit={handleSaveMetrics} className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-5">
            <label className="text-xs font-bold text-slate-700">
              کلاس ۹۰ روزه
              <input
                type="number"
                value={lessons90d}
                onChange={(e) => setLessons90d(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
              />
            </label>
            <label className="text-xs font-bold text-slate-700">
              امتیاز (۰–۵)
              <input
                type="number"
                step="0.1"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
              />
            </label>
            <label className="text-xs font-bold text-slate-700">
              تبدیل Trial (%)
              <input
                type="number"
                value={convPct}
                onChange={(e) => setConvPct(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
              />
            </label>
            <label className="text-xs font-bold text-slate-700">
              پاسخ ۲۴h (%)
              <input
                type="number"
                value={respPct}
                onChange={(e) => setRespPct(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
              />
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={saving}
                className="h-9 w-full rounded-lg bg-amber-600 text-xs font-extrabold text-white hover:bg-amber-700"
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
                    className={`rounded-xl border p-3.5 ${
                      c.met ? "border-emerald-200 bg-emerald-50/40" : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">{c.label_fa}</span>
                      {c.met ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-amber-500" />
                      )}
                    </div>
                    <div className="tabular-nums mt-1.5 text-lg font-extrabold text-slate-900">
                      {c.current_value}
                    </div>
                    <div className="text-[11px] text-slate-500">هدف: {c.target_label}</div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 text-xs leading-6 text-indigo-950">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
                <div>
                  <strong>محافظ آمار کنسلی:</strong> {status.cancellation_guard_tip}
                </div>
              </div>
            </>
          )}
        </section>

        {/* Weekly External Funnel Content */}
        {funnel && (
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <Megaphone className="h-5 w-5 text-indigo-600" />
              موتور جذب شاگرد از بیرون Preply (۳ ایده محتوای این هفته)
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {funnel.weekly_ideas.map((idea) => (
                <div key={idea.platform} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">
                    {idea.platform}
                  </span>
                  <h4 className="mt-2.5 text-sm font-extrabold text-slate-900">{idea.hook}</h4>
                  <p className="mt-2 whitespace-pre-line text-xs leading-6 text-slate-600">
                    {idea.script}
                  </p>
                  <div className="mt-3 rounded-lg bg-white p-2 text-[11px] font-bold text-emerald-700">
                    CTA: {idea.cta}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Chrome Extension Manual Install Guide */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white">
          <div className="flex items-center gap-2.5 text-base font-extrabold text-amber-200">
            <Chrome className="h-5 w-5" />
            نصب دستی افزونه مرورگر Veloa Copilot (نسخه ۱ — سایدبار ایمن کنار Preply)
          </div>
          <ol className="mt-3 space-y-1.5 text-xs leading-6 text-slate-200">
            <li>۱. فایل زیپ افزونه `veloa-copilot-extension.zip` را اکسترکت کنید.</li>
            <li>۲. در مرورگر کروم آدرس <code className="rounded bg-slate-800 px-1.5 py-0.5">chrome://extensions</code> را باز کنید.</li>
            <li>۳. گزینه <strong>Developer mode</strong> را در گوشه بالا فعال کنید و دکمه <strong>Load unpacked</strong> را بزنید.</li>
            <li>۴. پوشه اکسترکت‌شده را انتخاب کنید؛ از این لحظه کنار چت و پروفایل Preply به‌صورت «فقط خواندنی» فعال است.</li>
          </ol>
        </section>
      </main>
    </div>
  );
}
