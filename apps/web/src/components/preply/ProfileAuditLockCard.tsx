"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  DollarSign,
  ExternalLink,
  Globe2,
  Lock,
  MessageSquarePlus,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";
import {
  refinePreplyProfileSection,
  type ProfileDraftOut,
  type ProfileSectionKey,
  type RefineChatTurn,
} from "@/lib/api";
import { TeleprompterHUD } from "@/components/preply/TeleprompterHUD";

interface ProfileAuditLockCardProps {
  draft: ProfileDraftOut;
  onUnlockClick: () => Promise<void>;
  onDraftUpdated: (nextDraft: ProfileDraftOut) => void;
  unlocking: boolean;
}

const QUICK_REFINE_PROMPTS: Record<ProfileSectionKey, string[]> = {
  headline: [
    "کوتاه‌تر و کوبنده‌ترش کن (زیر ۱۱۰ کاراکتر)",
    "روی آمادگی آزمون و مهاجرت تاکید کن",
    "لحنش را صمیمی‌تر و جذاب‌تر کن",
    "حرفه‌ای‌تر برای شاگردان کاری و مدیران",
  ],
  intro: [
    "صمیمی‌تر و طبیعی‌ترش کن تا استرس شاگرد کم شود",
    "داستان شخصی و تجربه واقعی‌ام را پررنگ‌تر کن",
    "روی مزیت زبان واسط فارسی/انگلیسی تاکید بیشتری بگذار",
    "کوتاه‌تر و مستقیم‌ترش کن",
  ],
  experience: [
    "متد تدریس و منابع/کتاب‌ها را ملموس‌تر توضیح بده",
    "روی مدارک و نتایج شاگردان قبلی تاکید کن",
    "ساختار دقیق یک جلسه ۵۰ دقیقه‌ای را واضح بنویس",
    "ساده‌تر و روان‌تر برای زبان‌آموزان A1-B1 بنویس",
  ],
  motivation: [
    "نتیجه ملموس ۴ هفته اول را با بولت‌پوینت مشخص کن",
    "انگیزه‌بخش‌تر و متمرکز بر رفع ترس از مکالمه باشد",
    "برای متقاضیان مهاجرت و مصاحبه کاری شخصی‌سازی کن",
    "حرفه‌ای‌تر و ساختارمندتر بنویس",
  ],
  cta: [
    "دعوت به جلسه آزمایشی ۲۵ دقیقه‌ای را گرم‌تر و بی‌استرس‌تر کن",
    "یک سوال جذاب اضافه کن تا شاگرد قبل از رزرو پیام بدهد",
    "کوتاه‌تر و فوری‌ترش کن",
    "روی ساخت برنامه اختصاصی در جلسه اول تاکید کن",
  ],
  video_script: [
    "جملات را کوتاه‌تر و گفتاری‌تر کن تا جلوی دوربین راحت بخوانم",
    "انرژی و لبخند شروع ۵ ثانیه اول را قوی‌تر کن",
    "یک نمونه ملموس از سبک کلاسم در بخش میانی اضافه کن",
    "جمع‌بندی و دعوت به رزرو آخر ویدیو را تاثیرگذارتر کن",
  ],
};

function SectionRefineDrawer({
  draftId,
  section,
  sectionLabel,
  currentText,
  onApplied,
}: {
  draftId: string;
  section: ProfileSectionKey;
  sectionLabel: string;
  currentText: string;
  onApplied: (updatedText: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [instruction, setInstruction] = useState("");
  const [history, setHistory] = useState<RefineChatTurn[]>([]);
  const [previousVersions, setPreviousVersions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastModel, setLastModel] = useState<string | null>(null);

  const sendPrompt = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || loading) return;
    setError(null);
    setLoading(true);
    const snapshotBefore = currentText;
    try {
      const res = await refinePreplyProfileSection(draftId, {
        section,
        instruction: clean,
        history,
      });
      setPreviousVersions((prev) => [snapshotBefore, ...prev.slice(0, 4)]);
      setHistory((prev) => [
        ...prev,
        { role: "user", content: clean },
        { role: "assistant", content: res.assistant_reply_fa },
      ]);
      setLastModel(res.model_used);
      setInstruction("");
      onApplied(res.updated_text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در اصلاح هوشمند این بخش");
    } finally {
      setLoading(false);
    }
  };

  const handleUndo = () => {
    if (previousVersions.length === 0) return;
    const [last, ...rest] = previousVersions;
    setPreviousVersions(rest);
    onApplied(last);
  };

  return (
    <div className="mt-3 border-t border-purple-300/12 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-extrabold transition ${
            open
              ? "border-purple-400/60 bg-purple-500/25 text-white"
              : "border-purple-300/20 bg-white/5 text-[#e2b6ff] hover:border-purple-400/50 hover:bg-purple-500/15"
          }`}
        >
          <MessageSquarePlus className="h-3.5 w-3.5" />
          <span>{open ? "بستن گفتگوی اصلاح بخش" : "گفتگو و اصلاح این بخش با AI"}</span>
          {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>

        <div className="flex items-center gap-2">
          {lastModel && (
            <span dir="ltr" className="text-[10px] font-bold text-[#9c90ad]">
              {lastModel}
            </span>
          )}
          {previousVersions.length > 0 && (
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1 rounded-full border border-purple-300/20 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-[#d2cbd8] hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              بازگردانی قبلی
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="veloa-fade-up mt-3 rounded-2xl border border-purple-400/25 bg-[#120b20]/95 p-3.5 sm:p-4">
          <div className="text-[11px] font-extrabold text-[#d7b8ff]">
            با ایجنت درباره «{sectionLabel}» صحبت کن تا دقیقاً مطابق سلیقه‌ات بازنویسی شود:
          </div>

          {/* Quick Prompt Chips */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {QUICK_REFINE_PROMPTS[section].map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={loading}
                onClick={() => sendPrompt(chip)}
                className="rounded-full border border-purple-300/20 bg-white/5 px-3 py-1 text-[10px] font-bold text-[#e2d9ec] transition hover:border-purple-400/50 hover:bg-purple-500/20 hover:text-white disabled:opacity-50"
              >
                ✨ {chip}
              </button>
            ))}
          </div>

          {/* Conversation History */}
          {history.length > 0 && (
            <div className="mt-3 max-h-44 space-y-2 overflow-y-auto rounded-xl border border-purple-300/12 bg-[#090512]/80 p-3">
              {history.map((turn, i) => (
                <div
                  key={i}
                  className={`rounded-xl px-3 py-2 text-xs leading-6 ${
                    turn.role === "user"
                      ? "mr-6 border border-purple-400/30 bg-purple-500/18 text-white"
                      : "ml-6 border border-emerald-400/25 bg-emerald-500/10 text-emerald-100"
                  }`}
                >
                  <div className="mb-0.5 text-[10px] font-extrabold opacity-75">
                    {turn.role === "user" ? "دستور شما:" : "پاسخ ایجنت ولوآ:"}
                  </div>
                  {turn.content}
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="mt-2.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-[11px] font-bold text-rose-200">
              {error}
            </div>
          )}

          {/* Custom Chat Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendPrompt(instruction);
            }}
            className="mt-3 flex flex-col gap-2 sm:flex-row"
          >
            <input
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="مثلاً: اضافه کن ۵ سال سابقه آموزش برای مصاحبه سفارت دارم و لحنش گرم‌تر باشه..."
              className="veloa-input min-w-0 flex-1 rounded-xl px-3.5 py-2.5 text-xs"
            />
            <button
              type="submit"
              disabled={loading || !instruction.trim()}
              className="veloa-btn-glow inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {loading ? "در حال بازنویسی..." : "اعمال"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export function ProfileAuditLockCard({
  draft,
  onUnlockClick,
  onDraftUpdated,
  unlocking,
}: ProfileAuditLockCardProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showTeleprompter, setShowTeleprompter] = useState(false);
  const [showCompetitors, setShowCompetitors] = useState(true);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  const applySectionUpdate = (section: ProfileSectionKey, updatedText: string) => {
    if (section === "headline") {
      onDraftUpdated({ ...draft, headline: updatedText });
    } else if (section === "video_script") {
      onDraftUpdated({ ...draft, video_script: updatedText });
    } else {
      onDraftUpdated({
        ...draft,
        bio_sections: {
          ...draft.bio_sections,
          [section]: updatedText,
        },
      });
    }
  };

  const live = draft.live_market;

  return (
    <div className="space-y-6">
      {/* 1. LIVE PREPLY.COM MARKET CHECK RESULTS */}
      {live && (
        <div className="veloa-beam-border rounded-[26px] p-[1.5px]">
          <div className="rounded-[25px] bg-gradient-to-b from-[#170e29] to-[#0c0716] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${
                    live.source === "live_preply"
                      ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                      : "border-purple-400/35 bg-purple-500/15 text-[#e2b6ff]"
                  }`}
                >
                  <Globe2 className="h-3.5 w-3.5" />
                  {live.source === "live_preply"
                    ? `بررسی زنده از سایت Preply.com (${live.sampled_count} رقیب صفحه اول)`
                    : "تحلیل مبتنی بر بنچمارک بازار Preply"}
                </span>
                {live.total_tutors_estimate && (
                  <span className="rounded-full border border-purple-300/20 bg-white/5 px-3 py-1 text-[11px] font-bold text-[#d2cbd8]">
                    حدود {live.total_tutors_estimate.toLocaleString("fa-IR")} مدرس فعال در بازار
                  </span>
                )}
              </div>

              <a
                href={live.checked_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#d7b8ff] hover:text-white"
              >
                مشاهده صفحه بررسی‌شده در Preply
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Live Price Distribution KPIs */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-purple-300/15 bg-[#0a0612]/90 p-3.5 text-center">
                <div dir="ltr" className="tabular-nums text-lg font-black text-white">
                  ${live.price_min_usd} – ${live.price_max_usd}
                </div>
                <div className="mt-0.5 text-[11px] text-[#9e93a8]">بازه قیمت صفحه اول</div>
              </div>
              <div className="rounded-2xl border border-purple-400/30 bg-purple-500/12 p-3.5 text-center">
                <div dir="ltr" className="tabular-nums text-lg font-black text-[#e2b6ff]">
                  ${live.price_median_usd}
                </div>
                <div className="mt-0.5 text-[11px] text-[#d2cbd8]">میانه قیمت رقبا</div>
              </div>
              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/12 p-3.5 text-center">
                <div dir="ltr" className="tabular-nums text-lg font-black text-emerald-300">
                  ${draft.recommended_price}
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-200/85">نرخ ورود هوشمند شما</div>
              </div>
              <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3.5 text-center">
                <div className="tabular-nums text-lg font-black text-amber-300">
                  {live.super_tutor_share_pct}٪
                </div>
                <div className="mt-0.5 text-[11px] text-amber-200/80">سهم Super Tutor صفحه ۱</div>
              </div>
            </div>

            {live.market_insights_fa.length > 0 && (
              <ul className="mt-4 space-y-1.5 text-xs leading-6 text-[#ddd3e8]">
                {live.market_insights_fa.map((ins) => (
                  <li key={ins}>• {ins}</li>
                ))}
              </ul>
            )}

            {/* Real Live Competitor Headlines Sampled Directly from Preply */}
            {live.top_competitors.length > 0 && (
              <div className="mt-4 border-t border-purple-300/15 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCompetitors((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#e2b6ff]"
                >
                  <span>نمونه واقعی تیترها و قیمت‌های صفحه اول Preply (همین لحظه)</span>
                  {showCompetitors ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>

                {showCompetitors && (
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {live.top_competitors.map((comp, idx) => (
                      <div
                        key={idx}
                        className="flex items-start justify-between gap-3 rounded-xl border border-purple-300/12 bg-[#0a0612]/85 p-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div dir="ltr" className="text-left text-xs leading-5 text-[#e8def2]">
                            {comp.headline}
                          </div>
                          {comp.is_super_tutor && (
                            <span className="mt-1 inline-block rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                              ★ Super Tutor
                            </span>
                          )}
                        </div>
                        <span
                          dir="ltr"
                          className="shrink-0 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2 py-1 text-xs font-black text-emerald-300"
                        >
                          ${comp.price_usd}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. Top Score & Policy Shield Summary */}
      <div className="veloa-card rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-xs font-extrabold text-[#e2b6ff]">
                نیچ اختصاصی شما: {draft.niche_title}
              </span>
              <span
                dir="ltr"
                className="rounded-full border border-purple-300/20 bg-white/5 px-2.5 py-1 text-[11px] font-bold text-[#c7bdd2]"
              >
                Model: {draft.model_used}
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
              تحلیل استراتژیک اختصاصی شما
            </h2>
            <p className="mt-1.5 text-sm leading-7 text-[#d2cbd8]">{draft.unfair_advantage}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-purple-400/30 bg-purple-500/15 px-4 py-3 text-center">
              <div dir="ltr" className="tabular-nums text-xl font-extrabold text-[#e2b6ff]">
                {draft.audit_score} → 90+
              </div>
              <div className="text-[11px] font-bold text-[#d2cbd8]">نمره پروفایل شما</div>
            </div>
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-center">
              <div dir="ltr" className="tabular-nums text-xl font-extrabold text-emerald-300">
                ${draft.recommended_price}
              </div>
              <div className="text-[11px] font-bold text-emerald-200/80">قیمت ورود پیشنهادی</div>
            </div>
          </div>
        </div>

        {draft.audit_findings.length > 0 && (
          <div className="mt-4 rounded-2xl border border-purple-300/12 bg-[#0b0813]/85 p-4">
            <div className="text-xs font-extrabold text-[#e2b6ff]">
              نکات تخصصی کشف‌شده برای پروفایل شما:
            </div>
            <ul className="mt-2 space-y-1.5 text-xs leading-6 text-[#d2cbd8]">
              {draft.audit_findings.map((finding) => (
                <li key={finding}>• {finding}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 3. Pricing Ladder */}
      <div className="veloa-card rounded-[26px] p-5 sm:p-6">
        <div className="flex items-center gap-2 text-sm font-extrabold text-white">
          <DollarSign className="h-4 w-4 text-emerald-400" />
          نردبان قیمت‌گذاری پله‌ای (هماهنگ با قیمت زنده Preply و کمیسیون واقعی)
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
                <span dir="ltr" className="text-2xl font-extrabold text-[#e2b6ff]">
                  ${st.hourly_usd}
                </span>
                <span className="text-[11px] text-[#aea4b4]">
                  خالص: ${st.net_take_home_usd} ({st.preply_commission_pct}٪)
                </span>
              </div>
              <p className="mt-2 text-[11px] leading-5 text-[#d2cbd8]">{st.trigger}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Profile Content: Headline + 4 Bio Sections + Per-Section AI Chat Refinement */}
      <div className="veloa-beam-border overflow-hidden rounded-[26px] border border-purple-400/25 bg-[#120d1c]">
        <div className="border-b border-purple-300/15 bg-purple-500/12 px-5 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-white">
              متن پروفایل اختصاصی شما (با قابلیت گفتگو و اصلاح هر بخش با AI)
            </h3>
            <span className="text-xs font-bold text-[#d7b8ff]">
              {draft.is_locked ? "پیش‌نمایش رایگان (۱ بخش باز)" : "نسخه کامل آنلاک‌شده ✨"}
            </span>
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {/* Headline */}
          <div className="rounded-2xl border border-purple-300/15 bg-[#0b0813]/90 p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#d7b8ff]">
                عنوان اصلی (Headline)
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
            <p className="target-lang-block text-sm font-bold leading-7 text-white">
              {draft.headline}
            </p>
            <SectionRefineDrawer
              draftId={draft.id}
              section="headline"
              sectionLabel="عنوان اصلی (Headline)"
              currentText={draft.headline}
              onApplied={(txt) => applySectionUpdate("headline", txt)}
            />
          </div>

          {/* 4 Bio Sections */}
          {draft.is_locked ? (
            <div className="relative overflow-hidden rounded-2xl border border-purple-400/35 bg-gradient-to-b from-purple-900/20 to-[#0e0a18] p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-purple-400/35 bg-purple-500/20 text-[#e2b6ff]">
                <Lock className="h-5 w-5" />
              </div>
              <h4 className="mt-3 text-base font-extrabold text-white">
                ۴ بخش بیوگرافی، اسکریپت ویدیو + تله‌پرامپتر و گفتگوی اصلاح بخش‌ها آماده است!
              </h4>
              <p className="mx-auto mt-1.5 max-w-lg text-xs leading-6 text-[#d2cbd8]">
                با فعال‌سازی پکیج راه‌اندازی ماژول ۱ (یا خرید بسته رشد ماهانه در ۷۲ ساعت اول که ماژول ۱ را{" "}
                <strong className="text-emerald-300">رایگان</strong> باز می‌کند)، کل این بخش‌ها و ویرایشگر هوش مصنوعی باز می‌شوند.
              </p>
              <button
                type="button"
                disabled={unlocking}
                onClick={onUnlockClick}
                className="veloa-btn-glow mt-4 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-extrabold text-white disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {unlocking ? "در حال بازگشایی..." : "بازگشایی کامل پروفایل و تله‌پرامپتر"}
              </button>
            </div>
          ) : (
            <>
              {(
                [
                  ["intro", "بخش ۱ — معرفی و هوک اولیه (Introduce yourself)"],
                  ["experience", "بخش ۲ — تجربه و متد تدریس (Teaching experience)"],
                  ["motivation", "بخش ۳ — انگیزه و دستاورد شاگرد (Motivate potential students)"],
                  ["cta", "بخش ۴ — دعوت به رزرو جلسه آزمایشی (Call to Action)"],
                ] as const
              ).map(([key, label]) => {
                const value = draft.bio_sections[key] || "";
                return (
                  <div key={key} className="rounded-2xl border border-purple-300/12 bg-[#0b0813]/85 p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#d7b8ff]">{label}</span>
                      <button
                        type="button"
                        onClick={() => copyText(key, value)}
                        className="inline-flex items-center gap-1 rounded-full border border-purple-300/20 bg-white/5 px-3 py-1 text-xs font-bold text-[#e2d9ec] transition hover:border-purple-400/50 hover:text-white"
                      >
                        {copiedKey === key ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedKey === key ? "کپی شد" : "کپی"}
                      </button>
                    </div>
                    <p className="target-lang-block whitespace-pre-line text-sm leading-7 text-[#e2d9ec]">
                      {value}
                    </p>
                    <SectionRefineDrawer
                      draftId={draft.id}
                      section={key}
                      sectionLabel={label}
                      currentText={value}
                      onApplied={(txt) => applySectionUpdate(key, txt)}
                    />
                  </div>
                );
              })}

              {/* Video Script + Teleprompter + AI Refine */}
              {draft.video_script && (
                <div className="rounded-2xl border border-purple-400/30 bg-purple-500/10 p-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#e2b6ff]">
                      <Video className="h-4 w-4" />
                      اسکریپت ویدیوی معرفی ۶۰ ثانیه‌ای + تله‌پرامپتر افقی
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => copyText("video", draft.video_script || "")}
                        className="inline-flex items-center gap-1 rounded-full border border-purple-300/20 bg-white/5 px-3 py-1 text-xs font-bold text-[#e2d9ec]"
                      >
                        {copiedKey === "video" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedKey === "video" ? "کپی شد" : "کپی"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowTeleprompter(true)}
                        className="veloa-btn-glow inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-white"
                      >
                        اجرای تله‌پرامپتر افقی
                      </button>
                    </div>
                  </div>
                  <p className="target-lang-block whitespace-pre-line text-sm leading-7 text-[#e2d9ec]">
                    {draft.video_script}
                  </p>
                  <SectionRefineDrawer
                    draftId={draft.id}
                    section="video_script"
                    sectionLabel="اسکریپت ویدیوی معرفی ۶۰ ثانیه‌ای"
                    currentText={draft.video_script}
                    onApplied={(txt) => applySectionUpdate("video_script", txt)}
                  />
                </div>
              )}

              {/* Availability Heatmap */}
              {draft.availability_heatmap && draft.availability_heatmap.length > 0 && (
                <div className="rounded-2xl border border-purple-300/12 bg-[#0b0813]/85 p-4">
                  <div className="mb-3 flex items-center gap-1.5 text-xs font-extrabold text-white">
                    <CalendarClock className="h-4 w-4 text-[#d7b8ff]" />
                    نقشه ساعات پیک تقویم Preply (بر اساس تقاضای جهانی UTC)
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {draft.availability_heatmap.map((slot) => (
                      <div
                        key={`${slot.day}-${slot.utc_range}`}
                        className="rounded-xl border border-purple-300/12 bg-[#140e22] p-3 text-xs"
                      >
                        <div className="font-bold text-white">{slot.day}</div>
                        <div dir="ltr" className="mt-1 text-left font-bold text-[#e2b6ff]">
                          {slot.utc_range}
                        </div>
                        <div className="mt-1 text-[11px] text-[#aea4b4]">{slot.reason}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Video Anti-Rejection Checklist */}
      <div className="veloa-card rounded-[26px] p-5">
        <div className="text-xs font-extrabold text-white">چک‌لیست ضد-ریجکت ویدیوی Preply:</div>
        <ul className="mt-2.5 space-y-1.5 text-xs leading-6 text-[#d2cbd8]">
          {draft.video_checklist.map((item) => (
            <li key={item}>✓ {item}</li>
          ))}
        </ul>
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
