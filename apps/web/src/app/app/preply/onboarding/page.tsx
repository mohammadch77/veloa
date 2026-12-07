"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Globe2,
  Link2,
  Radar,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { PreplyAppNav } from "@/components/preply/PreplyAppNav";
import { ProfileAuditLockCard } from "@/components/preply/ProfileAuditLockCard";
import {
  devUnlockPreplyProfile,
  generatePreplyProfile,
  getLatestPreplyProfile,
  getStoredToken,
  requestOtp,
  savePreplyOnboarding,
  scanPreplyLiveMarket,
  verifyOtp,
  type LiveMarketSnapshotOut,
  type ProfileDraftOut,
} from "@/lib/api";

const TARGET_LANGUAGES = [
  { code: "en", label: "انگلیسی (English)" },
  { code: "de", label: "آلمانی (German)" },
  { code: "fr", label: "فرانسوی (French)" },
  { code: "es", label: "اسپانیایی (Spanish)" },
  { code: "it", label: "ایتالیایی (Italian)" },
  { code: "fa", label: "فارسی (Persian)" },
  { code: "tr", label: "ترکی (Turkish)" },
  { code: "ar", label: "عربی (Arabic)" },
];

interface TimezoneOption {
  value: string;
  label: string;
}

interface CountryEnumItem {
  value: string;
  label: string;
  timezones: TimezoneOption[];
}

const COUNTRY_TIMEZONE_ENUM: CountryEnumItem[] = [
  {
    value: "Iran",
    label: "ایران (Iran)",
    timezones: [{ value: "Asia/Tehran", label: "Asia/Tehran (UTC+03:30)" }],
  },
  {
    value: "Germany",
    label: "آلمان (Germany)",
    timezones: [{ value: "Europe/Berlin", label: "Europe/Berlin (UTC+01:00 / +02:00)" }],
  },
  {
    value: "Turkey",
    label: "ترکیه (Turkey)",
    timezones: [{ value: "Europe/Istanbul", label: "Europe/Istanbul (UTC+03:00)" }],
  },
  {
    value: "UAE",
    label: "امارات (UAE)",
    timezones: [{ value: "Asia/Dubai", label: "Asia/Dubai (UTC+04:00)" }],
  },
  {
    value: "Canada",
    label: "کانادا (Canada)",
    timezones: [
      { value: "America/Toronto", label: "America/Toronto — Eastern (UTC-05:00)" },
      { value: "America/Vancouver", label: "America/Vancouver — Pacific (UTC-08:00)" },
      { value: "America/Edmonton", label: "America/Edmonton — Mountain (UTC-07:00)" },
      { value: "America/Winnipeg", label: "America/Winnipeg — Central (UTC-06:00)" },
      { value: "America/Halifax", label: "America/Halifax — Atlantic (UTC-04:00)" },
    ],
  },
  {
    value: "United States",
    label: "آمریکا (United States)",
    timezones: [
      { value: "America/New_York", label: "America/New_York — Eastern (UTC-05:00)" },
      { value: "America/Chicago", label: "America/Chicago — Central (UTC-06:00)" },
      { value: "America/Denver", label: "America/Denver — Mountain (UTC-07:00)" },
      { value: "America/Los_Angeles", label: "America/Los_Angeles — Pacific (UTC-08:00)" },
    ],
  },
  {
    value: "United Kingdom",
    label: "انگلستان (United Kingdom)",
    timezones: [{ value: "Europe/London", label: "Europe/London (UTC+00:00 / +01:00)" }],
  },
  {
    value: "France",
    label: "فرانسه (France)",
    timezones: [{ value: "Europe/Paris", label: "Europe/Paris (UTC+01:00 / +02:00)" }],
  },
  {
    value: "Spain",
    label: "اسپانیا (Spain)",
    timezones: [{ value: "Europe/Madrid", label: "Europe/Madrid (UTC+01:00 / +02:00)" }],
  },
  {
    value: "Italy",
    label: "ایتالیا (Italy)",
    timezones: [{ value: "Europe/Rome", label: "Europe/Rome (UTC+01:00 / +02:00)" }],
  },
  {
    value: "Netherlands",
    label: "هلند (Netherlands)",
    timezones: [{ value: "Europe/Amsterdam", label: "Europe/Amsterdam (UTC+01:00)" }],
  },
  {
    value: "Austria",
    label: "اتریش (Austria)",
    timezones: [{ value: "Europe/Vienna", label: "Europe/Vienna (UTC+01:00)" }],
  },
  {
    value: "Switzerland",
    label: "سوئیس (Switzerland)",
    timezones: [{ value: "Europe/Zurich", label: "Europe/Zurich (UTC+01:00)" }],
  },
  {
    value: "Sweden",
    label: "سوئد (Sweden)",
    timezones: [{ value: "Europe/Stockholm", label: "Europe/Stockholm (UTC+01:00)" }],
  },
  {
    value: "Australia",
    label: "استرالیا (Australia)",
    timezones: [
      { value: "Australia/Sydney", label: "Australia/Sydney (UTC+10:00 / +11:00)" },
      { value: "Australia/Melbourne", label: "Australia/Melbourne (UTC+10:00)" },
      { value: "Australia/Perth", label: "Australia/Perth (UTC+08:00)" },
    ],
  },
  {
    value: "Oman",
    label: "عمان (Oman)",
    timezones: [{ value: "Asia/Muscat", label: "Asia/Muscat (UTC+04:00)" }],
  },
  {
    value: "Qatar",
    label: "قطر (Qatar)",
    timezones: [{ value: "Asia/Qatar", label: "Asia/Qatar (UTC+03:00)" }],
  },
  {
    value: "Georgia",
    label: "گرجستان (Georgia)",
    timezones: [{ value: "Asia/Tbilisi", label: "Asia/Tbilisi (UTC+04:00)" }],
  },
  {
    value: "Armenia",
    label: "ارمنستان (Armenia)",
    timezones: [{ value: "Asia/Yerevan", label: "Asia/Yerevan (UTC+04:00)" }],
  },
  {
    value: "Malaysia",
    label: "مالزی (Malaysia)",
    timezones: [{ value: "Asia/Kuala_Lumpur", label: "Asia/Kuala_Lumpur (UTC+08:00)" }],
  },
  {
    value: "Russia",
    label: "روسیه (Russia)",
    timezones: [{ value: "Europe/Moscow", label: "Europe/Moscow (UTC+03:00)" }],
  },
  {
    value: "Other",
    label: "سایر کشورها (Other)",
    timezones: [
      { value: "UTC", label: "UTC (UTC+00:00)" },
      { value: "Europe/London", label: "Europe/London (UTC+00:00)" },
      { value: "Europe/Berlin", label: "Europe/Berlin (UTC+01:00)" },
      { value: "Asia/Tehran", label: "Asia/Tehran (UTC+03:30)" },
      { value: "Asia/Dubai", label: "Asia/Dubai (UTC+04:00)" },
      { value: "America/New_York", label: "America/New_York (UTC-05:00)" },
    ],
  },
];

const ALL_TIMEZONES: TimezoneOption[] = Array.from(
  new Map(
    COUNTRY_TIMEZONE_ENUM.flatMap((c) => c.timezones).map((tz) => [tz.value, tz])
  ).values()
);

const AUDIENCE_OPTIONS = [
  "بزرگسالان شاغل",
  "متقاضیان مهاجرت و ویزا",
  "دانشجویان و آکادمیک",
  "نوجوانان (۱۳ تا ۱۸ سال)",
  "کودکان (۶ تا ۱۲ سال)",
  "مدیران و بیزینس",
];

const LEVEL_OPTIONS = [
  "A1–A2 (مبتدی از صفر)",
  "B1–B2 (متوسط و مکالمه)",
  "C1–C2 (پیشرفته و حرفه‌ای)",
];

const SPECIALTY_OPTIONS = [
  "مکالمه روزمره و رفع ترس از صحبت",
  "آمادگی آزمون IELTS / TOEFL",
  "آمادگی آزمون Goethe / TestDaF / ÖSD",
  "آمادگی آزمون DELF / TCF",
  "مصاحبه کاری و مهاجرت",
  "زبان تجاری (Business)",
  "گرامر ساختارمند از پایه",
  "لهجه و تلفظ طبیعی",
];

const TONE_OPTIONS = [
  { id: "warm_friendly", label: "صمیمی، گرم و انگیزه‌بخش" },
  { id: "structured_academic", label: "ساختارمند، دقیق و آزمون‌محور" },
  { id: "executive_business", label: "حرفه‌ای و رسمی (ویژه مدیران)" },
  { id: "energetic_fun", label: "پرانرژی، مکالمه‌محور و جذاب" },
];

export default function PreplyOnboardingPage() {
  const [isAuthed, setIsAuthed] = useState<boolean>(false);
  const [phone, setPhone] = useState("+989037520485");
  const [fullName, setFullName] = useState("مهدیه هادی تقی");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  // Guided 3-step interview state
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [targetLang, setTargetLang] = useState("en");
  const [nativeLang, setNativeLang] = useState("fa");
  const [alsoSpeaks, setAlsoSpeaks] = useState("Persian (Native), English (C1)");
  const [regionCountry, setRegionCountry] = useState("Iran");
  const [timezone, setTimezone] = useState("Asia/Tehran");
  const [isNative, setIsNative] = useState(false);
  const [reviews, setReviews] = useState(0);
  const [weeklyHours, setWeeklyHours] = useState(20);
  const [preplyProfileUrl, setPreplyProfileUrl] = useState("");

  // Step 2: Specialized Teaching Interview
  const [targetAudience, setTargetAudience] = useState<string[]>([
    "بزرگسالان شاغل",
    "متقاضیان مهاجرت و ویزا",
  ]);
  const [targetLevels, setTargetLevels] = useState<string[]>([
    "A1–A2 (مبتدی از صفر)",
    "B1–B2 (متوسط و مکالمه)",
  ]);
  const [specialties, setSpecialties] = useState<string[]>([
    "مکالمه روزمره و رفع ترس از صحبت",
    "مصاحبه کاری و مهاجرت",
  ]);
  const [certificationsText, setCertificationsText] = useState("");
  const [methodology, setMethodology] = useState("");
  const [tonePreference, setTonePreference] = useState("warm_friendly");

  // Step 3: Unique Story + Existing Profile
  const [experience, setExperience] = useState("");
  const [uniqueStoryHook, setUniqueStoryHook] = useState("");
  const [existingHeadline, setExistingHeadline] = useState("");
  const [existingBio, setExistingBio] = useState("");

  // Live Preply market scan preview + generation state
  const [scanningMarket, setScanningMarket] = useState(false);
  const [previewMarket, setPreviewMarket] = useState<LiveMarketSnapshotOut | null>(null);
  const [loading, setLoading] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProfileDraftOut | null>(null);

  useEffect(() => {
    const authed = Boolean(getStoredToken());
    setIsAuthed(authed);
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get("lang");
    const qExp = params.get("exp");
    if (qLang) setTargetLang(qLang);
    if (qExp) setExperience(qExp);

    if (authed) {
      getLatestPreplyProfile()
        .then((latest) => {
          if (latest) {
            setDraft(latest);
            if (latest.live_market) setPreviewMarket(latest.live_market);
          }
        })
        .catch(() => {
          // Ignore if no previous draft
        });
    }
  }, []);

  const toggleMulti = (
    list: string[],
    setter: (v: string[]) => void,
    item: string
  ) => {
    if (list.includes(item)) {
      if (list.length > 1) setter(list.filter((x) => x !== item));
    } else {
      setter([...list, item]);
    }
  };

  const handleRequestOtp = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await requestOtp(phone);
      setOtpSent(true);
      if (res.dev_otp_code) {
        setDevOtpHint(res.dev_otp_code);
        setOtpCode(res.dev_otp_code);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ارسال کد");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError(null);
    setLoading(true);
    try {
      await verifyOtp(phone, otpCode, fullName);
      setIsAuthed(true);
      const latest = await getLatestPreplyProfile().catch(() => null);
      if (latest) {
        setDraft(latest);
        if (latest.live_market) setPreviewMarket(latest.live_market);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "کد تایید نامعتبر است");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickMarketScan = async () => {
    setError(null);
    setScanningMarket(true);
    try {
      const res = await scanPreplyLiveMarket({
        target_language: targetLang,
        native_language: nativeLang,
        is_native_speaker: isNative,
        preply_profile_url: preplyProfileUrl || undefined,
      });
      setPreviewMarket(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در بررسی زنده سایت Preply");
    } finally {
      setScanningMarket(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const parsedSpoken = alsoSpeaks
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((entry) => ({ lang: entry, level: "fluent" }));

      const parsedCerts = certificationsText
        .split(/[،,]/)
        .map((c) => c.trim())
        .filter(Boolean);

      await savePreplyOnboarding({
        target_language: targetLang,
        native_language: nativeLang,
        spoken_languages: parsedSpoken.length
          ? parsedSpoken
          : [{ lang: nativeLang, level: "native" }],
        region_country: regionCountry,
        timezone,
        is_native_speaker: isNative,
        experience_summary: experience,
        certifications: parsedCerts,
        preply_review_count: reviews,
        existing_headline: existingHeadline || undefined,
        existing_bio: existingBio || undefined,
        target_audience: targetAudience,
        target_levels: targetLevels,
        specialties,
        teaching_methodology: methodology,
        unique_story_hook: uniqueStoryHook,
        tone_preference: tonePreference,
        weekly_hours_available: weeklyHours,
        preply_profile_url: preplyProfileUrl || undefined,
      });

      const generated = await generatePreplyProfile({
        existing_headline: existingHeadline || undefined,
        existing_bio: existingBio || undefined,
        preferred_niche: specialties.slice(0, 2).join(" & ") || undefined,
        run_live_market_scan: true,
        preply_profile_url: preplyProfileUrl || undefined,
      });
      setDraft(generated);
      if (generated.live_market) setPreviewMarket(generated.live_market);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در تولید پروفایل");
    } finally {
      setLoading(false);
    }
  };

  const handleDevUnlock = async () => {
    setUnlocking(true);
    setError(null);
    try {
      const unlocked = await devUnlockPreplyProfile();
      setDraft(unlocked);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در بازگشایی ماژول ۱");
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08060c] pb-24 text-[#f9f7fa] md:pb-12">
      <Navbar />
      <PreplyAppNav active="profile" />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3.5 py-1 text-xs font-extrabold text-[#e2b6ff]">
            <Sparkles className="h-3.5 w-3.5" />
            ماژول ۱ • استودیوی تخصصی بررسی زنده Preply و ساخت پروفایل
          </div>
          <h1 className="veloa-gradient-text mt-3 text-2xl font-extrabold sm:text-4xl">
            مصاحبه تخصصی، اسکن زنده Preply و طراحی پروفایل اختصاصی
          </h1>
          <p className="mt-2 text-xs text-[#aea4b4] sm:text-sm">
            هرچه دقیق‌تر پاسخ دهید، ایجنت بازار واقعی Preply را بررسی کرده و متنی کاملاً منحصربه‌فرد می‌سازد؛ سپس هر بخش را با گفتگو و پرامپت اصلاح کنید.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
            {error}
          </div>
        )}

        {/* Step 0: Mobile OTP Login */}
        {!isAuthed ? (
          <div className="veloa-beam-border mx-auto max-w-2xl rounded-[28px] border border-purple-400/25 bg-[#120d1c] p-6 sm:p-8">
            <h2 className="text-base font-extrabold text-white">
              ورود سریع با شماره موبایل
            </h2>
            <p className="mt-1 text-xs text-[#aea4b4]">
              شماره موبایل خود را با کد کشور (`+98...`) یا با `09...` وارد کنید.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  نام و نام خانوادگی
                </label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="veloa-input h-11 w-full rounded-xl px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  شماره موبایل
                </label>
                <input
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="veloa-input h-11 w-full rounded-xl px-3.5 text-left text-sm"
                />
              </div>
            </div>

            {!otpSent ? (
              <button
                type="button"
                disabled={loading}
                onClick={handleRequestOtp}
                className="veloa-btn-glow mt-5 rounded-full px-7 py-3 text-sm font-extrabold text-white"
              >
                {loading ? "در حال ارسال..." : "دریافت کد تایید"}
              </button>
            ) : (
              <div className="mt-5 space-y-3">
                {devOtpHint && (
                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-bold text-emerald-200">
                    کد تایید محیط تست (OTP): <span dir="ltr">{devOtpHint}</span>
                  </div>
                )}
                <div className="flex flex-wrap gap-3">
                  <input
                    dir="ltr"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="کد ۶ رقمی"
                    className="veloa-input h-11 w-48 rounded-xl px-3.5 text-center text-sm tracking-widest"
                  />
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleVerifyOtp}
                    className="veloa-btn-glow rounded-full px-7 py-2.5 text-sm font-extrabold text-white"
                  >
                    {loading ? "بررسی..." : "تایید و ورود به استودیو"}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Deep 3-Step Tutor Interview Form */}
            <form onSubmit={handleGenerate} className="veloa-card rounded-[28px] p-5 sm:p-7">
              {/* Step Selector Pills */}
              <div className="mb-6 grid grid-cols-3 gap-2">
                {[
                  { id: 1 as const, label: "۱. زبان، ریجن و اسکن Preply", icon: Globe2 },
                  { id: 2 as const, label: "۲. مصاحبه تخصصی و متد", icon: UserCheck },
                  { id: 3 as const, label: "۳. داستان شما و تولید AI", icon: Sparkles },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = step === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStep(tab.id)}
                      className={`flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2.5 text-[11px] font-extrabold transition sm:text-xs ${
                        active
                          ? "border-purple-400/70 bg-purple-500/25 text-white shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                          : "border-purple-300/15 bg-[#0b0714]/80 text-[#a99cb8] hover:text-white"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* ================= STEP 1: LANGUAGE, REGION & LIVE SCAN ================= */}
              {step === 1 && (
                <div className="veloa-fade-up space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                        زبانی که تدریس می‌کنید
                      </label>
                      <select
                        value={targetLang}
                        onChange={(e) => setTargetLang(e.target.value)}
                        className="veloa-input h-11 w-full rounded-xl px-3 text-sm"
                      >
                        {TARGET_LANGUAGES.map((l) => (
                          <option key={l.code} value={l.code} className="bg-[#140e22]">
                            {l.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                        زبان مادری شما
                      </label>
                      <select
                        value={nativeLang}
                        onChange={(e) => setNativeLang(e.target.value)}
                        className="veloa-input h-11 w-full rounded-xl px-3 text-sm"
                      >
                        <option value="fa" className="bg-[#140e22]">فارسی</option>
                        <option value="en" className="bg-[#140e22]">انگلیسی</option>
                        <option value="ar" className="bg-[#140e22]">عربی</option>
                        <option value="tr" className="bg-[#140e22]">ترکی</option>
                        <option value="de" className="bg-[#140e22]">آلمانی</option>
                        <option value="fr" className="bg-[#140e22]">فرانسوی</option>
                      </select>
                    </div>
                  </div>

                  {/* Linked Country & Timezone Enum Dropdowns */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                        کشور محل سکونت
                      </label>
                      <select
                        value={regionCountry}
                        onChange={(e) => {
                          const nextCountry = e.target.value;
                          setRegionCountry(nextCountry);
                          const match = COUNTRY_TIMEZONE_ENUM.find(
                            (c) => c.value === nextCountry
                          );
                          if (match && match.timezones.length > 0) {
                            setTimezone(match.timezones[0].value);
                          }
                        }}
                        className="veloa-input h-11 w-full rounded-xl px-3 text-sm"
                      >
                        {COUNTRY_TIMEZONE_ENUM.map((c) => (
                          <option key={c.value} value={c.value} className="bg-[#140e22]">
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                        تایم‌زون (منطقه زمانی)
                      </label>
                      {(() => {
                        const selectedCountry = COUNTRY_TIMEZONE_ENUM.find(
                          (c) => c.value === regionCountry
                        );
                        const primaryTzs = selectedCountry?.timezones ?? [];
                        const primarySet = new Set(primaryTzs.map((t) => t.value));
                        const otherTzs = ALL_TIMEZONES.filter(
                          (t) => !primarySet.has(t.value)
                        );
                        return (
                          <select
                            dir="ltr"
                            value={timezone}
                            onChange={(e) => setTimezone(e.target.value)}
                            className="veloa-input h-11 w-full rounded-xl px-3 text-left text-xs"
                          >
                            {primaryTzs.length > 0 && (
                              <optgroup
                                label={`تایم‌زون‌های ${selectedCountry?.label ?? regionCountry}`}
                                className="bg-[#140e22] text-[#e2b6ff]"
                              >
                                {primaryTzs.map((tz) => (
                                  <option
                                    key={tz.value}
                                    value={tz.value}
                                    className="bg-[#140e22] text-white"
                                  >
                                    {tz.label}
                                  </option>
                                ))}
                              </optgroup>
                            )}
                            <optgroup
                              label="سایر تایم‌زون‌های جهانی"
                              className="bg-[#140e22] text-[#aea4b4]"
                            >
                              {otherTzs.map((tz) => (
                                <option
                                  key={tz.value}
                                  value={tz.value}
                                  className="bg-[#140e22] text-white"
                                >
                                  {tz.label}
                                </option>
                              ))}
                            </optgroup>
                          </select>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                        زبان‌های واسط (Also Speaks)
                      </label>
                      <input
                        dir="ltr"
                        value={alsoSpeaks}
                        onChange={(e) => setAlsoSpeaks(e.target.value)}
                        placeholder="Persian (Native), English (C1)"
                        className="veloa-input h-11 w-full rounded-xl px-3 text-left text-xs"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                        تعداد ریویو فعلی در Preply
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={reviews}
                        onChange={(e) => setReviews(Number(e.target.value))}
                        className="veloa-input h-11 w-full rounded-xl px-3 text-sm"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                        ساعات آزاد هفتگی برای تدریس
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={80}
                        value={weeklyHours}
                        onChange={(e) => setWeeklyHours(Number(e.target.value))}
                        className="veloa-input h-11 w-full rounded-xl px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#d2cbd8]">
                        <Link2 className="h-3.5 w-3.5 text-[#d7b8ff]" />
                        لینک پروفایل فعلی Preply (اختیاری — برای بررسی مستقیم)
                      </label>
                      <input
                        dir="ltr"
                        value={preplyProfileUrl}
                        onChange={(e) => setPreplyProfileUrl(e.target.value)}
                        placeholder="https://preply.com/en/tutor/..."
                        className="veloa-input h-11 w-full rounded-xl px-3 text-left text-xs"
                      />
                    </div>

                    <label className="flex cursor-pointer items-center gap-2.5 self-end rounded-xl border border-purple-300/15 bg-[#0b0813]/85 px-4 py-3 text-xs font-bold text-[#e2d9ec]">
                      <input
                        type="checkbox"
                        checked={isNative}
                        onChange={(e) => setIsNative(e.target.checked)}
                        className="h-4 w-4 accent-purple-500"
                      />
                      مدرس بومی (Native Speaker) این زبان هستم
                    </label>
                  </div>

                  {/* Instant Live Preply Market Scan Box */}
                  <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/8 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                          <Radar className="h-4 w-4" />
                          بررسی زنده سایت Preply.com قبل از نوشتن پروفایل
                        </div>
                        <p className="mt-1 text-[11px] text-[#c7bdd2]">
                          همین الان صفحه اول رقبای زبان انتخابی شما را در Preply چک می‌کند و قیمت و تیترهای واقعی را می‌آورد.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={scanningMarket}
                        onClick={handleQuickMarketScan}
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-4 py-2 text-xs font-extrabold text-emerald-200 transition hover:bg-emerald-500/30"
                      >
                        <Globe2 className={`h-3.5 w-3.5 ${scanningMarket ? "animate-spin" : ""}`} />
                        {scanningMarket ? "در حال اسکن زنده Preply..." : "اسکن زنده بازار Preply"}
                      </button>
                    </div>

                    {previewMarket && (
                      <div className="mt-3 rounded-xl border border-emerald-400/20 bg-[#090512]/80 p-3 text-xs text-[#e2d9ec]">
                        <div className="flex flex-wrap items-center gap-3 font-extrabold text-emerald-300">
                          <span>✓ بررسی انجام شد ({previewMarket.sampled_count} رقیب صفحه اول)</span>
                          <span dir="ltr">میانه قیمت: ${previewMarket.price_median_usd}</span>
                          <span dir="ltr">ورود پیشنهادی: ${previewMarket.suggested_entry_usd}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="veloa-btn-glow rounded-full px-6 py-2.5 text-xs font-extrabold"
                    >
                      ادامه به مصاحبه تخصصی (مرحله ۲) ←
                    </button>
                  </div>
                </div>
              )}

              {/* ================= STEP 2: SPECIALIZED TEACHING INTERVIEW ================= */}
              {step === 2 && (
                <div className="veloa-fade-up space-y-5">
                  <div>
                    <label className="mb-2 block text-xs font-extrabold text-[#e2b6ff]">
                      ۱. گروه سنی و نوع شاگردان هدف شما (چند انتخابی):
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {AUDIENCE_OPTIONS.map((item) => {
                        const active = targetAudience.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleMulti(targetAudience, setTargetAudience, item)}
                            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                              active
                                ? "border-purple-400 bg-purple-500/30 text-white"
                                : "border-purple-300/15 bg-[#0b0714] text-[#aea4b4] hover:text-white"
                            }`}
                          >
                            {active ? "✓ " : ""}
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-extrabold text-[#e2b6ff]">
                      ۲. سطوحی که بیشترین تسلط و علاقه به تدریسشان دارید:
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {LEVEL_OPTIONS.map((item) => {
                        const active = targetLevels.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleMulti(targetLevels, setTargetLevels, item)}
                            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                              active
                                ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-200"
                                : "border-purple-300/15 bg-[#0b0714] text-[#aea4b4] hover:text-white"
                            }`}
                          >
                            {active ? "✓ " : ""}
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-extrabold text-[#e2b6ff]">
                      ۳. تخصص‌های اصلی و آزمون‌ها (هرچه مشخص‌تر، پروفایل حرفه‌ای‌تر!):
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {SPECIALTY_OPTIONS.map((item) => {
                        const active = specialties.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleMulti(specialties, setSpecialties, item)}
                            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                              active
                                ? "border-purple-400 bg-purple-500/30 text-white"
                                : "border-purple-300/15 bg-[#0b0714] text-[#aea4b4] hover:text-white"
                            }`}
                          >
                            {active ? "✓ " : ""}
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                        ۴. مدارک، گواهی‌نامه‌ها و تحصیلات (با ویرگول جدا کنید)
                      </label>
                      <input
                        value={certificationsText}
                        onChange={(e) => setCertificationsText(e.target.value)}
                        placeholder="مثلاً: CELTA، کارشناسی ادبیات انگلیسی، IELTS 8.0 یا Goethe C1"
                        className="veloa-input h-11 w-full rounded-xl px-3.5 text-xs"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                        ۵. لحن و شخصیت دلخواه متن پروفایل
                      </label>
                      <select
                        value={tonePreference}
                        onChange={(e) => setTonePreference(e.target.value)}
                        className="veloa-input h-11 w-full rounded-xl px-3 text-xs"
                      >
                        {TONE_OPTIONS.map((t) => (
                          <option key={t.id} value={t.id} className="bg-[#140e22]">
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                      ۶. متد تدریس، منابع، کتاب‌ها و سبک کلاس شما چیست؟
                    </label>
                    <textarea
                      rows={3}
                      value={methodology}
                      onChange={(e) => setMethodology(e.target.value)}
                      placeholder="مثلاً: ۷۰٪ کلاس مکالمه واقعی با سناریوی زندگی و کار است؛ از کتاب‌های Speakout/Menschen و یک فایل Google Docs اختصاصی برای هر شاگرد استفاده می‌کنم و آخر هر جلسه تکلیف کوتاه می‌دهم..."
                      className="veloa-input w-full rounded-xl p-3.5 text-xs leading-6"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="rounded-full border border-purple-300/20 bg-white/5 px-5 py-2.5 text-xs font-bold text-[#d2cbd8]"
                    >
                      → مرحله قبل
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="veloa-btn-glow rounded-full px-6 py-2.5 text-xs font-extrabold"
                    >
                      ادامه به داستان شخصی و تولید (مرحله ۳) ←
                    </button>
                  </div>
                </div>
              )}

              {/* ================= STEP 3: UNIQUE STORY, EXISTING BIO & GENERATE ================= */}
              {step === 3 && (
                <div className="veloa-fade-up space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                      ۷. سابقه تدریس و دستاوردهای ملموس شما (تعداد شاگرد، سال تجربه، نتایج):
                    </label>
                    <textarea
                      rows={2}
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      placeholder="مثلاً: ۴ سال سابقه تدریس آنلاین به بیش از ۶۰ زبان‌آموز از ایران و اروپا، کمک به قبولی ۱۵ نفر در آزمون آیلتس و مصاحبه کاری..."
                      className="veloa-input w-full rounded-xl p-3.5 text-xs leading-6"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                      ۸. داستان منحصربه‌فرد شما (چرا شاگرد باید دقیقاً شما را انتخاب کند؟):
                    </label>
                    <textarea
                      rows={2}
                      value={uniqueStoryHook}
                      onChange={(e) => setUniqueStoryHook(e.target.value)}
                      placeholder="مثلاً: خودم این زبان را از صفر تا سطح C1 یاد گرفتم، بنابراین دقیقاً می‌دانم زبان‌آموز کجا گیر می‌کند و چطور بدون استرس به حرف زدن بیفتد..."
                      className="veloa-input w-full rounded-xl p-3.5 text-xs leading-6"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                        عنوان فعلی پروفایل (اختیاری — اگر الان اکانت دارید)
                      </label>
                      <input
                        dir="ltr"
                        value={existingHeadline}
                        onChange={(e) => setExistingHeadline(e.target.value)}
                        placeholder="Friendly tutor for everyone"
                        className="veloa-input h-11 w-full rounded-xl px-3 text-left text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                        خلاصه بیوگرافی فعلی (اختیاری — برای عیب‌یابی)
                      </label>
                      <input
                        dir="ltr"
                        value={existingBio}
                        onChange={(e) => setExistingBio(e.target.value)}
                        placeholder="Paste current bio to audit..."
                        className="veloa-input h-11 w-full rounded-xl px-3 text-left text-xs"
                      />
                    </div>
                  </div>

                  {/* Summary Preview of Interview Choices */}
                  <div className="rounded-2xl border border-purple-300/15 bg-[#0b0714]/85 p-3.5 text-xs text-[#c7bdd2]">
                    <div className="flex flex-wrap items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span>آماده بررسی زنده Preply برای زبان <strong className="text-white">{targetLang.toUpperCase()}</strong> + تولید متن کاملاً شخصی‌سازی‌شده با مدل پیشرفته</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="rounded-full border border-purple-300/20 bg-white/5 px-5 py-2.5 text-xs font-bold text-[#d2cbd8]"
                    >
                      → مرحله قبل
                    </button>

                    <button
                      type="submit"
                      disabled={loading}
                      className="veloa-btn-glow inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-extrabold text-white disabled:opacity-60"
                    >
                      <Sparkles className="h-4 w-4" />
                      {loading
                        ? "در حال بررسی زنده Preply و نوشتن پروفایل اختصاصی..."
                        : "بررسی زنده Preply و ساخت پروفایل اختصاصی"}
                    </button>
                  </div>
                </div>
              )}
            </form>

            {draft && (
              <ProfileAuditLockCard
                draft={draft}
                onUnlockClick={handleDevUnlock}
                onDraftUpdated={setDraft}
                unlocking={unlocking}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
