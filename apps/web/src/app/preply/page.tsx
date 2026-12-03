import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  MessageSquare,
  Mic,
  ShieldCheck,
  Star,
  UserCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";

const MODULES = [
  {
    num: "ماژول ۱",
    title: "تحلیل بازار، ریجن و ساخت پروفایل حرفه‌ای",
    accent: "border-indigo-200 bg-indigo-50/40",
    badge: "bg-indigo-600 text-white",
    billing: "پکیج یک‌باره راه‌اندازی",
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
    accent: "border-emerald-200 bg-emerald-50/40",
    badge: "bg-emerald-600 text-white",
    billing: "اشتراک ماهانه",
    icon: MessageSquare,
    items: [
      "آلارم لحظه‌ای پیام جدید روی تلگرام (دائمی رایگان)",
      "پیشنهاد ۲ تا ۳ پاسخ آماده کنار صفحه چت در اکستنشن کروم و موبایل",
      "سپر قطعی حذف ایمیل، تلفن، لینک و عبارات حساس قوانین Preply",
      "فیلتر شاگرد غیرجدی پیش از Trial + ایده‌های هفتگی جذب ترافیک بیرونی",
    ],
  },
  {
    num: "ماژول ۳",
    title: "تبدیل جلسه Trial به اشتراک و مسیر Super Tutor",
    accent: "border-amber-200 bg-amber-50/40",
    badge: "bg-amber-600 text-white",
    billing: "اشتراک ماهانه",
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
    accent: "border-rose-200 bg-rose-50/40",
    badge: "bg-rose-600 text-white",
    billing: "بسته ساعتی ماهانه",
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
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Hero */}
        <section className="rounded-3xl bg-gradient-to-bl from-[#1E1B4B] via-[#3730A3] to-[#4F46E5] p-7 text-white shadow-xl sm:p-12">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="rounded-full bg-white/15 px-3 py-1 text-amber-200">
              Veloa for Preply
            </span>
            <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-emerald-200">
              مناسب مدرسان صفرکیلومتر در تمام زبان‌ها
            </span>
          </div>
          <h1 className="mt-4 max-w-3xl text-2xl font-extrabold leading-tight sm:text-4xl">
            از پروفایل بدون ریویو تا کلاس زنده و نشان Super Tutor — با دستیار هوشمند و ایمن
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-indigo-100 sm:text-base">
            رایگان شروع کنید: در ۶۰ ثانیه نمره پروفایل، قیمت ورود پیشنهادی، عنوان حرفه‌ای و
            پاراگراف اول معرفی خود را بگیرید؛ و از آلارم دائمی تلگرام + پاسخ‌ساز ایمن چت استفاده
            کنید.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/app/preply/onboarding"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-indigo-950 shadow-md transition hover:bg-indigo-50"
            >
              شروع تست رایگان و نمره پروفایل
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-indigo-100">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              بدون ربات خودکار • ۱۰۰٪ منطبق با قوانین Preply
            </div>
          </div>
        </section>

        {/* 4 Modules Grid */}
        <section className="mt-10">
          <h2 className="text-xl font-extrabold text-slate-900">۴ ماژول قابل فعال‌سازی در ولوا</h2>
          <p className="mt-1 text-sm text-slate-500">
            ماژول‌ها دقیقاً مطابق نیاز شما به‌صورت یک‌باره، ماهانه یا بسته ساعتی فعال می‌شوند
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {MODULES.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.num}
                  className={`rounded-2xl border p-6 shadow-xs ${m.accent}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${m.badge}`}>
                      {m.num}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-700 shadow-2xs">
                      {m.billing}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <Icon className="h-5 w-5 text-slate-800" />
                    <h3 className="text-base font-extrabold text-slate-900">{m.title}</h3>
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {m.items.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* Free Hook Banner */}
        <section className="mt-10 rounded-2xl border border-indigo-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700">
                شروع رایگان بدون کارت بانکی + بوست ۷۲ ساعته
              </span>
              <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                اول کیفیت را ببینید، بعد ماژول دلخواهتان را باز کنید
              </h3>
              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-600">
                در حساب رایگان دائمی، نمره پروفایل + قیمت پیشنهادی + عنوان و بخش اول معرفی + آلارم
                تلگرام و ۸ پاسخ چت ماهانه رایگان دارید؛ و با اتصال تلگرام، ۷۲ ساعت تست برنامه
                مطالعاتی و دموی زنده سر کلاس نیز باز می‌شود.
              </p>
            </div>
            <Link
              href="/app/preply/onboarding"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-extrabold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-700"
            >
              ورود به فرم ۶۰ ثانیه‌ای
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
