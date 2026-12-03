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
      // Ignore clipboard error
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Score & Policy Shield Summary */}
      <div className="veloa-card rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-xs font-extrabold text-[#e2b6ff]">
                نیچ پیشنهادی: {draft.niche_title}
              </span>
              {draft.policy_check_passed ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  تاییدشده توسط سپر قوانین Preply
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  پاکسازی خودکار انجام شد
                </span>
              )}
            </div>
            <h2 className="mt-3 text-lg font-extrabold text-white">
              نتیجه تحلیل بازار و استراتژی ورود شما
            </h2>
            <p className="mt-1 text-sm text-[#d2cbd8]">{draft.unfair_advantage}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-purple-400/30 bg-purple-500/15 px-4 py-3 text-center">
              <div className="tabular-nums text-xl font-extrabold text-[#e2b6ff]">
                {draft.audit_score} <span className="text-xs font-bold text-white">➔ ۹۰</span>
              </div>
              <div className="text-[11px] font-bold text-[#d2cbd8]">نمره پروفایل شما</div>
            </div>
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-center">
              <div className="tabular-nums text-xl font-extrabold text-emerald-300">
                ${draft.recommended_price}
              </div>
              <div className="text-[11px] font-bold text-emerald-200/80">قیمت ورود پیشنهادی</div>
            </div>
          </div>
        </div>

        {draft.audit_findings.length > 0 && (
          <div className="mt-4 rounded-2xl border border-purple-300/12 bg-[#0b0813]/85 p-4">
            <div className="text-xs font-extrabold text-[#e2b6ff]">
              نکات کلیدی کشف‌شده برای پروفایل شما:
            </div>
            <ul className="mt-2 space-y-1.5 text-xs leading-6 text-[#d2cbd8]">
              {draft.audit_findings.map((finding) => (
                <li key={finding}>• {finding}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Pricing Ladder */}
      <div className="veloa-card rounded-[26px] p-5 sm:p-6">
        <div className="flex items-center gap-2 text-sm font-extrabold text-white">
          <DollarSign className="h-4 w-4 text-emerald-400" />
          نردبان قیمت‌گذاری پله‌ای (با محاسبه کمیسیون واقعی Preply)
        </div>
        <p className="mt-1 text-xs text-[#9e93a8]">
          در Preply کمیسیون جلسه Trial برابر ۱۰۰٪ است و روی اشتراک‌ها به‌صورت پلکانی از ۳۳٪ تا ۱۸٪ کاهش می‌یابد.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {draft.pricing_ladder.stages.map((st, idx) => (
            <div
              key={st.stage}
              className={`rounded-2xl border p-4 ${
                idx === 0
                  ? "border-purple-400/40 bg-purple-500/15"
                  : "border-purple-300/12 bg-[#0b0813]/80"
              }`}
            >
              <div className="text-xs font-extrabold text-white">{st.stage}</div>
              <div className="tabular-nums mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-[#e2b6ff]">${st.hourly_usd}</span>
                <span className="text-[11px] text-[#aea4b4]">
                  خالص: ${st.net_take_home_usd} ({st.preply_commission_pct}٪)
                </span>
              </div>
              <p className="mt-2 text-[11px] leading-5 text-[#d2cbd8]">{st.trigger}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Profile Content: Preview + Server-Locked Sections */}
      <div className="veloa-beam-border overflow-hidden rounded-[26px] border border-purple-400/25 bg-[#120d1c]">
        <div className="border-b border-purple-300/15 bg-purple-500/12 px-5 py-3.5 sm:px-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-white">
              متن پروفایل ساخته‌شده (استاندارد ۴ بخشی Preply)
            </h3>
            <span className="text-xs font-bold text-[#d7b8ff]">
              {draft.is_locked ? "پیش‌نمایش رایگان (۱ بخش باز)" : "نسخه کامل آنلاک‌شده"}
            </span>
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {/* Headline */}
          <div className="rounded-2xl border border-purple-300/15 bg-[#0b0813]/90 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#d7b8ff]">
                عنوان اصلی (Headline) — باز در نسخه رایگان
              </span>
              <button
                type="button"
                onClick={() => copyText("headline", draft.headline)}
                className="veloa-btn-glow inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold text-white"
              >
                {copiedKey === "headline" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === "headline" ? "کپی شد" : "کپی ۱ کلیک"}
              </button>
            </div>
            <p className="target-lang-block text-sm font-bold text-white">{draft.headline}</p>
          </div>

          {/* Section 1: Intro */}
          {draft.bio_sections.intro && (
            <div className="rounded-2xl border border-purple-300/15 bg-[#0b0813]/90 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#d7b8ff]">
                  بخش ۱: معرفی گرم و اولیه — باز در نسخه رایگان
                </span>
                <button
                  type="button"
                  onClick={() => copyText("intro", draft.bio_sections.intro || "")}
                  className="inline-flex items-center gap-1 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-xs font-bold text-[#e2b6ff] hover:bg-purple-500/25"
                >
                  {copiedKey === "intro" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === "intro" ? "کپی شد" : "کپی"}
                </button>
              </div>
              <p className="target-lang-block text-sm leading-6 text-[#e2d9ec]">
                {draft.bio_sections.intro}
              </p>
            </div>
          )}

          {/* Locked vs Unlocked */}
          {draft.is_locked ? (
            <div className="relative overflow-hidden rounded-2xl border border-dashed border-purple-400/35 bg-[#0b0813]/95 p-6">
              <div className="pointer-events-none select-none space-y-3 opacity-25 blur-[4px]">
                <div className="h-4 w-2/3 rounded bg-purple-300" />
                <div className="h-3 w-full rounded bg-purple-200" />
                <div className="h-3 w-5/6 rounded bg-purple-200" />
                <div className="h-4 w-1/2 rounded bg-purple-300" />
                <div className="h-3 w-full rounded bg-purple-200" />
              </div>

              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#0b0813]/75 via-[#190f2b]/90 to-[#190f2b]/95 p-5 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white shadow-[0_0_24px_rgba(168,85,247,0.5)]">
                  <Lock className="h-5 w-5" />
                </div>
                <h4 className="mt-3 text-sm font-extrabold text-white sm:text-base">
                  ۳ بخش بعدی بیوگرافی + اسکریپت کامل ویدیو + تله‌پرامپتر + تقویم آماده است
                </h4>
                <p className="mt-1 max-w-md text-xs leading-5 text-[#d2cbd8]">
                  با فعال‌سازی پکیج یک‌باره راه‌اندازی (ماژول ۱) یا خرید اشتراک ماهانه ماژول ۲+۳ در
                  ۷۲ ساعت اول، کل این بخش‌ها فوری باز می‌شوند.
                </p>
                <button
                  type="button"
                  disabled={unlocking}
                  onClick={onUnlockClick}
                  className="veloa-btn-glow mt-4 inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-extrabold text-white disabled:opacity-60"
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
                  <div key={key} className="rounded-2xl border border-purple-300/15 bg-[#0b0813]/90 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#d7b8ff]">{label}</span>
                      <button
                        type="button"
                        onClick={() => copyText(key, val)}
                        className="inline-flex items-center gap-1 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-xs font-bold text-[#e2b6ff]"
                      >
                        {copiedKey === key ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedKey === key ? "کپی شد" : "کپی"}
                      </button>
                    </div>
                    <p className="target-lang-block text-sm leading-6 text-[#e2d9ec]">{val}</p>
                  </div>
                );
              })}

              {draft.video_script && (
                <div className="rounded-2xl border border-purple-400/30 bg-purple-500/10 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-extrabold text-white">
                        استودیوی ویدیوی معرفی (اسکریپت ۶۰ ثانیه‌ای + تله‌پرامپتر)
                      </h4>
                      <p className="mt-0.5 text-xs text-[#d2cbd8]">
                        متن زیر را با حالت تله‌پرامپتر افقی روی موبایل یا لپ‌تاپ روان بخوانید
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowTeleprompter(true)}
                      className="veloa-btn-glow inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-extrabold text-white"
                    >
                      <Video className="h-4 w-4" />
                      اجرای تله‌پرامپتر تمام‌صفحه
                    </button>
                  </div>
                  <pre className="target-lang-block mt-3 whitespace-pre-wrap rounded-xl border border-purple-300/15 bg-[#0b0813] p-4 text-xs leading-6 text-[#e2d9ec]">
                    {draft.video_script}
                  </pre>
                  <ul className="mt-3 grid gap-1.5 text-xs text-[#d2cbd8] sm:grid-cols-2">
                    {draft.video_checklist.map((c) => (
                      <li key={c}>✔ {c}</li>
                    ))}
                  </ul>
                </div>
              )}

              {draft.availability_heatmap && (
                <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-5">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-200">
                    <CalendarClock className="h-4 w-4 text-emerald-400" />
                    نقشه حرارتی ساعات طلایی تقویم (هدف: +۲۰ ساعت باز در هفته)
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {draft.availability_heatmap.map((slot) => (
                      <div
                        key={`${slot.day}-${slot.utc_range}`}
                        className="rounded-xl border border-emerald-400/20 bg-[#0b0813]/85 p-3.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-white">{slot.day}</span>
                          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                            تقاضای {slot.demand === "high" ? "بسیار بالا" : "متوسط"}
                          </span>
                        </div>
                        <div className="tabular-nums mt-1.5 text-sm font-extrabold text-emerald-300">
                          UTC {slot.utc_range}
                        </div>
                        <p className="mt-1 text-[11px] text-[#aea4b4]">{slot.reason}</p>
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
