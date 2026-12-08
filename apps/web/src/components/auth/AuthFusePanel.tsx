"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Gift,
  Home,
  KeyRound,
  Lock,
  LogIn,
  MessageSquareCode,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
  XCircle,
  Zap,
} from "lucide-react";
import { VeloaLogo } from "@/components/VeloaLogo";
import {
  ApiError,
  completeForgotPassword,
  completeRegister,
  loginWithPassword,
  requestForgotOtp,
  requestLoginOtp,
  requestRegisterOtp,
  verifyForgotOtp,
  verifyLoginOtp,
  verifyRegisterOtp,
  type AuthOtpSentOut,
} from "@/lib/api";

type AuthView =
  | { kind: "login-password" }
  | { kind: "login-otp-phone" }
  | { kind: "login-otp-code"; sent: AuthOtpSentOut & { at: number } }
  | { kind: "register-phone" }
  | { kind: "register-code"; sent: AuthOtpSentOut & { at: number } }
  | { kind: "register-password"; phone: string; masked: string; proofToken: string }
  | { kind: "forgot-phone" }
  | { kind: "forgot-code"; sent: AuthOtpSentOut & { at: number } }
  | { kind: "forgot-password"; phone: string; masked: string; proofToken: string };

const DIGIT_MAP: Record<string, string> = {
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9",
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
};

function toLatinDigits(raw: string): string {
  return raw.replace(/[۰-۹٠-٩]/g, (ch) => DIGIT_MAP[ch] ?? ch);
}

/**
 * Avina-grade mobile UX: keeps focused inputs smoothly centered above the virtual keyboard.
 */
function useKeepFocusedFieldInView() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onFocus = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      if (!t.matches("input")) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        t.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      }, 280);
    };
    el.addEventListener("focusin", onFocus);
    return () => {
      clearTimeout(timer);
      el.removeEventListener("focusin", onFocus);
    };
  }, []);
  return ref;
}

/**
 * Auth-Fuse signature character-by-character typewriter effect with blinking cursor.
 */
function TypewriterQuote({ text }: { text: string }) {
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    setDisplayed("");
    let idx = 0;
    const interval = setInterval(() => {
      idx += 1;
      setDisplayed(text.slice(0, idx));
      if (idx >= text.length) clearInterval(interval);
    }, 34);
    return () => clearInterval(interval);
  }, [text]);

  return (
    <p className="min-h-[3.2rem] text-sm font-bold leading-7 text-white sm:text-base">
      «{displayed}
      <span className="mr-0.5 inline-block animate-pulse text-[#d7b8ff]">|</span>»
    </p>
  );
}

function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="mb-5 flex items-center justify-between gap-2">
      {steps.map((label, i) => {
        const stepNum = i + 1;
        const done = stepNum < current;
        const active = stepNum === current;
        return (
          <li key={label} className="flex flex-1 items-center gap-1.5">
            <span
              className={`tabular-nums flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold transition ${
                done
                  ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40"
                  : active
                  ? "bg-purple-500/25 text-white ring-1 ring-purple-400/60 shadow-[0_0_14px_rgba(168,85,247,0.45)]"
                  : "bg-white/[0.05] text-[#7c758a] ring-1 ring-white/[0.08]"
              }`}
            >
              {done ? "✓" : stepNum}
            </span>
            <span
              className={`truncate text-[11px] font-bold ${
                active
                  ? "text-white"
                  : done
                  ? "text-emerald-300"
                  : "text-[#7c758a]"
              }`}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function PasswordInputField({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  labelAction,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  autoComplete?: string;
  labelAction?: React.ReactNode;
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-bold text-[#d2cbd8]">
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative">
        <Lock className="pointer-events-none absolute top-3 right-3.5 h-4 w-4 text-[#7c758a]" />
        <input
          id={id}
          type={visible ? "text" : "password"}
          dir="ltr"
          required
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="veloa-input h-11 w-full rounded-2xl pr-10 pl-11 text-left text-sm transition focus:bg-[#171225]"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
          className="absolute inset-y-0 left-0 flex w-10 items-center justify-center text-[#8a8298] transition hover:text-white"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {hint && <p className="mt-1 text-[11px] text-[#8a8298]">{hint}</p>}
    </div>
  );
}

function OtpVerifySubForm({
  sent,
  title,
  submitLabel,
  loading,
  error,
  onEditPhone,
  onResend,
  onSubmitCode,
}: {
  sent: AuthOtpSentOut & { at: number };
  title: string;
  submitLabel: string;
  loading: boolean;
  error: string | null;
  onEditPhone: () => void;
  onResend: () => Promise<void>;
  onSubmitCode: (code: string) => Promise<void>;
}) {
  const [code, setCode] = useState(sent.dev_otp_code || "");
  const [secondsLeft, setSecondsLeft] = useState(sent.resend_after_seconds || 60);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    setCode(sent.dev_otp_code || "");
    setSecondsLeft(sent.resend_after_seconds || 60);
  }, [sent]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [secondsLeft]);

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = toLatinDigits(code).replace(/\D/g, "");
    if (cleaned.length !== 6) return;
    await onSubmitCode(cleaned);
  };

  const handleResendClick = async () => {
    setResending(true);
    try {
      await onResend();
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="veloa-fade-up space-y-4">
      <div>
        <h2 className="text-xl font-black text-white">{title}</h2>
        <p className="mt-1 text-xs leading-6 text-[#9e93a8]">
          کد ۶ رقمی ارسال‌شده به شماره{" "}
          <span dir="ltr" className="font-mono font-bold text-[#e2b6ff]">
            {sent.masked}
          </span>{" "}
          را وارد کنید.
        </p>
      </div>

      {sent.dev_otp_code && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
          <span>
            کد تأیید تستی:{" "}
            <strong dir="ltr" className="font-mono text-sm text-white">
              {sent.dev_otp_code}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setCode(sent.dev_otp_code || "")}
            className="rounded-lg border border-emerald-400/35 bg-emerald-500/20 px-2.5 py-1 text-[10px] font-extrabold text-emerald-100 hover:bg-emerald-500/30"
          >
            جایگذاری
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/12 px-3.5 py-2.5 text-xs font-bold text-rose-200">
          <XCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
            کد تأیید ۶ رقمی
          </label>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            dir="ltr"
            maxLength={6}
            required
            value={code}
            onChange={(e) =>
              setCode(toLatinDigits(e.target.value).replace(/\D/g, "").slice(0, 6))
            }
            placeholder="• • • • • •"
            className="veloa-input h-12 w-full rounded-2xl px-4 text-center font-mono text-xl font-black tracking-[0.42em]"
          />
        </div>

        <button
          type="submit"
          disabled={loading || code.length !== 6}
          className="veloa-btn-glow flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold text-white disabled:opacity-55"
        >
          <CheckCircle2 className="h-4 w-4" />
          {loading ? "در حال بررسی..." : submitLabel}
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
        <button
          type="button"
          onClick={onEditPhone}
          className="inline-flex items-center gap-1 font-bold text-[#b7aac6] transition hover:text-white"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          ویرایش شماره موبایل
        </button>

        {secondsLeft > 0 ? (
          <span className="tabular-nums text-[#8a8298]">
            ارسال مجدد تا {secondsLeft} ثانیه
          </span>
        ) : (
          <button
            type="button"
            disabled={resending}
            onClick={handleResendClick}
            className="inline-flex items-center gap-1 font-extrabold text-[#e2b6ff] hover:underline"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`} />
            ارسال مجدد کد
          </button>
        )}
      </div>
    </div>
  );
}

export interface AuthFusePanelProps {
  initialMode?: "login" | "register";
  initialRefCode?: string;
  onAuthenticated: () => void | Promise<void>;
}

export function AuthFusePanel({
  initialMode = "login",
  initialRefCode = "",
  onAuthenticated,
}: AuthFusePanelProps) {
  const keepInViewRef = useKeepFocusedFieldInView();

  const [view, setView] = useState<AuthView>(() =>
    initialMode === "register"
      ? { kind: "register-phone" }
      : { kind: "login-password" }
  );

  // Shared state preserved cleanly across all mode transitions (Avina UX)
  const [phone, setPhone] = useState("");
  const [referralCode, setReferralCode] = useState(initialRefCode);
  const [loginPass, setLoginPass] = useState("");
  const [fullName, setFullName] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; status?: number } | null>(
    null
  );
  const [notice, setNotice] = useState<string | null>(null);

  // Subtle interactive 3D parallax state for the Animated Veloa AI Robot showcase
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const switchView = useCallback(
    (target: AuthView, opts?: { keepNotice?: boolean }) => {
      setError(null);
      if (!opts?.keepNotice) setNotice(null);
      setView(target);
    },
    []
  );

  const showPrimaryTabs =
    view.kind === "login-password" ||
    view.kind === "login-otp-phone" ||
    view.kind === "register-phone";
  const isRegisterTab = view.kind.startsWith("register-");

  // Dynamic Auth-Fuse Typewriter quote matched to current auth mode
  const activeQuote = useMemo(() => {
    if (view.kind.startsWith("register-")) {
      return "حساب خود را بسازید و فصل جدیدی از درآمد دلاری هوشمند را با ایجنت‌های ولوآ آغاز کنید.";
    }
    if (view.kind.startsWith("forgot-")) {
      return "امنیت حساب شما اولویت ماست؛ در چند ثانیه رمز عبور جدیدتان را تنظیم کنید.";
    }
    if (view.kind.startsWith("login-otp")) {
      return "ورود سریع و بدون دغدغه با کد پیامکی یک‌بارمصرف — مستقیم به میز کار هوشمند شما.";
    }
    return "خوش برگشتید! ایجنت‌های هوشمند ولوآ آماده‌اند تا پروفایل، چت و کلاس‌های شما را جلو ببرند.";
  }, [view.kind]);

  const activeBadge = useMemo(() => {
    if (view.kind.startsWith("register-")) return "عضویت سریع ۳ مرحله‌ای";
    if (view.kind.startsWith("forgot-")) return "بازیابی امن رمز عبور";
    if (view.kind.startsWith("login-otp")) return "ورود پیامکی OTP";
    return "دستیار هوشمند ۲۴/۷ آنلاین";
  }, [view.kind]);

  // Password strength heuristic
  const passStrength = useMemo(() => {
    if (!newPass) return { score: 0, label: "", cls: "" };
    let score = 1;
    if (newPass.length >= 6) score = 2;
    if (newPass.length >= 8 && (/[A-Za-z]/.test(newPass) && /\d/.test(newPass))) {
      score = 3;
    }
    if (newPass.length >= 10 && /[^A-Za-z0-9]/.test(newPass)) score = 4;
    const meta = [
      { label: "", cls: "" },
      { label: "ضعیف (حداقل ۶ کاراکتر)", cls: "bg-rose-500 text-rose-300" },
      { label: "مناسب", cls: "bg-amber-400 text-amber-200" },
      { label: "قوی", cls: "bg-emerald-400 text-emerald-300" },
      { label: "بسیار قوی", cls: "bg-purple-400 text-[#e2b6ff]" },
    ][score];
    return { score, ...meta };
  }, [newPass]);

  const extractErr = (err: unknown, fallback: string) => {
    if (err instanceof ApiError) {
      return { message: err.message, status: err.status };
    }
    return { message: err instanceof Error ? err.message : fallback };
  };

  // ---- Flow 1: Login with Phone + Password ----
  const handleLoginPassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      await loginWithPassword(toLatinDigits(phone), loginPass);
      await onAuthenticated();
    } catch (err) {
      setError(extractErr(err, "ورود ناموفق بود"));
    } finally {
      setLoading(false);
    }
  };

  // ---- Flow 2: Login with SMS OTP ----
  const handleRequestLoginOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const sent = await requestLoginOtp(toLatinDigits(phone));
      setPhone(sent.phone);
      setView({ kind: "login-otp-code", sent: { ...sent, at: Date.now() } });
    } catch (err) {
      setError(extractErr(err, "ارسال کد پیامکی ناموفق بود"));
    } finally {
      setLoading(false);
    }
  };

  // ---- Flow 3: Register Step 1 (Phone + Optional Referral) ----
  const handleRequestRegisterOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const sent = await requestRegisterOtp(toLatinDigits(phone), referralCode);
      setPhone(sent.phone);
      setView({ kind: "register-code", sent: { ...sent, at: Date.now() } });
    } catch (err) {
      setError(extractErr(err, "ارسال کد تأیید ثبت‌نام ناموفق بود"));
    } finally {
      setLoading(false);
    }
  };

  // ---- Flow 3: Register Step 3 (Complete Name + Password) ----
  const handleCompleteRegister = async (
    e: FormEvent,
    stepData: { phone: string; proofToken: string }
  ) => {
    e.preventDefault();
    setError(null);
    if (newPass.length < 6) {
      setError({ message: "رمز عبور باید حداقل ۶ کاراکتر باشد." });
      return;
    }
    if (newPass !== confirmPass) {
      setError({ message: "رمز عبور و تکرار آن یکسان نیستند." });
      return;
    }
    setLoading(true);
    try {
      await completeRegister({
        phone: stepData.phone,
        proof_token: stepData.proofToken,
        full_name: fullName.trim() || "کاربر ولوآ",
        password: newPass,
        referral_code: referralCode.trim() || undefined,
      });
      await onAuthenticated();
    } catch (err) {
      setError(extractErr(err, "تکمیل ثبت‌نام ناموفق بود"));
    } finally {
      setLoading(false);
    }
  };

  // ---- Flow 4: Forgot Password Step 1 ----
  const handleRequestForgotOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const sent = await requestForgotOtp(toLatinDigits(phone));
      setPhone(sent.phone);
      setView({ kind: "forgot-code", sent: { ...sent, at: Date.now() } });
    } catch (err) {
      setError(extractErr(err, "ارسال کد بازیابی ناموفق بود"));
    } finally {
      setLoading(false);
    }
  };

  // ---- Flow 4: Forgot Password Step 3 ----
  const handleCompleteForgot = async (
    e: FormEvent,
    stepData: { phone: string; proofToken: string }
  ) => {
    e.preventDefault();
    setError(null);
    if (newPass.length < 6) {
      setError({ message: "رمز عبور جدید باید حداقل ۶ کاراکتر باشد." });
      return;
    }
    if (newPass !== confirmPass) {
      setError({ message: "رمز عبور جدید و تکرار آن یکسان نیستند." });
      return;
    }
    setLoading(true);
    try {
      await completeForgotPassword({
        phone: stepData.phone,
        proof_token: stepData.proofToken,
        new_password: newPass,
      });
      await onAuthenticated();
    } catch (err) {
      setError(extractErr(err, "تغییر رمز عبور ناموفق بود"));
    } finally {
      setLoading(false);
    }
  };

  const handleShowcaseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: ny * -9, y: nx * 11 });
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#07050c] text-[#f9f7fa] lg:grid lg:grid-cols-2">
      {/* ================================================================== */}
      {/* COLUMN 1 (RIGHT IN RTL): AUTH-FUSE CLEAN FORM PANEL                */}
      {/* ================================================================== */}
      <div
        ref={keepInViewRef}
        className="relative flex min-h-screen flex-col justify-between px-4 py-6 sm:px-8 lg:px-12 lg:py-8"
      >
        {/* Subtle ambient corner glow */}
        <div className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-purple-600/10 blur-[120px]" />

        {/* Top Bar: Brand + Back Home */}
        <div className="relative z-10 mx-auto flex w-full max-w-[420px] items-center justify-between">
          <Link href="/" className="shrink-0">
            <VeloaLogo />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.09] bg-white/[0.03] px-3 py-1.5 text-[11px] font-bold text-[#c7bdd2] transition hover:border-purple-400/40 hover:text-white"
          >
            <Home className="h-3.5 w-3.5" />
            صفحه اصلی
          </Link>
        </div>

        {/* Mobile-Only Compact Animated Robot Showcase Banner */}
        <div className="relative z-10 mx-auto mt-5 w-full max-w-[420px] overflow-hidden rounded-3xl border border-purple-400/20 bg-gradient-to-l from-[#120b22] via-[#0b0813] to-[#08060e] p-3.5 shadow-[0_12px_36px_rgba(0,0,0,0.45)] lg:hidden">
          <div className="flex items-center gap-3.5">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-purple-400/35 bg-[#05040a] shadow-[0_0_24px_rgba(168,85,247,0.3)]">
              <img
                src="/images/veloa-auth-robot.jpg"
                alt="ربات هوشمند ولوآ"
                className="veloa-robot-float h-full w-full object-cover object-top"
              />
              <div className="veloa-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-purple-400/35 to-transparent" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                {activeBadge}
              </div>
              <p className="mt-1.5 line-clamp-2 text-[11px] leading-5 text-[#d2cbd8]">
                {activeQuote}
              </p>
            </div>
          </div>
        </div>

        {/* Main Centered Auth-Fuse Column */}
        <div className="relative z-10 mx-auto my-auto w-full max-w-[420px] py-6">
          {/* Primary Segmented Tabs (ورود / ثبت‌نام) — Avina Feature */}
          {showPrimaryTabs && (
            <div
              role="tablist"
              aria-label="انتخاب حالت ورود یا ثبت‌نام"
              className="mb-6 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/[0.08] bg-[#0e0b16] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={!isRegisterTab}
                onClick={() => switchView({ kind: "login-password" })}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold transition ${
                  !isRegisterTab
                    ? "bg-gradient-to-l from-purple-600/35 to-purple-500/20 text-white shadow-[inset_0_0_0_1px_rgba(192,132,252,0.4)]"
                    : "text-[#9e93a8] hover:text-white"
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                ورود به حساب
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isRegisterTab}
                onClick={() => switchView({ kind: "register-phone" })}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold transition ${
                  isRegisterTab
                    ? "bg-gradient-to-l from-purple-600/35 to-purple-500/20 text-white shadow-[inset_0_0_0_1px_rgba(192,132,252,0.4)]"
                    : "text-[#9e93a8] hover:text-white"
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                ثبت‌نام جدید
              </button>
            </div>
          )}

          {notice && (
            <div className="mb-4 flex items-center gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/12 px-3.5 py-2.5 text-xs font-bold text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {/* ============================================================ */}
          {/* VIEW 1: LOGIN WITH PHONE + PASSWORD                          */}
          {/* ============================================================ */}
          {view.kind === "login-password" && (
            <div className="veloa-fade-up space-y-5">
              <div>
                <h1 className="text-2xl font-black text-white">
                  ورود به حساب کاربری
                </h1>
                <p className="mt-1 text-xs leading-6 text-[#9e93a8]">
                  شماره موبایل و رمز عبور خود را وارد کنید تا وارد داشبورد شوید.
                </p>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/12 px-3.5 py-2.5 text-xs font-bold leading-5 text-rose-200">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error.message}</span>
                </div>
              )}

              <form onSubmit={handleLoginPassword} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-phone"
                    className="mb-1.5 block text-xs font-bold text-[#d2cbd8]"
                  >
                    شماره موبایل
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute top-3 right-3.5 h-4 w-4 text-[#7c758a]" />
                    <input
                      id="login-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0912 345 6789"
                      className="veloa-input h-11 w-full rounded-2xl pr-10 pl-3.5 text-left text-sm transition focus:bg-[#171225]"
                    />
                  </div>
                </div>

                <PasswordInputField
                  id="login-password"
                  label="رمز عبور"
                  value={loginPass}
                  onChange={setLoginPass}
                  placeholder="رمز عبور خود را وارد کنید"
                  autoComplete="current-password"
                  labelAction={
                    <button
                      type="button"
                      onClick={() => switchView({ kind: "forgot-phone" })}
                      className="text-[11px] font-bold text-[#d7b8ff] transition hover:text-white hover:underline"
                    >
                      فراموشی رمز عبور؟
                    </button>
                  }
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="veloa-btn-glow flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold text-white"
                >
                  <LogIn className="h-4 w-4" />
                  {loading ? "در حال ورود..." : "ورود به حساب کاربری"}
                </button>
              </form>

              {/* Auth-Fuse Hairline Divider */}
              <div className="relative flex items-center justify-center py-0.5 text-xs">
                <div className="absolute inset-x-0 top-1/2 border-t border-white/[0.09]" />
                <span className="relative z-10 bg-[#07050c] px-3 text-[11px] font-bold text-[#7c758a]">
                  یا
                </span>
              </div>

              {/* Secondary OTP Login CTA (Avina parity) */}
              <button
                type="button"
                onClick={() => switchView({ kind: "login-otp-phone" })}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.12] bg-[#0e0b16] text-xs font-extrabold text-white transition hover:border-purple-400/45 hover:bg-[#161026]"
              >
                <MessageSquareCode className="h-4 w-4 text-[#d7b8ff]" />
                ورود با کد پیامکی یک‌بارمصرف
              </button>

              <div className="text-center text-xs text-[#9e93a8]">
                حساب کاربری ندارید؟{" "}
                <button
                  type="button"
                  onClick={() => switchView({ kind: "register-phone" })}
                  className="font-extrabold text-[#e2b6ff] underline-offset-4 hover:underline"
                >
                  ثبت‌نام کنید
                </button>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* VIEW 2: LOGIN WITH SMS OTP — STEP 1 (PHONE)                  */}
          {/* ============================================================ */}
          {view.kind === "login-otp-phone" && (
            <div className="veloa-fade-up space-y-5">
              <div>
                <h1 className="text-2xl font-black text-white">
                  ورود سریع با کد پیامکی
                </h1>
                <p className="mt-1 text-xs leading-6 text-[#9e93a8]">
                  شماره موبایل خود را وارد کنید تا کد ۶ رقمی یک‌بارمصرف برای شما
                  ارسال شود.
                </p>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/12 px-3.5 py-2.5 text-xs font-bold text-rose-200">
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>{error.message}</span>
                </div>
              )}

              <form onSubmit={handleRequestLoginOtp} className="space-y-4">
                <div>
                  <label
                    htmlFor="otp-login-phone"
                    className="mb-1.5 block text-xs font-bold text-[#d2cbd8]"
                  >
                    شماره موبایل
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute top-3 right-3.5 h-4 w-4 text-[#7c758a]" />
                    <input
                      id="otp-login-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0912 345 6789"
                      className="veloa-input h-11 w-full rounded-2xl pr-10 pl-3.5 text-left text-sm transition focus:bg-[#171225]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="veloa-btn-glow flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold text-white"
                >
                  <KeyRound className="h-4 w-4" />
                  {loading ? "در حال ارسال کد..." : "دریافت کد پیامکی"}
                </button>
              </form>

              <div className="relative flex items-center justify-center py-0.5 text-xs">
                <div className="absolute inset-x-0 top-1/2 border-t border-white/[0.09]" />
                <span className="relative z-10 bg-[#07050c] px-3 text-[11px] font-bold text-[#7c758a]">
                  یا
                </span>
              </div>

              <button
                type="button"
                onClick={() => switchView({ kind: "login-password" })}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.12] bg-[#0e0b16] text-xs font-extrabold text-white transition hover:border-purple-400/45 hover:bg-[#161026]"
              >
                <Lock className="h-4 w-4 text-[#d7b8ff]" />
                ورود با رمز عبور
              </button>
            </div>
          )}

          {/* ============================================================ */}
          {/* VIEW 3: LOGIN WITH SMS OTP — STEP 2 (CODE)                   */}
          {/* ============================================================ */}
          {view.kind === "login-otp-code" && (
            <OtpVerifySubForm
              key={view.sent.at}
              sent={view.sent}
              title="تأیید کد پیامکی ورود"
              submitLabel="تأیید و ورود به داشبورد"
              loading={loading}
              error={error?.message || null}
              onEditPhone={() => switchView({ kind: "login-otp-phone" })}
              onResend={async () => {
                setError(null);
                try {
                  const sent = await requestLoginOtp(view.sent.phone);
                  setView({
                    kind: "login-otp-code",
                    sent: { ...sent, at: Date.now() },
                  });
                } catch (err) {
                  setError(extractErr(err, "ارسال مجدد ناموفق بود"));
                }
              }}
              onSubmitCode={async (code) => {
                setError(null);
                setLoading(true);
                try {
                  await verifyLoginOtp(view.sent.phone, code);
                  await onAuthenticated();
                } catch (err) {
                  setError(extractErr(err, "کد تأیید نامعتبر است"));
                } finally {
                  setLoading(false);
                }
              }}
            />
          )}

          {/* ============================================================ */}
          {/* VIEW 4: REGISTER — STEP 1 (PHONE + OPTIONAL REFERRAL)        */}
          {/* ============================================================ */}
          {view.kind === "register-phone" && (
            <div className="veloa-fade-up space-y-5">
              <Stepper steps={["شماره موبایل", "کد تأیید", "رمز عبور"]} current={1} />
              <div>
                <h1 className="text-2xl font-black text-white">
                  ایجاد حساب کاربری ولوآ
                </h1>
                <p className="mt-1 text-xs leading-6 text-[#9e93a8]">
                  شماره موبایل خود را وارد کنید تا کد تأیید برای فعال‌سازی حساب
                  ارسال شود.
                </p>
              </div>

              {error && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/12 px-3.5 py-2.5 text-xs font-bold text-rose-200">
                  <span className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 shrink-0" />
                    {error.message}
                  </span>
                  {error.status === 409 && (
                    <button
                      type="button"
                      onClick={() => switchView({ kind: "login-password" })}
                      className="rounded-xl border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-extrabold text-white hover:bg-white/20"
                    >
                      رفتن به ورود
                    </button>
                  )}
                </div>
              )}

              <form onSubmit={handleRequestRegisterOtp} className="space-y-4">
                <div>
                  <label
                    htmlFor="reg-phone"
                    className="mb-1.5 block text-xs font-bold text-[#d2cbd8]"
                  >
                    شماره موبایل
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute top-3 right-3.5 h-4 w-4 text-[#7c758a]" />
                    <input
                      id="reg-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0912 345 6789"
                      className="veloa-input h-11 w-full rounded-2xl pr-10 pl-3.5 text-left text-sm transition focus:bg-[#171225]"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="reg-ref"
                      className="text-xs font-bold text-[#d2cbd8]"
                    >
                      کد معرف
                    </label>
                    <span className="text-[10px] text-[#7c758a]">اختیاری</span>
                  </div>
                  <div className="relative">
                    <Gift className="pointer-events-none absolute top-3 right-3.5 h-4 w-4 text-[#7c758a]" />
                    <input
                      id="reg-ref"
                      type="text"
                      dir="ltr"
                      maxLength={24}
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value)}
                      placeholder="VELOA-FRIEND"
                      className="veloa-input h-11 w-full rounded-2xl pr-10 pl-3.5 text-left text-sm transition focus:bg-[#171225]"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-[#7c758a]">
                    اگر دوستی شما را معرفی کرده، کد معرف او را وارد کنید.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="veloa-btn-glow flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {loading ? "در حال ارسال کد..." : "دریافت کد تأیید"}
                </button>
              </form>

              <div className="text-center text-xs text-[#9e93a8]">
                قبلاً ثبت‌نام کرده‌اید؟{" "}
                <button
                  type="button"
                  onClick={() => switchView({ kind: "login-password" })}
                  className="font-extrabold text-[#e2b6ff] underline-offset-4 hover:underline"
                >
                  وارد شوید
                </button>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* VIEW 5: REGISTER — STEP 2 (OTP CODE)                         */}
          {/* ============================================================ */}
          {view.kind === "register-code" && (
            <div>
              <Stepper steps={["شماره موبایل", "کد تأیید", "رمز عبور"]} current={2} />
              <OtpVerifySubForm
                key={view.sent.at}
                sent={view.sent}
                title="تأیید شماره موبایل"
                submitLabel="تأیید کد و ادامه"
                loading={loading}
                error={error?.message || null}
                onEditPhone={() => switchView({ kind: "register-phone" })}
                onResend={async () => {
                  setError(null);
                  try {
                    const sent = await requestRegisterOtp(
                      view.sent.phone,
                      referralCode
                    );
                    setView({
                      kind: "register-code",
                      sent: { ...sent, at: Date.now() },
                    });
                  } catch (err) {
                    setError(extractErr(err, "ارسال مجدد ناموفق بود"));
                  }
                }}
                onSubmitCode={async (code) => {
                  setError(null);
                  setLoading(true);
                  try {
                    const proof = await verifyRegisterOtp(view.sent.phone, code);
                    setNewPass("");
                    setConfirmPass("");
                    setView({
                      kind: "register-password",
                      phone: proof.phone,
                      masked: proof.masked,
                      proofToken: proof.proof_token,
                    });
                  } catch (err) {
                    setError(extractErr(err, "کد تأیید نامعتبر است"));
                  } finally {
                    setLoading(false);
                  }
                }}
              />
            </div>
          )}

          {/* ============================================================ */}
          {/* VIEW 6: REGISTER — STEP 3 (NAME + PASSWORD)                  */}
          {/* ============================================================ */}
          {view.kind === "register-password" && (
            <div className="veloa-fade-up space-y-5">
              <Stepper steps={["شماره موبایل", "کد تأیید", "رمز عبور"]} current={3} />
              <div>
                <h2 className="text-xl font-black text-white">
                  تکمیل مشخصات و رمز عبور
                </h2>
                <p className="mt-1 text-xs leading-6 text-[#9e93a8]">
                  شماره{" "}
                  <span dir="ltr" className="font-mono font-bold text-emerald-300">
                    {view.masked}
                  </span>{" "}
                  تأیید شد. نام و رمز عبور حساب خود را انتخاب کنید.
                </p>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/12 px-3.5 py-2.5 text-xs font-bold text-rose-200">
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>{error.message}</span>
                </div>
              )}

              <form
                onSubmit={(e) => handleCompleteRegister(e, view)}
                className="space-y-4"
              >
                <div>
                  <label
                    htmlFor="reg-fullname"
                    className="mb-1.5 block text-xs font-bold text-[#d2cbd8]"
                  >
                    نام و نام خانوادگی
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-3 right-3.5 h-4 w-4 text-[#7c758a]" />
                    <input
                      id="reg-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="مثلاً سارا محمدی"
                      className="veloa-input h-11 w-full rounded-2xl pr-10 pl-3.5 text-sm"
                    />
                  </div>
                </div>

                <PasswordInputField
                  id="reg-pass"
                  label="رمز عبور"
                  value={newPass}
                  onChange={setNewPass}
                  placeholder="حداقل ۶ کاراکتر"
                  autoComplete="new-password"
                />

                {newPass && (
                  <div className="space-y-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((lvl) => (
                        <span
                          key={lvl}
                          className={`h-1.5 rounded-full transition ${
                            lvl <= passStrength.score
                              ? passStrength.cls.split(" ")[0]
                              : "bg-white/[0.08]"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-[11px] font-bold text-[#b7aac6]">
                      قدرت رمز عبور: {passStrength.label}
                    </div>
                  </div>
                )}

                <PasswordInputField
                  id="reg-pass-confirm"
                  label="تکرار رمز عبور"
                  value={confirmPass}
                  onChange={setConfirmPass}
                  placeholder="رمز عبور را مجدداً وارد کنید"
                  autoComplete="new-password"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="veloa-btn-glow flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold text-white"
                >
                  <Sparkles className="h-4 w-4" />
                  {loading ? "در حال ساخت حساب..." : "تکمیل ثبت‌نام و ورود"}
                </button>
              </form>
            </div>
          )}

          {/* ============================================================ */}
          {/* VIEW 7: FORGOT PASSWORD — STEP 1 (PHONE)                     */}
          {/* ============================================================ */}
          {view.kind === "forgot-phone" && (
            <div className="veloa-fade-up space-y-5">
              <Stepper steps={["شماره موبایل", "کد تأیید", "رمز جدید"]} current={1} />
              <div>
                <h1 className="text-2xl font-black text-white">
                  بازیابی رمز عبور
                </h1>
                <p className="mt-1 text-xs leading-6 text-[#9e93a8]">
                  شماره موبایل ثبت‌شده خود را وارد کنید تا کد تأیید تنظیم رمز
                  جدید برایتان پیامک شود.
                </p>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/12 px-3.5 py-2.5 text-xs font-bold text-rose-200">
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>{error.message}</span>
                </div>
              )}

              <form onSubmit={handleRequestForgotOtp} className="space-y-4">
                <div>
                  <label
                    htmlFor="forgot-phone"
                    className="mb-1.5 block text-xs font-bold text-[#d2cbd8]"
                  >
                    شماره موبایل
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute top-3 right-3.5 h-4 w-4 text-[#7c758a]" />
                    <input
                      id="forgot-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0912 345 6789"
                      className="veloa-input h-11 w-full rounded-2xl pr-10 pl-3.5 text-left text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="veloa-btn-glow flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold text-white"
                >
                  <KeyRound className="h-4 w-4" />
                  {loading ? "در حال ارسال کد..." : "دریافت کد بازیابی"}
                </button>
              </form>

              <button
                type="button"
                onClick={() => switchView({ kind: "login-password" })}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b7aac6] transition hover:text-white"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                بازگشت به صفحه ورود
              </button>
            </div>
          )}

          {/* ============================================================ */}
          {/* VIEW 8: FORGOT PASSWORD — STEP 2 (OTP CODE)                  */}
          {/* ============================================================ */}
          {view.kind === "forgot-code" && (
            <div>
              <Stepper steps={["شماره موبایل", "کد تأیید", "رمز جدید"]} current={2} />
              <OtpVerifySubForm
                key={view.sent.at}
                sent={view.sent}
                title="تأیید کد بازیابی رمز"
                submitLabel="تأیید و انتخاب رمز جدید"
                loading={loading}
                error={error?.message || null}
                onEditPhone={() => switchView({ kind: "forgot-phone" })}
                onResend={async () => {
                  setError(null);
                  try {
                    const sent = await requestForgotOtp(view.sent.phone);
                    setView({
                      kind: "forgot-code",
                      sent: { ...sent, at: Date.now() },
                    });
                  } catch (err) {
                    setError(extractErr(err, "ارسال مجدد ناموفق بود"));
                  }
                }}
                onSubmitCode={async (code) => {
                  setError(null);
                  setLoading(true);
                  try {
                    const proof = await verifyForgotOtp(view.sent.phone, code);
                    setNewPass("");
                    setConfirmPass("");
                    setView({
                      kind: "forgot-password",
                      phone: proof.phone,
                      masked: proof.masked,
                      proofToken: proof.proof_token,
                    });
                  } catch (err) {
                    setError(extractErr(err, "کد تأیید نامعتبر است"));
                  } finally {
                    setLoading(false);
                  }
                }}
              />
            </div>
          )}

          {/* ============================================================ */}
          {/* VIEW 9: FORGOT PASSWORD — STEP 3 (SET NEW PASSWORD)          */}
          {/* ============================================================ */}
          {view.kind === "forgot-password" && (
            <div className="veloa-fade-up space-y-5">
              <Stepper steps={["شماره موبایل", "کد تأیید", "رمز جدید"]} current={3} />
              <div>
                <h2 className="text-xl font-black text-white">
                  تنظیم رمز عبور جدید
                </h2>
                <p className="mt-1 text-xs leading-6 text-[#9e93a8]">
                  برای شماره{" "}
                  <span dir="ltr" className="font-mono font-bold text-emerald-300">
                    {view.masked}
                  </span>{" "}
                  یک رمز عبور جدید تعیین کنید.
                </p>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/12 px-3.5 py-2.5 text-xs font-bold text-rose-200">
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>{error.message}</span>
                </div>
              )}

              <form
                onSubmit={(e) => handleCompleteForgot(e, view)}
                className="space-y-4"
              >
                <PasswordInputField
                  id="forgot-new-pass"
                  label="رمز عبور جدید"
                  value={newPass}
                  onChange={setNewPass}
                  placeholder="حداقل ۶ کاراکتر"
                  autoComplete="new-password"
                />

                {newPass && (
                  <div className="space-y-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((lvl) => (
                        <span
                          key={lvl}
                          className={`h-1.5 rounded-full transition ${
                            lvl <= passStrength.score
                              ? passStrength.cls.split(" ")[0]
                              : "bg-white/[0.08]"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-[11px] font-bold text-[#b7aac6]">
                      قدرت رمز عبور: {passStrength.label}
                    </div>
                  </div>
                )}

                <PasswordInputField
                  id="forgot-confirm-pass"
                  label="تکرار رمز عبور جدید"
                  value={confirmPass}
                  onChange={setConfirmPass}
                  placeholder="رمز عبور جدید را مجدداً وارد کنید"
                  autoComplete="new-password"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="veloa-btn-glow flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold text-white"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {loading ? "در حال ذخیره..." : "ذخیره رمز جدید و ورود"}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Footer Terms */}
        <p className="relative z-10 mx-auto w-full max-w-[420px] text-center text-[11px] leading-5 text-[#7c758a]">
          ورود و ثبت‌نام شما به معنای پذیرش قوانین استفاده و حریم خصوصی پلتفرم
          هوشمند <strong className="text-[#b7aac6]">ولوآ (Veloa AI)</strong>{" "}
          است.
        </p>
      </div>

      {/* ================================================================== */}
      {/* COLUMN 2 (LEFT IN RTL): AUTH-FUSE ANIMATED VELOA ROBOT SHOWCASE    */}
      {/* ================================================================== */}
      <div
        onMouseMove={handleShowcaseMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        className="relative hidden overflow-hidden border-r border-white/[0.07] bg-[#05040a] lg:flex lg:flex-col lg:items-center lg:justify-between lg:p-10"
      >
        {/* Subtle Luminous Cyber Grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(192,132,252,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(192,132,252,0.08) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage:
              "radial-gradient(circle at 50% 45%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 80%)",
            WebkitMaskImage:
              "radial-gradient(circle at 50% 45%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 80%)",
          }}
        />

        {/* Pulsing Dual Ambient Halo behind Robot */}
        <div
          className="veloa-halo-pulse pointer-events-none absolute top-1/2 left-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px]"
          style={{
            background:
              "radial-gradient(circle, rgba(168,85,247,0.34) 0%, rgba(52,211,153,0.14) 50%, transparent 75%)",
          }}
        />

        {/* Top Live Status Pill */}
        <div className="relative z-10 flex w-full items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-1.5 text-[11px] font-extrabold text-emerald-300 backdrop-blur-md">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
            {activeBadge}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11px] font-bold text-[#b7aac6] backdrop-blur-md">
            <ShieldCheck className="h-3.5 w-3.5 text-[#d7b8ff]" />
            رمزنگاری امن SSL & JWT
          </span>
        </div>

        {/* Centerpiece: 3D Parallax Floating Animated Veloa AI Robot */}
        <div className="relative z-10 my-auto flex items-center justify-center py-4">
          <div
            className="relative flex items-center justify-center transition-transform duration-300 ease-out"
            style={{
              transform: `perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            }}
          >
            {/* Rotating Outer Holographic Orbit Ring */}
            <div className="veloa-orbit-ring pointer-events-none absolute h-[380px] w-[380px] rounded-full border border-dashed border-purple-400/25 xl:h-[430px] xl:w-[430px]">
              <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#e2b6ff] shadow-[0_0_16px_#c084fc]" />
              <span className="absolute -bottom-1 left-1/3 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
            </div>

            {/* Inner Soft Glowing Ring */}
            <div className="pointer-events-none absolute h-[320px] w-[320px] rounded-full border border-purple-300/15 bg-gradient-to-b from-purple-500/10 to-transparent xl:h-[360px] xl:w-[360px]" />

            {/* Floating Robot Portrait with Seamless Radial Edge Blend + Hologram Scanline */}
            <div className="veloa-robot-float relative h-[360px] w-[290px] overflow-hidden rounded-[44px] xl:h-[420px] xl:w-[340px]">
              <img
                src="/images/veloa-auth-robot.jpg"
                alt="ربات هوش مصنوعی ولوآ"
                className="h-full w-full object-cover object-top select-none"
                style={{
                  maskImage:
                    "radial-gradient(ellipse 82% 86% at 50% 45%, black 58%, transparent 100%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 82% 86% at 50% 45%, black 58%, transparent 100%)",
                }}
              />
              {/* Holographic Visor Light Sweep */}
              <div className="veloa-scan-sweep pointer-events-none absolute inset-x-4 top-0 h-16 bg-gradient-to-b from-transparent via-purple-400/25 to-transparent blur-[2px]" />
            </div>

            {/* Floating Telemetry Chip 1 (Top Right) */}
            <div
              className="veloa-chip-bob absolute -top-2 -right-8 flex items-center gap-2 rounded-2xl border border-purple-400/30 bg-[#120d1f]/85 px-3.5 py-2 shadow-[0_12px_30px_rgba(0,0,0,0.55)] backdrop-blur-xl xl:-right-14"
              style={{ animationDelay: "0s" }}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-purple-500/20 text-[#e2b6ff]">
                <Zap className="h-3.5 w-3.5" />
              </span>
              <div className="text-right">
                <div className="text-[10px] font-extrabold text-white">
                  Claude 5.5 • Gemini
                </div>
                <div className="text-[9px] text-[#9e93a8]">
                  موتورهای نسل جدید AI
                </div>
              </div>
            </div>

            {/* Floating Telemetry Chip 2 (Bottom Left) */}
            <div
              className="veloa-chip-bob absolute bottom-8 -left-10 flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-[#0d1616]/85 px-3.5 py-2 shadow-[0_12px_30px_rgba(0,0,0,0.55)] backdrop-blur-xl xl:-left-16"
              style={{ animationDelay: "1.6s" }}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <div className="text-right">
                <div className="text-[10px] font-extrabold text-white">
                  دستیار Preply & Upwork
                </div>
                <div className="text-[9px] text-emerald-300/80">
                  آماده به کار روی حساب شما
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Auth-Fuse Signature Bottom Gradient + Typewriter Quote */}
        <div className="relative z-10 w-full max-w-lg text-center">
          <div className="rounded-3xl border border-white/[0.08] bg-[#0a0812]/80 px-6 py-4 backdrop-blur-xl">
            <blockquote className="space-y-2">
              <TypewriterQuote text={activeQuote} />
              <cite className="block text-xs font-medium not-italic text-[#9e93a8]">
                — هوش مصنوعی ولوآ (Veloa AI Studio)
              </cite>
            </blockquote>
          </div>
        </div>
      </div>
    </div>
  );
}
