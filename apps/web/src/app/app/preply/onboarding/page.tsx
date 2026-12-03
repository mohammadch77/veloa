"use client";

import { useEffect, useState } from "react";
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
  const [isAuthed, setIsAuthed] = useState<boolean>(false);
  const [phone, setPhone] = useState("+989121234567");
  const [fullName, setFullName] = useState("سارا محمدی");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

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

  useEffect(() => {
    setIsAuthed(Boolean(getStoredToken()));
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get("lang");
    const qExp = params.get("exp");
    if (qLang) setTargetLang(qLang);
    if (qExp) setExperience(qExp);
  }, []);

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
    <div className="min-h-screen bg-[#08060c] pb-28 text-[#f9f7fa]">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <PreplyAppNav active="profile" />

        <div className="mb-6">
          <span className="veloa-glass rounded-full px-3.5 py-1 text-xs font-extrabold text-[#d7b8ff]">
            ماژول ۱ • استودیوی بازار و ساخت پروفایل Preply
          </span>
          <h1 className="veloa-gradient-text mt-3 text-2xl font-extrabold sm:text-3xl">
            تحلیل ریجن، قیمت‌گذاری و ساخت پروفایل در ۶۰ ثانیه
          </h1>
          <p className="mt-1.5 text-sm text-[#aea4b4]">
            مشخصات خود را وارد کنید تا نمره پروفایل، قیمت ورود، عنوان حرفه‌ای و پیش‌نمایش معرفی شما
            فوری ساخته شود.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
            {error}
          </div>
        )}

        {!isAuthed ? (
          <div className="veloa-beam-border veloa-card rounded-[26px] p-6">
            <h2 className="text-base font-extrabold text-white">
              ورود سریع با شماره موبایل (فعال‌سازی حساب رایگان دائمی)
            </h2>
            <p className="mt-1 text-xs text-[#aea4b4]">
              پس از ورود، ۱ پیش‌نمایش تحلیل پروفایل + ۸ پاسخ چت ماهانه + آلارم تلگرام رایگان فعال می‌شود.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">نام و نام خانوادگی</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="veloa-input h-11 w-full rounded-xl px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">شماره موبایل (با کد کشور)</label>
                <input
                  type="tel"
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
                className="veloa-btn-glow mt-5 inline-flex h-11 items-center gap-2 rounded-full px-7 text-sm font-extrabold text-white disabled:opacity-60"
              >
                {loading ? "در حال ارسال..." : "دریافت کد تایید"}
              </button>
            ) : (
              <div className="mt-5 space-y-3 rounded-2xl border border-purple-400/25 bg-purple-500/10 p-4">
                {devOtpHint && (
                  <div className="text-xs font-bold text-[#e2b6ff]">
                    کد تایید آزمایشی: <span className="tabular-nums font-mono text-white">{devOtpHint}</span>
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
                    className="veloa-input h-11 w-40 rounded-xl px-3.5 text-center font-mono text-base font-bold tracking-widest"
                  />
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleVerifyOtp}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-emerald-600 px-6 text-sm font-extrabold text-white shadow-[0_6px_20px_rgba(5,150,105,0.4)] hover:bg-emerald-500"
                  >
                    تایید و ورود به استودیو
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : !draft ? (
          <form onSubmit={handleGenerate} className="veloa-card space-y-5 rounded-[26px] p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  کدام زبان را تدریس می‌کنید؟
                </label>
                <select
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="veloa-input h-11 w-full rounded-xl px-3 text-sm"
                >
                  {TARGET_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code} className="bg-[#15101d]">
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  زبان مادری / زبان واسط (Also Speaks)
                </label>
                <select
                  value={nativeLang}
                  onChange={(e) => setNativeLang(e.target.value)}
                  className="veloa-input h-11 w-full rounded-xl px-3 text-sm"
                >
                  {TARGET_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code} className="bg-[#15101d]">
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">کشور / ریجن فعلی</label>
                <input
                  type="text"
                  value={regionCountry}
                  onChange={(e) => setRegionCountry(e.target.value)}
                  className="veloa-input h-11 w-full rounded-xl px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">تایم‌زون (IANA)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="veloa-input h-11 w-full rounded-xl px-3.5 text-left text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  تعداد ریویوهای فعلی در Preply
                </label>
                <input
                  type="number"
                  min={0}
                  value={reviews}
                  onChange={(e) => setReviews(Number(e.target.value))}
                  className="veloa-input h-11 w-full rounded-xl px-3.5 text-sm"
                />
              </div>

              <div className="flex items-end">
                <label className="flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl border border-purple-300/15 bg-white/5 px-3.5 text-xs font-bold text-[#e2d9ec]">
                  <input
                    type="checkbox"
                    checked={isNative}
                    onChange={(e) => setIsNative(e.target.checked)}
                    className="h-4 w-4 accent-purple-500"
                  />
                  گویش‌ور بومی (Native Speaker) زبان هدف هستم
                </label>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                سابقه تدریس، مدارک یا تخصص (حتی غیررسمی)
              </label>
              <textarea
                rows={3}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="مثلاً: ۲ سال تدریس خصوصی مکالمه، آمادگی آزمون Goethe یا IELTS، یا تجربه کار در محیط بین‌المللی..."
                className="veloa-input w-full rounded-xl p-3.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                عنوان فعلی پروفایل شما در Preply (اختیاری — برای نمره‌دهی)
              </label>
              <input
                type="text"
                dir="auto"
                value={existingHeadline}
                onChange={(e) => setExistingHeadline(e.target.value)}
                placeholder="اگر هنوز پروفایل نساخته‌اید، خالی بگذارید"
                className="veloa-input h-11 w-full rounded-xl px-3.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="veloa-btn-glow inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-extrabold text-white disabled:opacity-60 sm:w-auto sm:px-8"
            >
              <Sparkles className="h-4 w-4" />
              {loading ? "در حال تحلیل بازار و ساخت پروفایل..." : "تحلیل رایگان و ساخت پروفایل"}
            </button>
          </form>
        ) : (
          <ProfileAuditLockCard draft={draft} onUnlockClick={handleUnlock} unlocking={unlocking} />
        )}
      </main>
    </div>
  );
}
