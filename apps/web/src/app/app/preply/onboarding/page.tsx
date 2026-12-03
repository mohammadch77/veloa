"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { PreplyAppNav } from "@/components/preply/PreplyAppNav";
import { ProfileAuditLockCard } from "@/components/preply/ProfileAuditLockCard";
import {
  devUnlockPreplyProfile,
  generatePreplyProfile,
  getStoredToken,
  requestOtp,
  savePreplyOnboarding,
  verifyOtp,
  type ProfileDraftOut,
} from "@/lib/api";

const TARGET_LANGUAGES = [
  { code: "en", label: "انگلیسی (English)" },
  { code: "de", label: "آلمانی (German)" },
  { code: "fr", label: "فرانسوی (French)" },
  { code: "es", label: "اسپانیایی (Spanish)" },
  { code: "fa", label: "فارسی (Persian)" },
  { code: "tr", label: "ترکی (Turkish)" },
  { code: "ar", label: "عربی (Arabic)" },
  { code: "it", label: "ایتالیایی (Italian)" },
];

export default function PreplyOnboardingPage() {
  const [isAuthed, setIsAuthed] = useState<boolean>(() => Boolean(getStoredToken()));
  const [phone, setPhone] = useState("+989121234567");
  const [fullName, setFullName] = useState("سارا محمدی");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  // Onboarding form state
  const [targetLang, setTargetLang] = useState("de");
  const [nativeLang, setNativeLang] = useState("fa");
  const [regionCountry, setRegionCountry] = useState("Iran");
  const [timezone, setTimezone] = useState("Asia/Tehran");
  const [isNative, setIsNative] = useState(false);
  const [reviews, setReviews] = useState(0);
  const [experience, setExperience] = useState("");
  const [existingHeadline, setExistingHeadline] = useState("");

  const [loading, setLoading] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProfileDraftOut | null>(null);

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
      setError(
        err instanceof Error
          ? `${err.message} — مطمئن شوید سرور بک‌اند روی پورت 8000 اجراست.`
          : "خطا در ارسال کد"
      );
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
    } catch (err) {
      setError(err instanceof Error ? err.message : "کد تایید نامعتبر است");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await savePreplyOnboarding({
        target_language: targetLang,
        native_language: nativeLang,
        spoken_languages: [{ lang: nativeLang, level: "native" }],
        region_country: regionCountry,
        timezone,
        is_native_speaker: isNative,
        experience_summary: experience,
        certifications: [],
        preply_review_count: reviews,
      });
      const res = await generatePreplyProfile({
        existing_headline: existingHeadline || undefined,
      });
      setDraft(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در تولید پروفایل");
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = async () => {
    setError(null);
    setUnlocking(true);
    try {
      const unlocked = await devUnlockPreplyProfile();
      setDraft(unlocked);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در باز کردن نسخه کامل");
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <PreplyAppNav active="profile" />
        <div className="mb-6">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700">
            ماژول ۱ • استودیوی بازار و ساخت پروفایل Preply
          </span>
          <h1 className="mt-2.5 text-2xl font-extrabold text-slate-900">
            تحلیل ریجن، قیمت‌گذاری و ساخت پروفایل در ۶۰ ثانیه
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            فرم کوتاه زیر را پر کنید تا نمره پروفایل، قیمت ورود، عنوان حرفه‌ای و پیش‌نمایش معرفی شما
            فوری ساخته شود.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
            {error}
          </div>
        )}

        {/* Step 1: Quick OTP Signup (Activates Free Forever Hook) */}
        {!isAuthed ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-extrabold text-slate-900">
              ورود سریع با شماره موبایل (فعال‌سازی حساب رایگان دائمی)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              پس از ورود، ۱ پیش‌نمایش تحلیل پروفایل + ۸ پاسخ چت ماهانه + آلارم تلگرام رایگان فعال می‌شود.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">نام و نام خانوادگی</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">شماره موبایل (با کد کشور)</label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-left text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {!otpSent ? (
              <button
                type="button"
                disabled={loading}
                onClick={handleRequestOtp}
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-extrabold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {loading ? "در حال ارسال..." : "دریافت کد تایید"}
              </button>
            ) : (
              <div className="mt-5 space-y-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                {devOtpHint && (
                  <div className="text-xs font-bold text-indigo-800">
                    کد تست محیط لوکال: <span className="tabular-nums font-mono">{devOtpHint}</span>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    dir="ltr"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="کد ۶ رقمی"
                    className="h-11 w-40 rounded-xl border border-slate-300 bg-white px-3.5 text-center font-mono text-base font-bold tracking-widest"
                  />
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleVerifyOtp}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-extrabold text-white hover:bg-emerald-700"
                  >
                    تایید و ورود به استودیو
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : !draft ? (
          /* Step 2: 60-Second Onboarding Form */
          <form
            onSubmit={handleGenerate}
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  کدام زبان را تدریس می‌کنید؟
                </label>
                <select
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  {TARGET_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  زبان مادری / زبان واسط (Also Speaks)
                </label>
                <select
                  value={nativeLang}
                  onChange={(e) => setNativeLang(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  {TARGET_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">کشور / ریجن فعلی</label>
                <input
                  type="text"
                  value={regionCountry}
                  onChange={(e) => setRegionCountry(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">تایم‌زون (IANA)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-left text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  تعداد ریویوهای فعلی در Preply
                </label>
                <input
                  type="number"
                  min={0}
                  value={reviews}
                  onChange={(e) => setReviews(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>

              <div className="flex items-end">
                <label className="flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={isNative}
                    onChange={(e) => setIsNative(e.target.checked)}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  گویش‌ور بومی (Native Speaker) زبان هدف هستم
                </label>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                سابقه تدریس، مدارک یا تخصص (حتی غیررسمی)
              </label>
              <textarea
                rows={3}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="مثلاً: ۲ سال تدریس خصوصی مکالمه، آمادگی آزمون Goethe یا IELTS، یا تجربه کار در محیط بین‌المللی..."
                className="w-full rounded-xl border border-slate-300 p-3.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                عنوان فعلی پروفایل شما در Preply (اختیاری — برای نمره‌دهی)
              </label>
              <input
                type="text"
                dir="auto"
                value={existingHeadline}
                onChange={(e) => setExistingHeadline(e.target.value)}
                placeholder="اگر هنوز پروفایل نساخته‌اید، خالی بگذارید"
                className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-extrabold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-700 disabled:opacity-60 sm:w-auto sm:px-8"
            >
              <Sparkles className="h-4 w-4" />
              {loading ? "در حال تحلیل بازار و ساخت پروفایل..." : "تحلیل رایگان و ساخت پروفایل"}
            </button>
          </form>
        ) : (
          /* Step 3: Result View (Audit + Pricing Ladder + Locked/Unlocked Profile + Teleprompter) */
          <ProfileAuditLockCard
            draft={draft}
            onUnlockClick={handleUnlock}
            unlocking={unlocking}
          />
        )}
      </main>
    </div>
  );
}
