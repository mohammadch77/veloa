"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  Copy,
  DollarSign,
  Lock,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";
import type { ProfileDraftOut } from "@/lib/api";
import { TeleprompterHUD } from "@/components/preply/TeleprompterHUD";

interface ProfileAuditLockCardProps {
  draft: ProfileDraftOut;
  onUnlockClick: () => Promise<void>;
  unlocking: boolean;
}

export function ProfileAuditLockCard({
  draft,
  onUnlockClick,
  unlocking,
}: ProfileAuditLockCardProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showTeleprompter, setShowTeleprompter] = useState(false);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Score & Policy Shield Summary */}
      <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700">
                نیچ پیشنهادی: {draft.niche_title}
              </span>
              {draft.policy_check_passed ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  تاییدشده توسط سپر قوانین Preply
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  پاکسازی خودکار انجام شد
                </span>
              )}
            </div>
            <h2 className="mt-3 text-lg font-extrabold text-slate-900">
              نتیجه تحلیل بازار و استراتژی ورود شما
            </h2>
            <p className="mt-1 text-sm text-slate-600">{draft.unfair_advantage}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center">
              <div className="tabular-nums text-xl font-extrabold text-amber-800">
                {draft.audit_score} <span className="text-xs font-bold">➔ ۹۰</span>
              </div>
              <div className="text-[11px] font-bold text-amber-700">نمره پروفایل شما</div>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center">
              <div className="tabular-nums text-xl font-extrabold text-emerald-800">
                ${draft.recommended_price}
              </div>
              <div className="text-[11px] font-bold text-emerald-700">قیمت ورود پیشنهادی</div>
            </div>
          </div>
        </div>

        {/* Audit Findings */}
        {draft.audit_findings.length > 0 && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-extrabold text-slate-700">
              نکات کلیدی کشف‌شده برای پروفایل شما:
            </div>
            <ul className="mt-2 space-y-1.5 text-xs leading-6 text-slate-600">
              {draft.audit_findings.map((finding) => (
                <li key={finding}>• {finding}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Pricing Ladder (Always Visible as Free Value) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
          <DollarSign className="h-4 w-4 text-emerald-600" />
          نردبان قیمت‌گذاری پله‌ای (با محاسبه کمیسیون واقعی Preply)
        </div>
        <p className="mt-1 text-xs text-slate-500">
          در Preply کمیسیون جلسه Trial برابر ۱۰۰٪ است و روی اشتراک‌ها به‌صورت پلکانی از ۳۳٪ تا ۱۸٪ کاهش می‌یابد.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {draft.pricing_ladder.stages.map((st, idx) => (
            <div
              key={st.stage}
              className={`rounded-xl border p-4 ${
                idx === 0
                  ? "border-indigo-200 bg-indigo-50/50"
                  : "border-slate-200 bg-slate-50/70"
              }`}
            >
              <div className="text-xs font-extrabold text-slate-800">{st.stage}</div>
              <div className="tabular-nums mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-indigo-700">${st.hourly_usd}</span>
                <span className="text-[11px] text-slate-500">
                  دریافتی خالص: ${st.net_take_home_usd} (کمیسیون {st.preply_commission_pct}٪)
                </span>
              </div>
              <p className="mt-2 text-[11px] leading-5 text-slate-600">{st.trigger}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Profile Content: Unlocked Preview + Server-Locked Sections */}
      <div className="overflow-hidden rounded-2xl border-2 border-indigo-200 bg-white shadow-xs">
        <div className="border-b border-indigo-100 bg-indigo-50/60 px-5 py-3.5 sm:px-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-indigo-950">
              متن پروفایل ساخته‌شده (استاندارد ۴ بخشی Preply)
            </h3>
            <span className="text-xs font-bold text-indigo-700">
              {draft.is_locked ? "پیش‌نمایش رایگان (۱ بخش باز)" : "نسخه کامل آنلاک‌شده"}
            </span>
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {/* Headline (Free) */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-700">
                عنوان اصلی (Headline) — باز در نسخه رایگان
              </span>
              <button
                type="button"
                onClick={() => copyText("headline", draft.headline)}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1 text-xs font-bold text-white hover:bg-indigo-700"
              >
                {copiedKey === "headline" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === "headline" ? "کپی شد" : "کپی ۱ کلیک"}
              </button>
            </div>
            <p className="target-lang-block text-sm font-bold text-slate-900">{draft.headline}</p>
          </div>

          {/* Section 1: Intro (Free) */}
          {draft.bio_sections.intro && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-700">
                  بخش ۱: معرفی گرم و اولیه — باز در نسخه رایگان
                </span>
                <button
                  type="button"
                  onClick={() => copyText("intro", draft.bio_sections.intro || "")}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-3 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
                >
                  {copiedKey === "intro" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === "intro" ? "کپی شد" : "کپی"}
                </button>
              </div>
              <p className="target-lang-block text-sm leading-6 text-slate-700">
                {draft.bio_sections.intro}
              </p>
            </div>
          )}

          {/* Locked vs Unlocked Remaining Sections */}
          {draft.is_locked ? (
            <div className="relative overflow-hidden rounded-2xl border border-dashed border-indigo-300 bg-slate-50 p-6">
              <div className="pointer-events-none select-none space-y-3 opacity-35 blur-[4px]">
                <div className="h-4 w-2/3 rounded bg-slate-400" />
                <div className="h-3 w-full rounded bg-slate-300" />
                <div className="h-3 w-5/6 rounded bg-slate-300" />
                <div className="h-4 w-1/2 rounded bg-slate-400" />
                <div className="h-3 w-full rounded bg-slate-300" />
              </div>

              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-slate-50/70 via-indigo-50/90 to-indigo-50/95 p-5 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md">
                  <Lock className="h-5 w-5" />
                </div>
                <h4 className="mt-3 text-sm font-extrabold text-indigo-950 sm:text-base">
                  ۳ بخش بعدی بیوگرافی + اسکریپت کامل ویدیو + تله‌پرامپتر + تقویم آماده است
                </h4>
                <p className="mt-1 max-w-md text-xs leading-5 text-slate-600">
                  با فعال‌سازی پکیج یک‌باره راه‌اندازی (ماژول ۱) یا خرید اشتراک ماهانه ماژول ۲+۳ در
                  ۷۲ ساعت اول، کل این بخش‌ها فوری باز می‌شوند.
                </p>
                <button
                  type="button"
                  disabled={unlocking}
                  onClick={onUnlockClick}
                  className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-extrabold text-white shadow-md shadow-indigo-500/30 transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  {unlocking ? "در حال باز کردن..." : "باز کردن نسخه کامل (دموی آنلاک)"}
                </button>
              </div>
            </div>
          ) : (
            <>
              {(
                [
                  ["experience", "بخش ۲: تجربه و متد تدریس"],
                  ["motivation", "بخش ۳: دستاورد و انگیزه شاگرد"],
                  ["cta", "بخش ۴: دعوت به رزرو جلسه آزمایشی (CTA)"],
                ] as const
              ).map(([key, label]) => {
                const val = draft.bio_sections[key];
                if (!val) return null;
                return (
                  <div key={key} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-700">{label}</span>
                      <button
                        type="button"
                        onClick={() => copyText(key, val)}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-3 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
                      >
                        {copiedKey === key ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedKey === key ? "کپی شد" : "کپی"}
                      </button>
                    </div>
                    <p className="target-lang-block text-sm leading-6 text-slate-700">{val}</p>
                  </div>
                );
              })}

              {/* Video Studio & Teleprompter Launcher */}
              {draft.video_script && (
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-extrabold text-indigo-950">
                        استودیوی ویدیوی معرفی (اسکریپت ۶۰ ثانیه‌ای + تله‌پرامپتر)
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-600">
                        متن زیر را با حالت تله‌پرامپتر افقی روی موبایل یا لپ‌تاپ روان بخوانید
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowTeleprompter(true)}
                      className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-extrabold text-white shadow-sm hover:bg-indigo-700"
                    >
                      <Video className="h-4 w-4" />
                      اجرای تله‌پرامپتر تمام‌صفحه
                    </button>
                  </div>
                  <pre className="target-lang-block mt-3 whitespace-pre-wrap rounded-xl border border-indigo-100 bg-white p-4 text-xs leading-6 text-slate-800">
                    {draft.video_script}
                  </pre>
                  <ul className="mt-3 grid gap-1.5 text-xs text-slate-700 sm:grid-cols-2">
                    {draft.video_checklist.map((c) => (
                      <li key={c}>✔ {c}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Availability Heatmap */}
              {draft.availability_heatmap && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-950">
                    <CalendarClock className="h-4 w-4 text-emerald-700" />
                    نقشه حرارتی ساعات طلایی تقویم (هدف: +۲۰ ساعت باز در هفته)
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {draft.availability_heatmap.map((slot) => (
                      <div
                        key={`${slot.day}-${slot.utc_range}`}
                        className="rounded-xl border border-emerald-200 bg-white p-3.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-slate-900">{slot.day}</span>
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            تقاضای {slot.demand === "high" ? "بسیار بالا" : "متوسط"}
                          </span>
                        </div>
                        <div className="tabular-nums mt-1.5 text-sm font-extrabold text-emerald-700">
                          UTC {slot.utc_range}
                        </div>
                        <p className="mt-1 text-[11px] text-slate-600">{slot.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {showTeleprompter && draft.video_script && (
        <TeleprompterHUD
          script={draft.video_script}
          checklist={draft.video_checklist}
          onClose={() => setShowTeleprompter(false)}
        />
      )}
    </div>
  );
}
