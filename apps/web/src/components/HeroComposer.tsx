"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Gift, Globe2, ShieldCheck, Sparkles } from "lucide-react";

const QUICK_CHIPS = [
  { lang: "de", label: "تدریس آلمانی از ایران (بدون ریویو)" },
  { lang: "en", label: "انگلیسی IELTS و مصاحبه کاری" },
  { lang: "fr", label: "فرانسوی مهاجرت TEF/TCF" },
  { lang: "fa", label: "تدریس فارسی به خارج از کشور" },
];

export function HeroComposer() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [selectedLang, setSelectedLang] = useState("de");
  const [deepRegionMode, setDeepRegionMode] = useState(true);

  const handleLaunch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    params.set("lang", selectedLang);
    if (prompt.trim()) params.set("exp", prompt.trim());
    router.push(`/app/preply/onboarding?${params.toString()}`);
  };

  return (
    <div className="mx-auto mt-9 w-full max-w-3xl">
      {/* Animated Conic Border Glass Prompt Box */}
      <form
        onSubmit={handleLaunch}
        className="veloa-beam-border veloa-glass relative rounded-3xl p-4 shadow-[0_-18px_48px_rgba(124,58,237,0.28)] sm:p-5"
      >
        <textarea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="بگو چه زبانی و از چه کشوری می‌خوای در Preply تدریس کنی (مثلاً: مدرس آلمانی از ایران، بدون ریویو، تمرکز روی مکالمه و مهاجرت)..."
          className="w-full resize-none bg-transparent text-sm leading-7 text-white placeholder-[#9e93a8] focus:outline-none sm:text-base"
        />

        {/* Quick Preset Chips */}
        <div className="mt-2 flex flex-wrap gap-2">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => {
                setSelectedLang(chip.lang);
                setPrompt(chip.label);
              }}
              className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                selectedLang === chip.lang && prompt === chip.label
                  ? "border-purple-400/60 bg-purple-500/25 text-white"
                  : "border-purple-300/15 bg-white/5 text-[#d2cbd8] hover:border-purple-400/40 hover:bg-purple-500/15"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Bottom Action Toolbar inside Composer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-purple-300/12 pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-3 py-1.5 text-[11px] font-bold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              سپر قوانین Preply فعال
            </span>
            <button
              type="button"
              onClick={() => setDeepRegionMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                deepRegionMode
                  ? "border-purple-400/50 bg-purple-500/20 text-[#e8d5ff]"
                  : "border-white/15 bg-white/5 text-[#9e93a8]"
              }`}
            >
              <Globe2 className="h-3.5 w-3.5" />
              تحلیل عمیق رقبا و ریجن
            </button>
          </div>

          <button
            type="submit"
            className="veloa-btn-glow inline-flex h-11 items-center gap-2 rounded-full px-5 text-xs font-extrabold text-white sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            ساخت و نمره‌دهی رایگان
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
      </form>

      {/* Subtle Gift Hook Line */}
      <div className="mt-3.5 flex items-center justify-center gap-2 text-xs font-medium text-[#d2cbd8]">
        <Gift className="h-4 w-4 text-[#d7b8ff]" />
        <span>
          شروع رایگان بدون کارت بانکی: نمره پروفایل + قیمت ورود + آلارم دائمی تلگرام + ۸ پاسخ ایمن ماهانه
        </span>
      </div>
    </div>
  );
}
