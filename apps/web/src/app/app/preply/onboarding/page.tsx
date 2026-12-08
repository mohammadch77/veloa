"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Globe2,
  Languages,
  Link2,
  Plus,
  Radar,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { PreplyAppNav } from "@/components/preply/PreplyAppNav";
import { ProfileAuditLockCard } from "@/components/preply/ProfileAuditLockCard";
import {
  devUnlockPreplyProfile,
  generatePreplyProfile,
  getLatestPreplyProfile,
  getPreplyOnboarding,
  getStoredToken,
  requestOtp,
  savePreplyOnboarding,
  scanPreplyLiveMarket,
  verifyOtp,
  type LiveMarketSnapshotOut,
  type ProfileDraftOut,
  type TutorOnboardingOut,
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

const SPOKEN_LANGUAGE_ENUM = [
  { value: "Persian", label: "فارسی (Persian)" },
  { value: "English", label: "انگلیسی (English)" },
  { value: "German", label: "آلمانی (German)" },
  { value: "French", label: "فرانسوی (French)" },
  { value: "Turkish", label: "ترکی (Turkish)" },
  { value: "Arabic", label: "عربی (Arabic)" },
  { value: "Spanish", label: "اسپانیایی (Spanish)" },
  { value: "Italian", label: "ایتالیایی (Italian)" },
  { value: "Russian", label: "روسی (Russian)" },
  { value: "Chinese", label: "چینی (Chinese)" },
  { value: "Korean", label: "کره‌ای (Korean)" },
  { value: "Japanese", label: "ژاپنی (Japanese)" },
];

const SPOKEN_LEVEL_ENUM = [
  { value: "Native", label: "Native (مادری)" },
  { value: "C2", label: "C2 (تسلط کامل)" },
  { value: "C1", label: "C1 (پیشرفته)" },
  { value: "B2", label: "B2 (متوسط رو به بالا)" },
  { value: "B1", label: "B1 (متوسط)" },
  { value: "A2", label: "A2 (پایه)" },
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
    timezones: [{ value: "Europe/Berlin", label: "Europe/Berlin (UTC+01:00)" }],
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
      { value: "America/Toronto", label: "America/Toronto (UTC-05:00)" },
      { value: "America/Vancouver", label: "America/Vancouver (UTC-08:00)" },
      { value: "America/Edmonton", label: "America/Edmonton (UTC-07:00)" },
      { value: "America/Winnipeg", label: "America/Winnipeg (UTC-06:00)" },
      { value: "America/Halifax", label: "America/Halifax (UTC-04:00)" },
    ],
  },
  {
    value: "United States",
    label: "آمریکا (United States)",
    timezones: [
      { value: "America/New_York", label: "America/New_York (UTC-05:00)" },
      { value: "America/Chicago", label: "America/Chicago (UTC-06:00)" },
      { value: "America/Denver", label: "America/Denver (UTC-07:00)" },
      { value: "America/Los_Angeles", label: "America/Los_Angeles (UTC-08:00)" },
    ],
  },
  {
    value: "United Kingdom",
    label: "انگلستان (UK)",
    timezones: [{ value: "Europe/London", label: "Europe/London (UTC+00:00)" }],
  },
  {
    value: "France",
    label: "فرانسه (France)",
    timezones: [{ value: "Europe/Paris", label: "Europe/Paris (UTC+01:00)" }],
  },
  {
    value: "Spain",
    label: "اسپانیا (Spain)",
    timezones: [{ value: "Europe/Madrid", label: "Europe/Madrid (UTC+01:00)" }],
  },
  {
    value: "Italy",
    label: "ایتالیا (Italy)",
    timezones: [{ value: "Europe/Rome", label: "Europe/Rome (UTC+01:00)" }],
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
      { value: "Australia/Sydney", label: "Australia/Sydney (UTC+10:00)" },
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
  const formTopRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const [isAuthed, setIsAuthed] = useState<boolean>(false);
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  // Guided 3-step interview state
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [targetLang, setTargetLang] = useState("de");
  const [nativeLang, setNativeLang] = useState("fa");
  const [spokenLanguages, setSpokenLanguages] = useState<
    { lang: string; level: string }[]
  >([
    { lang: "Persian", level: "Native" },
    { lang: "English", level: "C1" },
  ]);
  const [draftSpokenLang, setDraftSpokenLang] = useState("German");
  const [draftSpokenLevel, setDraftSpokenLevel] = useState("C1");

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
  const [previewMarket, setPreviewMarket] = useState<LiveMarketSnapshotOut | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProfileDraftOut | null>(null);

  const hydrateOnboarding = (saved: TutorOnboardingOut | null) => {
    if (!saved) return;
    if (saved.target_language) setTargetLang(saved.target_language);
    if (saved.native_language) setNativeLang(saved.native_language);
    if (Array.isArray(saved.spoken_languages) && saved.spoken_languages.length > 0) {
      setSpokenLanguages(saved.spoken_languages);
    }
    if (saved.region_country) setRegionCountry(saved.region_country);
    if (saved.timezone) setTimezone(saved.timezone);
    setIsNative(Boolean(saved.is_native_speaker));
    if (typeof saved.preply_review_count === "number") {
      setReviews(saved.preply_review_count);
    }
    if (typeof saved.weekly_hours_available === "number") {
      setWeeklyHours(saved.weekly_hours_available);
    }
    setPreplyProfileUrl(saved.preply_profile_url || "");
    if (Array.isArray(saved.target_audience) && saved.target_audience.length > 0) {
      setTargetAudience(saved.target_audience);
    }
    if (Array.isArray(saved.target_levels) && saved.target_levels.length > 0) {
      setTargetLevels(saved.target_levels);
    }
    if (Array.isArray(saved.specialties) && saved.specialties.length > 0) {
      setSpecialties(saved.specialties);
    }
    if (Array.isArray(saved.certifications)) {
      setCertificationsText(saved.certifications.join("، "));
    }
    setMethodology(saved.teaching_methodology || "");
    if (saved.tone_preference) setTonePreference(saved.tone_preference);
    setExperience(saved.experience_summary || "");
    setUniqueStoryHook(saved.unique_story_hook || "");
    setExistingHeadline(saved.existing_headline || "");
    setExistingBio(saved.existing_bio || "");
    if (saved.last_live_market) {
      setPreviewMarket(saved.last_live_market);
    }
  };

  const buildOnboardingPayload = () => {
    const parsedCerts = certificationsText
      .split(/[،,]/)
      .map((c) => c.trim())
      .filter(Boolean);
    return {
      target_language: targetLang,
      native_language: nativeLang,
      spoken_languages: spokenLanguages,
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
    };
  };

  const loadSavedUserProfile = async () => {
    const [savedOnboarding, latestDraft] = await Promise.all([
      getPreplyOnboarding().catch(() => null),
      getLatestPreplyProfile().catch(() => null),
    ]);
    hydrateOnboarding(savedOnboarding);
    if (latestDraft) {
      setDraft(latestDraft);
      if (latestDraft.live_market) setPreviewMarket(latestDraft.live_market);
    }
  };

  useEffect(() => {
    const authed = Boolean(getStoredToken());
    setIsAuthed(authed);
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get("lang");
    const qExp = params.get("exp");

    if (authed) {
      loadSavedUserProfile().finally(() => {
        if (qLang) setTargetLang(qLang);
        if (qExp) setExperience(qExp);
      });
    } else {
      if (qLang) setTargetLang(qLang);
      if (qExp) setExperience(qExp);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goToStep = (next: 1 | 2 | 3) => {
    // Auto-save current interview progress in the background so users never lose inputs
    if (isAuthed) {
      savePreplyOnboarding(buildOnboardingPayload()).catch(() => {
        // Non-blocking background save
      });
    }
    setStep(next);
    if (formTopRef.current) {
      const top = formTopRef.current.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  };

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

  const addSpokenLanguage = () => {
    setSpokenLanguages((prev) => {
      const exists = prev.find((x) => x.lang === draftSpokenLang);
      if (exists) {
        return prev.map((x) =>
          x.lang === draftSpokenLang ? { ...x, level: draftSpokenLevel } : x
        );
      }
      return [...prev, { lang: draftSpokenLang, level: draftSpokenLevel }];
    });
  };

  const removeSpokenLanguage = (lang: string) => {
    setSpokenLanguages((prev) =>
      prev.length > 1 ? prev.filter((x) => x.lang !== lang) : prev
    );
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
      await loadSavedUserProfile();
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
      setError(
        err instanceof Error ? err.message : "خطا در بررسی زنده سایت Preply"
      );
    } finally {
      setScanningMarket(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await savePreplyOnboarding(buildOnboardingPayload());

      const generated = await generatePreplyProfile({
        existing_headline: existingHeadline || undefined,
        existing_bio: existingBio || undefined,
        preferred_niche: specialties.slice(0, 2).join(" & ") || undefined,
        run_live_market_scan: true,
        preply_profile_url: preplyProfileUrl || undefined,
      });
      setDraft(generated);
      if (generated.live_market) setPreviewMarket(generated.live_market);
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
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

  // Compute live readiness percentage so tutor sees quality boost
  const readinessPct = Math.min(
    100,
    35 +
      (spokenLanguages.length >= 2 ? 10 : 5) +
      (specialties.length >= 2 ? 15 : 5) +
      (certificationsText.trim().length > 2 ? 10 : 0) +
      (methodology.trim().length > 15 ? 15 : 0) +
      (experience.trim().length > 15 ? 8 : 0) +
      (uniqueStoryHook.trim().length > 15 ? 7 : 0)
  );

  const selectedTargetLabel =
    TARGET_LANGUAGES.find((l) => l.code === targetLang)?.label ?? targetLang;
  const selectedCountryItem = COUNTRY_TIMEZONE_ENUM.find(
    (c) => c.value === regionCountry
  );
  const primaryTzs = selectedCountryItem?.timezones ?? [];
  const primaryTzSet = new Set(primaryTzs.map((t) => t.value));
  const otherTzs = ALL_TIMEZONES.filter((t) => !primaryTzSet.has(t.value));

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#08060c] pb-28 text-[#f9f7fa] md:pb-14">
      <Navbar />
      <PreplyAppNav active="profile" />

      {/* Sticky Progress Stepper (Stays rock-solid under Navbar when authed!) */}
      {isAuthed && (
        <div className="sticky top-[61px] z-30 border-b border-purple-300/15 bg-[#0a0612]/92 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
            <div className="grid flex-1 grid-cols-3 gap-1.5 sm:gap-2">
              {[
                { id: 1 as const, short: "۱. پایه و بازار", full: "۱. زبان، ریجن و اسکن Preply", icon: Globe2 },
                { id: 2 as const, short: "۲. مصاحبه تخصصی", full: "۲. مصاحبه تخصصی و متد", icon: UserCheck },
                { id: 3 as const, short: "۳. داستان و ساخت", full: "۳. داستان شما و تولید AI", icon: Sparkles },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = step === tab.id;
                const done = step > tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => goToStep(tab.id)}
                    className={`flex min-w-0 items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-extrabold transition sm:rounded-full sm:px-4 sm:text-xs ${
                      active
                        ? "border-purple-400/75 bg-purple-500/25 text-white shadow-[0_0_18px_rgba(168,85,247,0.3)]"
                        : done
                        ? "border-emerald-400/35 bg-emerald-500/12 text-emerald-200"
                        : "border-purple-300/15 bg-[#120b20]/80 text-[#a99cb8] hover:text-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate sm:hidden">{tab.short}</span>
                    <span className="hidden truncate sm:inline">{tab.full}</span>
                  </button>
                );
              })}
            </div>

            <div className="hidden shrink-0 items-center gap-2 rounded-full border border-purple-300/20 bg-[#120b20] px-3 py-1.5 text-[11px] font-bold text-[#e2b6ff] lg:flex">
              <span>کیفیت ورودی:</span>
              <span className="tabular-nums text-emerald-300">{readinessPct}٪</span>
            </div>
          </div>
          {/* Thin step progress bar */}
          <div className="h-[2px] w-full bg-white/5">
            <div
              style={{ width: `${(step / 3) * 100}%` }}
              className="h-full bg-gradient-to-l from-[#b267f0] to-[#34d399] transition-all duration-300"
            />
          </div>
        </div>
      )}

      <main
        ref={formTopRef}
        className="mx-auto w-full max-w-6xl px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8"
      >
        <div className="mb-6 text-center sm:mb-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-extrabold text-[#e2b6ff] sm:text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            ماژول ۱ • استودیوی تخصصی بررسی زنده Preply و ساخت پروفایل
          </div>
          <h1 className="veloa-gradient-text mt-3 text-xl font-black leading-snug sm:text-3xl lg:text-4xl">
            مصاحبه تخصصی، اسکن زنده Preply و طراحی پروفایل اختصاصی
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-xs leading-6 text-[#aea4b4] sm:text-sm">
            هرچه دقیق‌تر پاسخ دهید، ایجنت بازار واقعی Preply را بررسی کرده و متنی کاملاً منحصربه‌فرد می‌سازد؛ سپس هر بخش را با گفتگو و پرامپت اصلاح کنید.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
            {error}
          </div>
        )}

        {/* Step 0: Mobile OTP Login */}
        {!isAuthed ? (
          <div className="veloa-beam-border mx-auto max-w-xl rounded-[26px] border border-purple-400/25 bg-[#120d1c] p-5 sm:p-8">
            <h2 className="text-base font-extrabold text-white">
              ورود سریع با شماره موبایل
            </h2>
            <p className="mt-1 text-xs text-[#aea4b4]">
              شماره موبایل خود را با کد کشور (`+98...`) یا با `09...` وارد کنید.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  نام و نام خانوادگی
                </label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="veloa-input h-12 w-full rounded-xl px-3.5 text-sm sm:h-11"
                />
              </div>
              <div className="min-w-0">
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  شماره موبایل
                </label>
                <input
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="veloa-input h-12 w-full rounded-xl px-3.5 text-left text-sm sm:h-11"
                />
              </div>
            </div>

            {!otpSent ? (
              <button
                type="button"
                disabled={loading}
                onClick={handleRequestOtp}
                className="veloa-btn-glow mt-5 w-full rounded-full px-7 py-3 text-sm font-extrabold text-white sm:w-auto"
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
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    dir="ltr"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="کد ۶ رقمی"
                    className="veloa-input h-12 w-full rounded-xl px-3.5 text-center text-sm tracking-widest sm:h-11 sm:w-48"
                  />
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleVerifyOtp}
                    className="veloa-btn-glow w-full rounded-full px-7 py-3 text-sm font-extrabold text-white sm:w-auto sm:py-2.5"
                  >
                    {loading ? "بررسی..." : "تایید و ورود به استودیو"}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Pro Responsive 2-Column Studio (Main Form + Sticky Live Summary Sidebar on Desktop) */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Main Interview Card */}
              <form
                onSubmit={handleGenerate}
                className="veloa-card min-w-0 rounded-[24px] p-4 sm:rounded-[28px] sm:p-6 lg:col-span-8"
              >
                {/* ================= STEP 1: LANGUAGE, REGION & LIVE SCAN ================= */}
                {step === 1 && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="min-w-0">
                        <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                          زبانی که تدریس می‌کنید
                        </label>
                        <select
                          value={targetLang}
                          onChange={(e) => setTargetLang(e.target.value)}
                          className="veloa-input h-12 w-full rounded-xl px-3 text-sm sm:h-11"
                        >
                          {TARGET_LANGUAGES.map((l) => (
                            <option
                              key={l.code}
                              value={l.code}
                              className="bg-[#140e22]"
                            >
                              {l.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="min-w-0">
                        <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                          زبان مادری شما
                        </label>
                        <select
                          value={nativeLang}
                          onChange={(e) => setNativeLang(e.target.value)}
                          className="veloa-input h-12 w-full rounded-xl px-3 text-sm sm:h-11"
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
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="min-w-0">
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
                          className="veloa-input h-12 w-full rounded-xl px-3 text-sm sm:h-11"
                        >
                          {COUNTRY_TIMEZONE_ENUM.map((c) => (
                            <option
                              key={c.value}
                              value={c.value}
                              className="bg-[#140e22]"
                            >
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="min-w-0">
                        <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                          تایم‌زون (منطقه زمانی)
                        </label>
                        <select
                          dir="ltr"
                          value={timezone}
                          onChange={(e) => setTimezone(e.target.value)}
                          className="veloa-input h-12 w-full rounded-xl px-3 text-left text-xs sm:h-11"
                        >
                          {primaryTzs.length > 0 && (
                            <optgroup
                              label={`تایم‌زون‌های ${selectedCountryItem?.label ?? regionCountry}`}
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
                      </div>
                    </div>

                    {/* ENUM Picker for Spoken Languages (Also Speaks) */}
                    <div className="rounded-2xl border border-purple-300/15 bg-[#0b0714]/85 p-3.5 sm:p-4">
                      <label className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#e2b6ff]">
                        <Languages className="h-4 w-4" />
                        زبان‌های واسط که صحبت می‌کنید (Also Speaks — انتخابی)
                      </label>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                        <select
                          value={draftSpokenLang}
                          onChange={(e) => setDraftSpokenLang(e.target.value)}
                          className="veloa-input h-11 w-full rounded-xl px-3 text-xs sm:col-span-5"
                        >
                          {SPOKEN_LANGUAGE_ENUM.map((item) => (
                            <option
                              key={item.value}
                              value={item.value}
                              className="bg-[#140e22]"
                            >
                              {item.label}
                            </option>
                          ))}
                        </select>

                        <select
                          value={draftSpokenLevel}
                          onChange={(e) => setDraftSpokenLevel(e.target.value)}
                          className="veloa-input h-11 w-full rounded-xl px-3 text-xs sm:col-span-4"
                        >
                          {SPOKEN_LEVEL_ENUM.map((lvl) => (
                            <option
                              key={lvl.value}
                              value={lvl.value}
                              className="bg-[#140e22]"
                            >
                              {lvl.label}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={addSpokenLanguage}
                          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-purple-400/45 bg-purple-500/20 px-3 text-xs font-extrabold text-white transition hover:bg-purple-500/35 sm:col-span-3"
                        >
                          <Plus className="h-4 w-4" />
                          افزودن
                        </button>
                      </div>

                      {/* Selected Spoken Language Chips */}
                      <div className="mt-3 flex flex-wrap gap-2">
                        {spokenLanguages.map((item) => {
                          const faLabel =
                            SPOKEN_LANGUAGE_ENUM.find((l) => l.value === item.lang)
                              ?.label ?? item.lang;
                          return (
                            <span
                              key={item.lang}
                              className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/18 px-3 py-1 text-[11px] font-extrabold text-white"
                            >
                              <span>{faLabel}</span>
                              <span
                                dir="ltr"
                                className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] text-[#e2b6ff]"
                              >
                                {item.level}
                              </span>
                              {spokenLanguages.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeSpokenLanguage(item.lang)}
                                  aria-label={`حذف ${item.lang}`}
                                  className="rounded-full p-0.5 text-[#cfc6d8] hover:bg-white/15 hover:text-white"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              )}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                      <div className="min-w-0">
                        <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                          تعداد ریویو در Preply
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={reviews}
                          onChange={(e) => setReviews(Number(e.target.value))}
                          className="veloa-input h-12 w-full rounded-xl px-3 text-sm sm:h-11"
                        />
                      </div>

                      <div className="min-w-0">
                        <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                          ساعات آزاد هفتگی
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={80}
                          value={weeklyHours}
                          onChange={(e) => setWeeklyHours(Number(e.target.value))}
                          className="veloa-input h-12 w-full rounded-xl px-3 text-sm sm:h-11"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="min-w-0">
                        <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#d2cbd8]">
                          <Link2 className="h-3.5 w-3.5 shrink-0 text-[#d7b8ff]" />
                          <span className="truncate">لینک پروفایل فعلی Preply (اختیاری)</span>
                        </label>
                        <input
                          dir="ltr"
                          value={preplyProfileUrl}
                          onChange={(e) => setPreplyProfileUrl(e.target.value)}
                          placeholder="https://preply.com/en/tutor/..."
                          className="veloa-input h-12 w-full rounded-xl px-3 text-left text-xs sm:h-11"
                        />
                      </div>

                      <label className="flex cursor-pointer items-center gap-2.5 self-end rounded-xl border border-purple-300/15 bg-[#0b0813]/85 px-4 py-3 text-xs font-bold text-[#e2d9ec]">
                        <input
                          type="checkbox"
                          checked={isNative}
                          onChange={(e) => setIsNative(e.target.checked)}
                          className="h-4 w-4 shrink-0 accent-purple-500"
                        />
                        <span>مدرس بومی (Native Speaker) این زبان هستم</span>
                      </label>
                    </div>

                    {/* Mobile Quick Live Scan Button (Desktop sees it in Sticky Sidebar too) */}
                    <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/8 p-3.5 lg:hidden">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                            <Radar className="h-4 w-4 shrink-0" />
                            اسکن زنده بازار Preply.com
                          </div>
                          <p className="mt-1 text-[11px] leading-5 text-[#c7bdd2]">
                            بررسی قیمت و رقبای صفحه اول برای {selectedTargetLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={scanningMarket}
                          onClick={handleQuickMarketScan}
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-4 py-2.5 text-xs font-extrabold text-emerald-200"
                        >
                          <Globe2
                            className={`h-3.5 w-3.5 ${
                              scanningMarket ? "animate-spin" : ""
                            }`}
                          />
                          {scanningMarket ? "در حال اسکن..." : "اسکن زنده بازار"}
                        </button>
                      </div>

                      {previewMarket && (
                        <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-emerald-400/20 bg-[#090512]/80 p-2.5 text-center text-[11px]">
                          <div>
                            <div className="font-black text-emerald-300">
                              {previewMarket.sampled_count > 0
                                ? `${previewMarket.sampled_count} رقیب`
                                : "بنچمارک"}
                            </div>
                            <div className="text-[10px] text-[#9e93a8]">منبع</div>
                          </div>
                          <div>
                            <div dir="ltr" className="font-black text-white">
                              ${previewMarket.price_median_usd}
                            </div>
                            <div className="text-[10px] text-[#9e93a8]">میانه</div>
                          </div>
                          <div>
                            <div dir="ltr" className="font-black text-[#e2b6ff]">
                              ${previewMarket.suggested_entry_usd}
                            </div>
                            <div className="text-[10px] text-[#9e93a8]">ورود پیشنهادی</div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => goToStep(2)}
                        className="veloa-btn-glow w-full rounded-full px-6 py-3 text-xs font-extrabold sm:w-auto sm:text-sm"
                      >
                        ادامه به مصاحبه تخصصی (مرحله ۲) ←
                      </button>
                    </div>
                  </div>
                )}

                {/* ================= STEP 2: SPECIALIZED TEACHING INTERVIEW ================= */}
                {step === 2 && (
                  <div className="space-y-5">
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
                              onClick={() =>
                                toggleMulti(targetAudience, setTargetAudience, item)
                              }
                              className={`rounded-full border px-3.5 py-2 text-xs font-bold transition ${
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
                              onClick={() =>
                                toggleMulti(targetLevels, setTargetLevels, item)
                              }
                              className={`rounded-full border px-3.5 py-2 text-xs font-bold transition ${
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
                        ۳. تخصص‌های اصلی و آزمون‌ها:
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {SPECIALTY_OPTIONS.map((item) => {
                          const active = specialties.includes(item);
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() =>
                                toggleMulti(specialties, setSpecialties, item)
                              }
                              className={`rounded-full border px-3.5 py-2 text-xs font-bold transition ${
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

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="min-w-0">
                        <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                          ۴. مدارک، گواهی‌نامه‌ها و تحصیلات
                        </label>
                        <input
                          value={certificationsText}
                          onChange={(e) => setCertificationsText(e.target.value)}
                          placeholder="مثلاً: CELTA، Goethe C1، IELTS 8.0"
                          className="veloa-input h-12 w-full rounded-xl px-3.5 text-xs sm:h-11"
                        />
                      </div>

                      <div className="min-w-0">
                        <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                          ۵. لحن و شخصیت دلخواه متن پروفایل
                        </label>
                        <select
                          value={tonePreference}
                          onChange={(e) => setTonePreference(e.target.value)}
                          className="veloa-input h-12 w-full rounded-xl px-3 text-xs sm:h-11"
                        >
                          {TONE_OPTIONS.map((t) => (
                            <option
                              key={t.id}
                              value={t.id}
                              className="bg-[#140e22]"
                            >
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
                        placeholder="مثلاً: ۷۰٪ کلاس مکالمه واقعی با سناریوی زندگی و کار است؛ از کتاب‌های Speakout/Menschen و فایل اختصاصی استفاده می‌کنم..."
                        className="veloa-input w-full rounded-xl p-3.5 text-xs leading-6"
                      />
                    </div>

                    <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:items-center sm:justify-between">
                      <button
                        type="button"
                        onClick={() => goToStep(1)}
                        className="w-full rounded-full border border-purple-300/20 bg-white/5 px-5 py-3 text-xs font-bold text-[#d2cbd8] sm:w-auto sm:py-2.5"
                      >
                        → مرحله قبل
                      </button>
                      <button
                        type="button"
                        onClick={() => goToStep(3)}
                        className="veloa-btn-glow w-full rounded-full px-6 py-3 text-xs font-extrabold sm:w-auto sm:py-2.5 sm:text-sm"
                      >
                        ادامه به داستان شخصی و تولید (مرحله ۳) ←
                      </button>
                    </div>
                  </div>
                )}

                {/* ================= STEP 3: UNIQUE STORY, EXISTING BIO & GENERATE ================= */}
                {step === 3 && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                        ۷. سابقه تدریس و دستاوردهای ملموس شما:
                      </label>
                      <textarea
                        rows={2}
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                        placeholder="مثلاً: ۴ سال سابقه تدریس آنلاین به بیش از ۶۰ زبان‌آموز، کمک به قبولی ۱۵ نفر در آزمون و مصاحبه کاری..."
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
                        placeholder="مثلاً: خودم این زبان را از صفر تا C1 یاد گرفتم، بنابراین دقیقاً می‌دانم زبان‌آموز کجا گیر می‌کند..."
                        className="veloa-input w-full rounded-xl p-3.5 text-xs leading-6"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="min-w-0">
                        <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                          عنوان فعلی پروفایل (اختیاری)
                        </label>
                        <input
                          dir="ltr"
                          value={existingHeadline}
                          onChange={(e) => setExistingHeadline(e.target.value)}
                          placeholder="Friendly tutor for everyone"
                          className="veloa-input h-12 w-full rounded-xl px-3 text-left text-xs sm:h-11"
                        />
                      </div>
                      <div className="min-w-0">
                        <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                          خلاصه بیوگرافی فعلی (اختیاری)
                        </label>
                        <input
                          dir="ltr"
                          value={existingBio}
                          onChange={(e) => setExistingBio(e.target.value)}
                          placeholder="Paste current bio to audit..."
                          className="veloa-input h-12 w-full rounded-xl px-3 text-left text-xs sm:h-11"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                      <button
                        type="button"
                        onClick={() => goToStep(2)}
                        className="w-full rounded-full border border-purple-300/20 bg-white/5 px-5 py-3 text-xs font-bold text-[#d2cbd8] sm:w-auto sm:py-2.5"
                      >
                        → مرحله قبل
                      </button>

                      <button
                        type="submit"
                        disabled={loading}
                        className="veloa-btn-glow inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-xs font-extrabold text-white disabled:opacity-60 sm:w-auto sm:px-7 sm:text-sm"
                      >
                        <Sparkles className="h-4 w-4 shrink-0" />
                        <span>
                          {loading
                            ? "در حال اسکن Preply و نوشتن پروفایل..."
                            : "بررسی زنده Preply و ساخت پروفایل اختصاصی"}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </form>

              {/* Desktop Sticky Blueprint & Live Market Radar Sidebar */}
              <aside className="hidden space-y-4 lg:sticky lg:top-[132px] lg:col-span-4 lg:block">
                <div className="veloa-card rounded-[26px] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#e2b6ff]">
                      خلاصه زنده پروفایل شما
                    </span>
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-300">
                      آمادگی {readinessPct}٪
                    </span>
                  </div>

                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      style={{ width: `${readinessPct}%` }}
                      className="h-full rounded-full bg-gradient-to-l from-[#b267f0] to-[#34d399] transition-all duration-300"
                    />
                  </div>

                  <dl className="mt-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2 border-b border-purple-300/10 pb-2">
                      <dt className="text-[#9e93a8]">زبان تدریس:</dt>
                      <dd className="font-bold text-white">{selectedTargetLabel}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-b border-purple-300/10 pb-2">
                      <dt className="text-[#9e93a8]">کشور و تایم‌زون:</dt>
                      <dd className="truncate font-bold text-white" dir="ltr">
                        {regionCountry} • {timezone}
                      </dd>
                    </div>
                    <div className="border-b border-purple-300/10 pb-2">
                      <dt className="mb-1 text-[#9e93a8]">زبان‌های واسط:</dt>
                      <dd className="flex flex-wrap gap-1">
                        {spokenLanguages.map((s) => (
                          <span
                            key={s.lang}
                            dir="ltr"
                            className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-bold text-[#e2b6ff]"
                          >
                            {s.lang} ({s.level})
                          </span>
                        ))}
                      </dd>
                    </div>
                    <div>
                      <dt className="mb-1 text-[#9e93a8]">تخصص‌های انتخابی:</dt>
                      <dd className="flex flex-wrap gap-1">
                        {specialties.slice(0, 3).map((sp) => (
                          <span
                            key={sp}
                            className="rounded-md bg-purple-500/15 px-2 py-0.5 text-[10px] font-bold text-[#e8def2]"
                          >
                            {sp}
                          </span>
                        ))}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Desktop Live Preply Market Radar Card */}
                <div className="rounded-[26px] border border-emerald-400/25 bg-gradient-to-b from-emerald-950/30 to-[#0e0918] p-5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
                    <Radar className="h-4 w-4" />
                    رادار زنده بازار Preply.com
                  </div>
                  <p className="mt-1.5 text-[11px] leading-5 text-[#c7bdd2]">
                    قیمت و رقبای واقعی صفحه اول Preply برای {selectedTargetLabel} را همین الان ببینید.
                  </p>

                  <button
                    type="button"
                    disabled={scanningMarket}
                    onClick={handleQuickMarketScan}
                    className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-4 py-2.5 text-xs font-extrabold text-emerald-200 transition hover:bg-emerald-500/30"
                  >
                    <Globe2
                      className={`h-3.5 w-3.5 ${scanningMarket ? "animate-spin" : ""}`}
                    />
                    {scanningMarket ? "در حال اسکن زنده..." : "اسکن زنده بازار Preply"}
                  </button>

                  {previewMarket && (
                    <div className="mt-4 space-y-2 rounded-2xl border border-emerald-400/20 bg-[#080510]/85 p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[#aea4b4]">منبع تحلیل:</span>
                        <span className="font-extrabold text-emerald-300">
                          {previewMarket.sampled_count > 0
                            ? `${previewMarket.sampled_count} رقیب زنده صفحه ۱`
                            : "بنچمارک به‌روز"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#aea4b4]">میانه قیمت بازار:</span>
                        <span dir="ltr" className="font-black text-white">
                          ${previewMarket.price_median_usd}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#aea4b4]">نرخ ورود هوشمند:</span>
                        <span dir="ltr" className="font-black text-[#e2b6ff]">
                          ${previewMarket.suggested_entry_usd}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="mt-3 flex items-center gap-1.5 text-[10px] text-emerald-200/80">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>پس از ساخت پروفایل، هر بخش را با چت AI اصلاح کنید</span>
                  </div>
                </div>
              </aside>
            </div>

            {draft && (
              <div ref={resultRef} className="scroll-mt-32">
                <ProfileAuditLockCard
                  draft={draft}
                  onUnlockClick={handleDevUnlock}
                  onDraftUpdated={setDraft}
                  unlocking={unlocking}
                />
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
