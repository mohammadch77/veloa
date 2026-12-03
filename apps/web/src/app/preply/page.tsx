import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Chrome,
  MessageSquare,
  Mic,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  UserCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { HeroComposer } from "@/components/HeroComposer";

const MODULES = [
  {
    num: "ماژول ۱",
    title: "تحلیل بازار، ریجن و ساخت پروفایل حرفه‌ای",
    glow: "border-purple-400/30 text-[#d7b8ff] bg-purple-500/15",
    billing: "پکیج یک‌باره راه‌اندازی",
    devices: "موبایل + دسکتاپ + افزونه کروم",
    icon: UserCheck,
    items: [
      "تحلیل رقبای هم‌سطح بر اساس زبان هدف، ریجن و زبان واسط (Also Speaks)",
      "نردبان قیمت‌گذاری پله‌ای با محاسبه دقیق کمیسیون Preply",
      "نگارش استاندارد ۴ بخش بیوگرافی + Headline ضد-رد شدن",
      "اسکریپت ویدیوی ۶۰ ثانیه‌ای + تله‌پرامپتر افقی موبایل و نقشه تقویم",
    ],
  },
  {
    num: "ماژول ۲",
    title: "جذب شاگرد، پاسخ‌گویی سریع و سپر قوانین چت",
    glow: "border-emerald-400/30 text-emerald-300 bg-emerald-500/15",
    billing: "اشتراک ماهانه",
    devices: "بات تلگرام موبایل + سایدبار کروم",
    icon: MessageSquare,
    items: [
      "آلارم لحظه‌ای پیام جدید روی تلگرام (دائمی رایگان)",
      "پیشنهاد ۳ پاسخ آماده کنار صفحه چت در اکستنشن کروم و موبایل",
      "سپر قطعی حذف ایمیل، تلفن، لینک و عبارات حساس قوانین Preply",
      "فیلتر شاگرد غیرجدی پیش از Trial + ایده‌های هفتگی جذب ترافیک بیرونی",
    ],
  },
  {
    num: "ماژول ۳",
    title: "تبدیل جلسه Trial به اشتراک و مسیر Super Tutor",
    glow: "border-amber-400/30 text-amber-300 bg-amber-500/15",
    billing: "اشتراک ماهانه",
    devices: "وب‌اپ موبایل و دسکتاپ + بات تلگرام",
    icon: Star,
    items: [
      "سناریوی اختصاصی ۲۵ یا ۵۰ دقیقه‌ای برای هر جلسه آزمایشی",
      "تولید برنامه مطالعاتی اختصاصی + پیام پیگیری طلایی زیر ۲۴ ساعت",
      "پرونده شاگردان (CRM)، زمان درخواست ریویو و زمان افزایش نرخ ساعتی",
      "ردیاب زنده شاخص‌های ۹۰ روزه نشان Super Tutor و محافظ آمار کنسلی",
    ],
  },
  {
    num: "ماژول ۴",
    title: "دستیار هوشمند زنده وسط کلاس آنلاین",
    glow: "border-rose-400/30 text-rose-300 bg-rose-500/15",
    billing: "بسته ساعتی ماهانه",
    devices: "افزونه کروم روی دسکتاپ + هدفون",
    icon: Mic,
    items: [
      "پنجره شناور تاریک ضدبازتاب وب‌کم بدون ورود هیچ رباتی به کلاس",
      "شکارچی لحظه‌ای غلط‌های شاگرد + پاسخ فوری به سوالات سخت گرامری",
      "نجات‌دهنده جریان مکالمه + تایمر یادآور نقاط کلیدی در جلسات Trial",
      "تولید خودکار خلاصه لغات و تکلیف پایان کلاس با ۱ کلیک (بدون ذخیره صدا)",
    ],
  },
];

export default function PreplyLandingPage() {
  return (
    <div className="min-h-screen bg-[#08060c] text-[#f9f7fa]">
      <Navbar />

      {/* Hero with Grid + Interactive Composer */}
      <section className="relative overflow-hidden pb-14 pt-12 sm:pt-16">
        <div className="veloa-hero-grid pointer-events-none absolute inset-0" />
        <div
          className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[700px] -translate-x-1/2 rounded-full opacity-40 blur-[120px]"
          style={{ background: "radial-gradient(circle, #9c5ce9 0%, transparent 72%)" }}
        />

        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6">
          <div className="inline-flex flex-wrap items-center justify-center gap-2">
            <span className="veloa-glass rounded-full px-3.5 py-1 text-xs font-bold text-[#d7b8ff]">
              Veloa for Preply
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-3.5 py-1 text-xs font-bold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              بدون ربات خودکار • ۱۰۰٪ ایمن
            </span>
          </div>

          <h1 className="veloa-gradient-text mt-5 text-3xl font-extrabold leading-tight sm:text-5xl">
            از پروفایل بدون ریویو تا کلاس زنده و Super Tutor
          </h1>
          <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-7 text-[#d2cbd8] sm:text-base">
            مخصوص مدرسان هر زبان در هر ریجن جغرافیایی؛ رایگان شروع کنید و نمره پروفایل + قیمت ورود
            خود را همین الان بگیرید.
          </p>

          <HeroComposer />
        </div>
      </section>

      {/* 4 Signature Obsidian Modules */}
      <main className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.num} className="veloa-card rounded-[28px] p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`rounded-full border px-3 py-1 text-xs font-extrabold ${m.glow}`}>
                    {m.num}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-bold text-[#d2cbd8]">
                    {m.billing}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/8 text-[#e2b6ff]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-base font-extrabold text-white">{m.title}</h2>
                </div>

                <ul className="mt-4 space-y-2.5">
                  {m.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs leading-6 text-[#d2cbd8] sm:text-sm">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex items-center gap-2 border-t border-purple-300/12 pt-3 text-[11px] font-bold text-[#aea4b4]">
                  <Smartphone className="h-3.5 w-3.5 text-[#d7b8ff]" />
                  <span>دستگاه‌های اجرا: {m.devices}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Action Card */}
        <div className="veloa-beam-border veloa-glass mt-10 flex flex-col items-start justify-between gap-5 rounded-[28px] p-7 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#e2b6ff]">
              <Sparkles className="h-4 w-4" />
              آماده ورود به استودیو هستید؟
            </span>
            <h3 className="mt-1.5 text-lg font-extrabold text-white">
              همین الان پروفایل Preply خود را نمره‌دهی کنید و افزونه کروم را بگیرید
            </h3>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="/downloads/veloa-copilot-extension.zip"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-purple-400/35 bg-white/5 px-5 text-xs font-bold text-white hover:bg-purple-500/20"
            >
              <Chrome className="h-4 w-4 text-[#d7b8ff]" />
              زیپ افزونه کروم
            </a>
            <Link
              href="/app/preply/onboarding"
              className="veloa-btn-glow inline-flex h-11 items-center gap-2 rounded-full px-6 text-xs font-extrabold text-white"
            >
              شروع فرم ۶۰ ثانیه‌ای
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
