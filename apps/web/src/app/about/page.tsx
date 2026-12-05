import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  Cpu,
  Globe,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { VeloaLogoMark } from "@/components/VeloaLogo";

export const metadata = {
  title: "درباره ما | ولوآ (Veloa AI)",
  description:
    "آشنایی با ماموریت ولوآ در ساخت اکوسیستم ایجنت‌های هوشمند، ایمن و ماژولار برای فریلنسرها و مدرسان بین‌المللی.",
};

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "۱۰۰٪ منطبق با قوانین (Human-in-the-Loop)",
    desc: "هیچ ایجنتی در ولوآ بدون تایید شما پیام نمی‌فرستد و هیچ اسکریپت پرخطری روی حساب شما اجرا نمی‌کند.",
  },
  {
    icon: Lock,
    title: "حریم خصوصی واقعی و Zero Audio Storage",
    desc: "در همیارهای صوتی زنده، صدا فقط در حافظه موقت پردازش و بلافاصله حذف می‌شود؛ حتی یک ثانیه فایل صوتی ذخیره نمی‌گردد.",
  },
  {
    icon: Cpu,
    title: "معماری چندمدلی و قیمت‌گذاری ماژولار",
    desc: "هر وظیفه به هوشمندترین مدل مناسب خود سپرده می‌شود و شما فقط بابت ماژولی هزینه می‌دهید که همین الان نیاز دارید.",
  },
  {
    icon: Globe,
    title: "طراحی‌شده برای بازار جهانی",
    desc: "از مدرسان زبان در Preply تا متخصصان Upwork، Freelancer و Fiverr — هر پلتفرم، یک ایجنت بومی و دقیق دارد.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#08060c] text-[#f5f3f7]">
      <Navbar />

      <section className="veloa-hero-grid relative overflow-hidden py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <VeloaLogoMark className="h-16 w-16 shadow-[0_0_40px_rgba(178,103,240,0.45)]" />
            <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-purple-400/25 bg-[#150d24]/85 px-4 py-1.5 text-xs font-bold text-[#e2b6ff]">
              <Bot className="h-3.5 w-3.5" />
              درباره اکوسیستم ولوآ (Veloa)
            </span>
            <h1 className="veloa-gradient-text mt-5 text-3xl font-black leading-tight sm:text-5xl">
              مرجع ایجنت‌های تخصصی برای کار و درآمدزایی بین‌المللی
            </h1>
            <p className="mt-5 max-w-3xl text-sm leading-8 text-[#cfc6d8] sm:text-base">
              ولوآ با یک هدف شفاف شکل گرفت: به‌جای ابزارهای عمومی و پراکنده،
              برای هر پلتفرم بزرگ کسب درآمد آنلاین یک ایجنت مهندسی‌شده، امن و
              مبتنی بر داده‌های واقعی همان پلتفرم بسازیم تا متخصصان فارسی‌زبان
              بتوانند با استاندارد جهانی رقابت کنند.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="veloa-card rounded-[26px] p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-purple-400/30 bg-purple-500/15 text-[#e2b6ff]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-base font-extrabold text-white">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-xs leading-6 text-[#c7bdd2] sm:text-sm">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="veloa-card mt-12 rounded-[30px] p-7 sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#e2b6ff]">
                  <Sparkles className="h-4 w-4" />
                  نقشه راه ولوآ
                </span>
                <h3 className="mt-2 text-xl font-black text-white">
                  امروز Preply، به‌زودی Upwork، Freelancer و Fiverr
                </h3>
                <p className="mt-2 max-w-xl text-xs leading-6 text-[#c7bdd2] sm:text-sm">
                  هسته مشترک ولوآ (احراز هویت، کیف پول ماژولار، سپر قوانین،
                  حافظه معنایی و اکستنشن امن کروم) ساخته شده تا هر ایجنت جدید با
                  کیفیت یکپارچه و در کوتاه‌ترین زمان به اکوسیستم اضافه شود.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link
                  href="/agents/preply"
                  className="veloa-btn-glow inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-extrabold"
                >
                  مشاهده ایجنت فعال
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-purple-300/20 bg-white/5 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/10"
                >
                  ارتباط با تیم ولوآ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
