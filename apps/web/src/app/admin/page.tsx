"use client";

import { useState } from "react";
import { BarChart3, KeyRound, TrendingUp } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { getAdminUsageSummary, type AdminUsageSummaryOut } from "@/lib/api";

export default function AdminCostLedgerPage() {
  const [adminKey, setAdminKey] = useState("veloa-dev-admin-key");
  const [summary, setSummary] = useState<AdminUsageSummaryOut | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLoad = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await getAdminUsageSummary(adminKey);
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "کلید ادمین نامعتبر است");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08060c] text-[#f9f7fa]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="h-6 w-6 text-[#d7b8ff]" />
          <h1 className="veloa-gradient-text text-xl font-extrabold">
            پنل مدیریت Veloa — گزارش درآمد و هزینه واقعی مدل‌های آروان‌کلاد
          </h1>
        </div>

        <form onSubmit={handleLoad} className="veloa-card mt-5 flex flex-wrap gap-3 rounded-2xl p-4">
          <div className="relative flex-1">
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
            {loading ? "بارگذاری..." : "مشاهده گزارش زنده"}
          </button>
        </form>

        {error && (
          <div className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
            {error}
          </div>
        )}

        {summary && (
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
                      <td colSpan={6} className="px-4 py-6 text-center text-[#9e93a8]">
                        هنوز مصرف مدلی ثبت نشده است.
                      </td>
                    </tr>
                  ) : (
                    summary.breakdown_by_model.map((row) => (
                      <tr key={row.arvan_model_id} className="border-t border-purple-300/10">
                        <td className="px-4 py-3 font-mono font-bold text-white">
                          {row.arvan_model_id}
                        </td>
                        <td className="tabular-nums px-4 py-3 text-[#d2cbd8]">{row.calls_count}</td>
                        <td className="tabular-nums px-4 py-3 text-[#d2cbd8]">{row.total_input_tokens.toLocaleString()}</td>
                        <td className="tabular-nums px-4 py-3 text-[#d2cbd8]">{row.total_output_tokens.toLocaleString()}</td>
                        <td className="tabular-nums px-4 py-3 text-[#d2cbd8]">{row.total_audio_seconds}</td>
                        <td className="tabular-nums px-4 py-3 font-extrabold text-rose-300">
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
      </main>
    </div>
  );
}
