import Link from "next/link";
import { ArrowLeft, Briefcase, Globe2, GraduationCap, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Navbar } from "@/components/Navbar";

export default function VeloaHubPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-[#1E1B4B] via-[#3730A3] to-[#6D28D9] px-6 py-12 text-white shadow-xl shadow-indigo-950/15 sm:px-12 sm:py-16">
          <div className="relative z-10 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              یک حساب کاربری، چندین ایجنت تخصصی درآمدزایی آنلاین
            </span>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">
              با <span className="text-amber-200">ولوا (Veloa)</span> در پلتفرم‌های بین‌المللی
              حرفه‌ای دیده شوید و درآمد پایدار بسازید
            </h1>
            <p className="mt-4 text-sm leading-7 text-indigo-100 sm:text-base">
              ولوا یک اکوسیستم چندکاناله (وب‌اپ موبایل، افزونه مرورگر و بات تلگرام) است که
              ایجنت‌های تخصصی و کاملاً ایمن را برای مدرسان زبان و فریلنسرهای بین‌المللی در یک
              پلتفرم یکپارچه گرد هم می‌آورد.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/preply"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-indigo-950 shadow-md transition hover:bg-indigo-50"
              >
                مشاهده ایجنت Preply
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                href="/app/preply/onboarding"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-bold text-white transition hover:bg-white/20"
              >
                دریافت نمره رایگان پروفایل
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Agents Directory */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">ایجنت‌های تخصصی ولوا</h2>
            <p className="mt-1 text-sm text-slate-500">
              هر ایجنت با قوانین اختصاصی همان پلتفرم طراحی شده و کاملاً با تایید خود کاربر عمل می‌کند
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Active Agent: Preply */}
          <div className="flex flex-col justify-between rounded-2xl border-2 border-indigo-200 bg-white p-6 shadow-sm transition hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  فعال • نسخه ۱
                </span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-slate-900">
                Veloa for Preply
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                برای مدرسان هر زبان در هر ریجن؛ از ساخت پروفایل ضد-رد و قیمت‌گذاری پله‌ای تا
                پاسخ سریع چت، تبدیل جلسه Trial و دستیار زنده سر کلاس.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold text-slate-600">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1">وب‌اپ موبایل</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1">افزونه کروم</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1">بات تلگرام</span>
              </div>
            </div>
            <Link
              href="/preply"
              className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              ورود به ایجنت Preply
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          {/* Upcoming Agent: Upwork */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 opacity-90">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <Briefcase className="h-6 w-6" />
                </div>
                <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                  به‌زودی
                </span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-slate-900">
                Veloa for Upwork
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                تحلیل پروژه‌ها، نگارش پروپوزال اختصاصی برنده، بهینه‌سازی پروفایل فریلنسری و
                مدیریت جلسه مصاحبه با کارفرمای بین‌المللی.
              </p>
            </div>
            <div className="mt-6 flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-500">
              در نقشه راه توسعه ولوا
            </div>
          </div>

          {/* Upcoming Agent: Freelancer / Global */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 opacity-90">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                  <Globe2 className="h-6 w-6" />
                </div>
                <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                  به‌زودی
                </span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-slate-900">
                Veloa for Freelancer & Fiverr
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                ساخت گیگ‌های پربازده، تحلیل رقبا بر اساس ریجن و دستیار پاسخ‌گویی سریع برای
                بستن قراردادهای دلاری.
              </p>
            </div>
            <div className="mt-6 flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-500">
              در نقشه راه توسعه ولوا
            </div>
          </div>
        </div>

        {/* Umbrella Trust Bar */}
        <div className="mt-10 grid gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <div className="text-sm font-extrabold text-emerald-950">ایمن و بدون ربات خودکار</div>
              <p className="mt-1 text-xs leading-5 text-emerald-900/80">
                تمام خروجی‌ها با تایید خود شما ارسال می‌شوند و هیچ ریسکی برای اکانت ایجاد نمی‌کنند.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Zap className="mt-0.5 h-5 w-5 shrink-0 text-indigo-700" />
            <div>
              <div className="text-sm font-extrabold text-slate-900">یک حساب برای تمام ایجنت‌ها</div>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                احراز هویت، اشتراک ماژولار و افزونه مرورگر در کل اکوسیستم ولوا یکپارچه است.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <div className="text-sm font-extrabold text-slate-900">مستقل از پلتفرم‌ها</div>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                ولوا یک ابزار مکمل مستقل است و وابسته به Preply یا سایر مارکت‌پلیس‌ها نیست.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
