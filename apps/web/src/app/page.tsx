import Link from "next/link";
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Chrome,
  Globe2,
  GraduationCap,
  MessageSquare,
  Mic,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { HeroComposer } from "@/components/HeroComposer";
import { AgentMarquee } from "@/components/AgentMarquee";

export default function VeloaHubPage() {
  return (
    <div className="min-h-screen bg-[#08060c] text-[#f9f7fa]">
      <Navbar />

      {/* ==================== HERO SECTION ==================== */}
      <section className="relative overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-20">
        {/* 72px Luminous Violet Grid */}
        <div className="veloa-hero-grid pointer-events-none absolute inset-0" />
        {/* Radial Violet Spotlight */}
        <div
          className="pointer-events-none absolute top-0 left-1/2 h-[480px] w-[780px] -translate-x-1/2 rounded-full opacity-45 blur-[120px]"
          style={{
            background: "radial-gradient(circle, rgba(156,92,233,0.65) 0%, rgba(116,61,148,0.18) 55%, transparent 75%)",
          }}
        />
        {/* Translucent 3D Watermark V */}
        <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 opacity-[0.07]">
          <svg width="420" height="420" viewBox="0 0 24 24" fill="none">
            <path
              d="M3.5 4.5L10.5 20C11.1 21.2 12.9 21.2 13.5 20L20.5 4.5"
              stroke="url(#vWatermark)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="vWatermark" x1="3" y1="4" x2="21" y2="21" gradientUnits="userSpaceOnUse">
                <stop stopColor="#e2b6ff" />
                <stop offset="1" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6">
          <div className="veloa-glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold text-[#d7b8ff]">
            <Sparkles className="h-3.5 w-3.5 text-[#e2b6ff]" />
            تمام ایجنت‌های رشد و درآمدزایی آنلاین در یک پلتفرم
          </div>

          <h1 className="veloa-gradient-text mt-6 text-3xl font-extrabold leading-[1.3] tracking-tight sm:text-5xl md:text-[54px]">
            حرفه‌ای بساز، شاگرد جذب کن و با AI تدریس کن
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#d2cbd8] sm:text-base">
            از ساخت پروفایل ضد-رد و قیمت‌گذاری دقیق در <strong className="text-white">Preply</strong>{" "}
            تا پاسخ‌گویی ایمن در چت و پشتیبانی لحظه‌ای وسط کلاس زنده — کاملاً منطبق با قوانین و بدون
            هیچ ربات خودکار.
          </p>

          {/* Interactive Animated-Border Composer (BesazAI + 21st.dev style) */}
          <HeroComposer />
        </div>
      </section>

      {/* ==================== BENTO SHOWCASE GRID ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <span className="veloa-glass inline-flex items-center gap-2 rounded-full px-4 py-1 text-xs font-bold text-[#d7b8ff]">
            <GraduationCap className="h-3.5 w-3.5" />
            اولین ایجنت فعال ولوا • Veloa for Preply
          </span>
          <h2 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">
            ۴ ماژول هوشمند از نقطه صفر تا نشان Super Tutor
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#aea4b4]">
            هر ماژول دقیقاً بار یکی از چالش‌های اصلی مدرس تازه‌وارد را برمی‌دارد
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          {/* Bento 1 (Wide 7 cols): Live Dark Glass Class Copilot Preview */}
          <div className="veloa-card veloa-beam-border flex flex-col justify-between rounded-[28px] p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-1 text-xs font-extrabold text-rose-300">
                ماژول ۴ • همیار زنده وسط کلاس
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Zero Audio Storage • بدون حضور ربات
              </span>
            </div>

            <h3 className="mt-4 text-xl font-extrabold text-white">
              شنیدن زنده مکالمه + کارت‌های کمک فوری کنار تصویر شاگرد
            </h3>
            <p className="mt-2 text-xs leading-6 text-[#d2cbd8] sm:text-sm">
              بدون پچ‌پچ مزاحم در گوش؛ غلط‌های شاگرد را لحظه‌ای شکار می‌کند، به سوالات سخت گرامری در
              یک ثانیه پاسخ می‌دهد و پس از کلاس خلاصه و تکلیف را آماده می‌کند.
            </p>

            {/* Live Mini UI Preview */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-rose-400/25 border-r-4 border-r-rose-500 bg-[#0b0813]/90 p-3.5">
                <div className="text-[11px] font-extrabold text-rose-300">شکارچی اشتباه شاگرد</div>
                <div className="target-lang-block mt-1.5 text-xs">
                  <span className="text-rose-400 line-through">I am agree with you</span>
                  <div className="font-bold text-emerald-300">✔ I agree with you</div>
                </div>
              </div>
              <div className="rounded-2xl border border-sky-400/25 border-r-4 border-r-sky-400 bg-[#0b0813]/90 p-3.5">
                <div className="text-[11px] font-extrabold text-sky-300">پاسخ آنی سوال گرامری</div>
                <div className="mt-1.5 text-xs leading-5 text-[#e2d9ec]">
                  <strong>make</strong> (ساختن نتیجه) vs <strong>do</strong> (انجام کار)
                  <div className="target-lang-block mt-0.5 text-[11px] text-sky-300">
                    make a plan • do homework
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bento 2 (5 cols): Profile Audit & Pricing Ladder */}
          <div className="veloa-card flex flex-col justify-between rounded-[28px] p-6 lg:col-span-5">
            <div>
              <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-xs font-extrabold text-[#d7b8ff]">
                ماژول ۱ • ورود از نقطه صفر
              </span>
              <h3 className="mt-4 text-xl font-extrabold text-white">
                تحلیل رقبا بر اساس ریجن + پروفایل ضد-رد
              </h3>
              <p className="mt-2 text-xs leading-6 text-[#d2cbd8]">
                بر اساس زبان تدریس، کشور و زبان واسط (Also Speaks)، قیمت ورود و ۴ بخش بیوگرافی +
                اسکریپت ویدیوی ۶۰ ثانیه‌ای با تله‌پرامپتر افقی می‌سازد.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-purple-300/15 bg-[#0b0813]/85 p-3.5 text-center">
                <div dir="ltr" className="tabular-nums text-2xl font-extrabold text-[#e2b6ff]">42 → 90</div>
                <div className="mt-1 text-[11px] text-[#aea4b4]">ارتقای نمره پروفایل</div>
              </div>
              <div className="rounded-2xl border border-emerald-400/20 bg-[#0b0813]/85 p-3.5 text-center">
                <div dir="ltr" className="tabular-nums text-2xl font-extrabold text-emerald-300">$10 → $24</div>
                <div className="mt-1 text-[11px] text-[#aea4b4]">نردبان قیمت ۳ مرحله‌ای</div>
              </div>
            </div>
          </div>

          {/* Bento 3 (6 cols): Safe Chat + Telegram */}
          <div className="veloa-card rounded-[28px] p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-300">
                ماژول ۲ • چت ایمن و بات تلگرام
              </span>
              <MessageSquare className="h-5 w-5 text-emerald-400" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-white">
              سپر قطعی قوانین Preply + پاسخ زیر ۳ دقیقه
            </h3>
            <p className="mt-2 text-xs leading-6 text-[#d2cbd8] sm:text-sm">
              آلارم دائمی پیام جدید در تلگرام، پیشنهاد ۳ پاسخ فیلترکننده شاگرد در سایدبار اکستنشن و
              مسدودسازی خودکار شماره تماس، ایمیل و لینک‌های ممنوعه پیش از ارسال.
            </p>
          </div>

          {/* Bento 4 (6 cols): Trial Conversion + Super Tutor */}
          <div className="veloa-card rounded-[28px] p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-300">
                ماژول ۳ • تبدیل Trial و Super Tutor
              </span>
              <Star className="h-5 w-5 text-amber-400" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-white">
              نقشه جلسه ۲۵/۵۰ دقیقه‌ای + پیگیری طلایی ۲۴ ساعته
            </h3>
            <p className="mt-2 text-xs leading-6 text-[#d2cbd8] sm:text-sm">
              تبدیل جلسه آزمایشی به اشتراک ۲۸ روزه با برنامه مطالعاتی اختصاصی، CRM شاگردان و پایش
              زنده تمام ۹ شاخص ۹۰ روزه نشان Super Tutor.
            </p>
          </div>
        </div>
      </section>

      {/* ==================== INFINITE STAGGERED MARQUEE ==================== */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
          <span className="veloa-glass inline-flex items-center gap-2 rounded-full px-4 py-1 text-xs font-bold text-[#d7b8ff]">
            <Sparkles className="h-3.5 w-3.5" />
            قدرت‌گرفته از بهترین مدل‌های هوش مصنوعی و اکوسیستم چند-ایجنتی
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
            امروز Preply، فردا Upwork و Freelancer — زیر یک سقف
          </h2>
        </div>
        <div className="mt-6">
          <AgentMarquee />
        </div>
      </section>

      {/* ==================== VERTICAL AGENTS DIRECTORY ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-5 md:grid-cols-3">
          <div className="veloa-card veloa-beam-border flex flex-col justify-between rounded-[28px] p-6">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/20 text-[#e2b6ff]">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-300">
                  فعال • آماده استفاده
                </span>
              </div>
              <h3 className="mt-4 font-sans text-lg font-extrabold text-white">Veloa for Preply</h3>
              <p className="mt-2 text-xs leading-6 text-[#d2cbd8]">
                دستیار کامل مدرسان تمام زبان‌ها در وب‌اپ، افزونه کروم و بات تلگرام.
              </p>
            </div>
            <Link
              href="/preply"
              className="veloa-btn-glow mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-xs font-extrabold text-white"
            >
              ورود به ایجنت Preply
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="veloa-card flex flex-col justify-between rounded-[28px] p-6 opacity-85">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
                  <Briefcase className="h-6 w-6" />
                </div>
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-bold text-[#aea4b4]">
                  به‌زودی
                </span>
              </div>
              <h3 className="mt-4 font-sans text-lg font-extrabold text-white">Veloa for Upwork</h3>
              <p className="mt-2 text-xs leading-6 text-[#aea4b4]">
                پروپوزال‌ساز برنده، تحلیل کارفرما و دستیار زنده مصاحبه فریلنسری روی همین حساب کاربری.
              </p>
            </div>
            <div className="mt-6 flex h-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xs font-bold text-[#9e93a8]">
              در نقشه راه توسعه ولوا
            </div>
          </div>

          <div className="veloa-card flex flex-col justify-between rounded-[28px] p-6 opacity-85">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300">
                  <Globe2 className="h-6 w-6" />
                </div>
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-bold text-[#aea4b4]">
                  به‌زودی
                </span>
              </div>
              <h3 className="mt-4 font-sans text-lg font-extrabold text-white">Veloa for Freelancer</h3>
              <p className="mt-2 text-xs leading-6 text-[#aea4b4]">
                ساخت پروفایل رقابتی، تحلیل قیمت پروژه‌ها و بستن قرارداد دلاری.
              </p>
            </div>
            <div className="mt-6 flex h-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xs font-bold text-[#9e93a8]">
              در نقشه راه توسعه ولوا
            </div>
          </div>
        </div>
      </section>

      {/* ==================== GLOWING MODULAR PRICING PREVIEW ==================== */}
      <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[130px]"
          style={{ background: "radial-gradient(circle, #9c5ce9 0%, transparent 70%)" }}
        />

        <div className="relative z-10 text-center">
          <span className="veloa-glass inline-flex items-center gap-2 rounded-full px-4 py-1 text-xs font-bold text-[#d7b8ff]">
            قیمت‌گذاری شفاف سه‌لایه (یک‌باره • ماهانه • بسته ساعتی)
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
            فقط برای ماژولی هزینه کنید که الان نیاز دارید
          </h2>
        </div>

        <div className="relative z-10 mt-10 grid gap-6 lg:grid-cols-3">
          {/* Card 1: One-Time Launch */}
          <div className="veloa-card flex flex-col justify-between rounded-[30px] p-7">
            <div>
              <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-xs font-bold text-[#d7b8ff]">
                تک‌خرید • ماژول ۱
              </span>
              <h3 className="mt-4 text-xl font-extrabold text-white">پکیج راه‌اندازی پروفایل</h3>
              <div className="tabular-nums mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white">۱۹۰,۰۰۰</span>
                <span className="text-xs text-[#aea4b4]">تومان (یک‌بار / ۹۰ روز)</span>
              </div>
              <div className="veloa-divider my-5" />
              <ul className="space-y-3 text-xs text-[#d2cbd8]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  آنلاک کامل ۴ بخش بیوگرافی + Headline ضد-رد
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  اسکریپت ویدیوی ۶۰ ثانیه‌ای + تله‌پرامپتر افقی
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  نردبان قیمت‌گذاری و نقشه ساعات پیک تقویم
                </li>
              </ul>
            </div>
            <Link
              href="/app/preply/billing"
              className="mt-7 inline-flex h-11 w-full items-center justify-center rounded-full border border-purple-400/35 bg-white/5 text-xs font-extrabold text-white transition hover:bg-purple-500/20"
            >
              انتخاب پکیج راه‌اندازی
            </Link>
          </div>

          {/* Card 2 (FEATURED): Growth Bundle 2+3 */}
          <div className="veloa-beam-border flex flex-col justify-between rounded-[30px] bg-gradient-to-b from-[#24153d] via-[#171026] to-[#120c1d] p-7 shadow-[0_0_54px_rgba(168,92,233,0.24)]">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-gradient-to-r from-[#7c3aed] to-[#c084fc] px-3 py-1 text-xs font-extrabold text-white">
                  پیشنهاد ما • هدیه ۷۲ ساعته
                </span>
                <span className="text-xs font-bold text-amber-300">۲۰٪ تخفیف باندل</span>
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-white">بسته رشد ماهانه (ماژول ۲ + ۳)</h3>
              <div className="tabular-nums mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white">۳۸۰,۰۰۰</span>
                <span className="text-xs text-[#d2cbd8]">تومان / ماه (تیِر اقتصادی)</span>
              </div>
              <div className="veloa-divider my-5" />
              <ul className="space-y-3 text-xs text-[#f1ebf9]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d7b8ff]" />
                  <strong>هدیه:</strong> باز شدن رایگان کل ماژول ۱ در ۷۲ ساعت اول!
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ۳۰۰ پاسخ ایمن چت در اکستنشن کروم و تلگرام
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ۴۰ سناریوی Trial + پیگیری ۲۴ ساعته + ردیاب Super Tutor
                </li>
              </ul>
            </div>
            <Link
              href="/app/preply/billing"
              className="veloa-btn-glow mt-7 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-xs font-extrabold text-white"
            >
              فعال‌سازی بسته رشد
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          {/* Card 3: Live Audio Pack */}
          <div className="veloa-card flex flex-col justify-between rounded-[30px] p-7">
            <div>
              <span className="rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-300">
                بسته ساعتی • ماژول ۴
              </span>
              <h3 className="mt-4 text-xl font-extrabold text-white">همیار صوتی زنده کلاس</h3>
              <div className="tabular-nums mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white">۶۹۰,۰۰۰</span>
                <span className="text-xs text-[#aea4b4]">تومان (بسته ۵ ساعته Whisper)</span>
              </div>
              <div className="veloa-divider my-5" />
              <ul className="space-y-3 text-xs text-[#d2cbd8]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-rose-400" />
                  شنیدن دوکاناله زنده با حذف سکوت (VAD)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-rose-400" />
                  شکارچی اشتباه + پاسخ فوری + تایمر Trial
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-rose-400" />
                  خلاصه و تکلیف پایان کلاس + حافظه BGE-M3
                </li>
              </ul>
            </div>
            <Link
              href="/app/preply/billing"
              className="mt-7 inline-flex h-11 w-full items-center justify-center rounded-full border border-rose-400/35 bg-rose-500/10 text-xs font-extrabold text-rose-200 transition hover:bg-rose-500/20"
            >
              مشاهده بسته‌های ساعتی
            </Link>
          </div>
        </div>
      </section>

      {/* ==================== FINAL HORIZON-GLOW CTA ==================== */}
      <section className="relative overflow-hidden py-20 text-center">
        <div
          className="pointer-events-none absolute -bottom-24 left-1/2 h-[320px] w-[960px] -translate-x-1/2 rounded-full opacity-50 blur-[110px]"
          style={{ background: "radial-gradient(ellipse, #9c5ce9 0%, #4c1d95 45%, transparent 75%)" }}
        />
        <div className="relative z-10 mx-auto max-w-3xl px-4">
          <span className="veloa-glass inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-xs font-bold text-[#d7b8ff]">
            <Sparkles className="h-3.5 w-3.5" />
            شروع رایگان در ۶۰ ثانیه
          </span>
          <h2 className="veloa-gradient-text mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">
            اولین شاگردت منتظر پروفایل حرفه‌ای توست
          </h2>
          <p className="mt-3 text-sm text-[#d2cbd8]">
            همین الان نمره پروفایل و قیمت ورود اختصاصی ریجن خودت را رایگان ببین.
          </p>
          <Link
            href="/app/preply/onboarding"
            className="veloa-btn-glow mt-7 inline-flex h-12 items-center gap-2 rounded-full px-8 text-sm font-extrabold text-white"
          >
            شروع رایگان در ولوا
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ==================== DARK GLASS FOOTER ==================== */}
      <footer className="bg-[#090511]">
        <div className="veloa-divider" />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="font-sans text-2xl font-black text-white">Veloa AI</div>
              <p className="mt-2 max-w-md text-xs leading-6 text-[#9e93a8]">
                پلتفرم مستقل ایجنت‌های هوشمند برای مدرسان زبان و فریلنسرهای بین‌المللی. ولوا وابسته
                به Preply نیست و تمامی ابزارها به‌صورت کاملاً ایمن با تایید نهایی کاربر کار می‌کنند.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href="/downloads/veloa-copilot-extension.zip"
                  className="veloa-glass inline-flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-xs font-bold text-white transition hover:border-purple-400/50"
                >
                  <Chrome className="h-4 w-4 text-[#d7b8ff]" />
                  دانلود افزونه کروم (v0.2.0)
                </a>
                <Link
                  href="/app/preply/onboarding"
                  className="veloa-glass inline-flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-xs font-bold text-white transition hover:border-purple-400/50"
                >
                  <Smartphone className="h-4 w-4 text-emerald-300" />
                  نسخه وب‌اپ موبایل (PWA)
                </Link>
              </div>
            </div>

            <div>
              <div className="text-xs font-extrabold text-white">دسترسی سریع</div>
              <ul className="mt-3 space-y-2 text-xs text-[#9e93a8]">
                <li><Link href="/preply" className="hover:text-white">معرفی ایجنت Preply</Link></li>
                <li><Link href="/app/preply/onboarding" className="hover:text-white">استودیو پروفایل و ویدیو</Link></li>
                <li><Link href="/app/preply/students" className="hover:text-white">چت ایمن و سناریو Trial</Link></li>
                <li><Link href="/app/preply/billing" className="hover:text-white">اشتراک ماژولار</Link></li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-extrabold text-white">ایمنی و مدیریت</div>
              <ul className="mt-3 space-y-2 text-xs text-[#9e93a8]">
                <li className="flex items-center gap-1.5 text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Zero Auto-Bot Policy
                </li>
                <li className="flex items-center gap-1.5 text-rose-300">
                  <Mic className="h-3.5 w-3.5" />
                  Zero Raw Audio Storage
                </li>
                <li><Link href="/admin" className="hover:text-white">پنل مدیریت هزینه</Link></li>
              </ul>
            </div>
          </div>

          <div className="veloa-divider my-8" />
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7c708a]">
            <span>© ۲۰۲۶ Veloa AI — تمامی حقوق محفوظ است.</span>
            <span>ساخته‌شده برای رشد ایمن مدرسان و فریلنسرها</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
