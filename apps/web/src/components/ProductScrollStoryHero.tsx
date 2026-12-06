"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  CheckCircle2,
  Chrome,
  DollarSign,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { VeloaAgentProduct } from "@/lib/agents-catalog";
import { PlatformLogoMark } from "@/components/PlatformLogos";

interface StoryConfig {
  accentRgb: string;
  secondaryRgb: string;
  strokeHex: string;
  targetMonthlyUsd: number;
  rateLabel: string;
  openingPromise: string;
  milestoneNotifications: [string, string, string];
  beats: [
    { tag: string; title: string; desc: string },
    { tag: string; title: string; desc: string },
  ];
  closingHeadline: string;
}

const STORY_BY_PLATFORM: Record<VeloaAgentProduct["slug"], StoryConfig> = {
  preply: {
    accentRgb: "168, 85, 247",
    secondaryRgb: "236, 72, 153",
    strokeHex: "#d8b4fe",
    targetMonthlyUsd: 1840,
    rateLabel: "$10 → $24 / ساعت",
    openingPromise: "از نقطه صفر تا درآمد دلاری پایدار و نشان Super Tutor در Preply",
    milestoneNotifications: [
      "پروفایل ضد-رد تایید شد • نمره ۹۲/۱۰۰",
      "۳ جلسه آزمایشی (Trial) جدید رزرو شد",
      "نشان Super Tutor و نرخ ۲۴ دلار/ساعت فعال شد",
    ],
    beats: [
      {
        tag: "گام ۱ • ورود بدون ریجکت و قیمت‌گذاری دقیق",
        title: "الگوریتم Preply را از روز اول به نفع خودت تنظیم کن",
        desc: "ایجنت ولوآ رقبا، ریجن و زبان واسط تو را تحلیل می‌کند، ۴ بخش بیوگرافی استاندارد و اسکریپت ویدیوی ۶۰ ثانیه‌ای می‌سازد و قیمت ورود دقیق را برای جذب اولین شاگردان مشخص می‌کند.",
      },
      {
        tag: "گام ۲ • چت ایمن، تبدیل Trial و همیار زنده کلاس",
        title: "تبدیل بالای ۵۵٪ شاگردان با همیار زنده سر کلاس",
        desc: "با سپر قوانین چت و آلارم تلگرام زیر ۳ دقیقه پاسخ می‌دهی، در کلاس زنده کارت‌های شکار اشتباه و پاسخ فوری گرامری می‌گیری و بدون ذخیره حتی ۱ ثانیه صدا، شاگرد را به اشتراک ماهانه می‌رسانی.",
      },
    ],
    closingHeadline: "با ایجنت پریپلی ولوآ، تدریس آنلاین را به درآمد دلاری منظم تبدیل کن",
  },
  upwork: {
    accentRgb: "16, 185, 129",
    secondaryRgb: "168, 85, 247",
    strokeHex: "#6ee7b7",
    targetMonthlyUsd: 3400,
    rateLabel: "$25 → $65 / ساعت",
    openingPromise: "شکار قراردادهای دلاری Upwork با ۶۰٪ صرفه‌جویی در Connects",
    milestoneNotifications: [
      "کارفرمای Payment Verified با نرخ استخدام ۸۸٪ پیدا شد",
      "پروپوزال اختصاصی در ۲۵ ثانیه آماده ارسال شد",
      "دعوت به Discovery Call و قرارداد ساعتی بسته شد",
    ],
    beats: [
      {
        tag: "گام ۱ • فیلتر هوشمند کارفرما و توقف سوختن Connects",
        title: "فقط روی پروژه‌هایی پیشنهاد بفرست که واقعاً استخدام می‌کنند",
        desc: "قبل از مصرف حتی یک Connect، تاریخچه پرداخت، بودجه واقعی و نرخ استخدام کارفرما اسکن می‌شود و پروفایل تخصصی تو برای جذب Invite بهینه می‌گردد.",
      },
      {
        tag: "گام ۲ • پروپوزال ضد-کلیشه و بستن قرارداد دلاری",
        title: "دو خط اولی که کارفرما مجبور به باز کردن آن می‌شود",
        desc: "ایجنت آپ‌ورک بر اساس پورتفولیوی واقعی خودت پروپوزال شخصی‌سازی‌شده می‌نویسد و در جلسه مصاحبه با کارت‌های مذاکره نرخ ساعتی کنارت می‌ایستد.",
      },
    ],
    closingHeadline: "با ایجنت آپ‌ورک ولوآ، حرفه‌ای‌تر پروپوزال بفرست و دلاری قرارداد ببند",
  },
  freelancer: {
    accentRgb: "56, 189, 248",
    secondaryRgb: "168, 85, 247",
    strokeHex: "#7dd3fc",
    targetMonthlyUsd: 2250,
    rateLabel: "Bid در ۱۵ ثانیه",
    openingPromise: "سرعت ثانیه‌ای در شکار پروژه‌های Freelancer و پرداخت امن Milestone",
    milestoneNotifications: [
      "پروژه کم‌رقابت با بودجه تاییدشده رصد شد",
      "پیشنهاد Bid دقیق و انسانی در ۱۵ ثانیه آماده شد",
      "Milestone اول تایید و درآمد دلاری آزاد شد",
    ],
    beats: [
      {
        tag: "گام ۱ • رادار لحظه‌ای پروژه‌های کم‌رقابت",
        title: "جزو ۳ نفر اولی باش که پیشنهاد حرفه‌ای می‌فرستند",
        desc: "به محض انتشار پروژه منطبق با مهارتت آلارم می‌گیری، میانگین قیمت رقبا تحلیل می‌شود و از پروژه‌های پرریسک و بی‌بودجه دور می‌مانی.",
      },
      {
        tag: "گام ۲ • پیشنهاد انسانی و مدیریت Milestone",
        title: "تحویل شفاف، پرداخت امن و امتیاز ۵ ستاره مداوم",
        desc: "بدون متن‌های تکراری رباتیک، Bid فنی متمرکز بر نیاز کارفرما آماده می‌شود و چت مذاکره و فازبندی پرداخت‌ها کاملاً حرفه‌ای مدیریت می‌گردد.",
      },
    ],
    closingHeadline: "با ایجنت فریلنسر ولوآ، سریع‌تر برنده شو و درآمد دلاری بساز",
  },
  fiverr: {
    accentRgb: "232, 121, 249",
    secondaryRgb: "45, 212, 191",
    strokeHex: "#f0abfc",
    targetMonthlyUsd: 2680,
    rateLabel: "رشد AOV تا ۴۵٪+",
    openingPromise: "تبدیل ویترین Fiverr به ماشین فروش دلاری با سئوی دقیق Gig",
    milestoneNotifications: [
      "گیگ با ۵ تگ طلایی به صفحه اول جستجو رسید",
      "خریدار بسته Premium سه‌سطحی را انتخاب کرد",
      "سفارش Custom Offer با امتیاز ۵.۰ تحویل شد",
    ],
    beats: [
      {
        tag: "گام ۱ • سئوی کلمات کلیدی و معماری ۳ پکیج پول‌ساز",
        title: "ویترین خدماتی بساز که خودش مشتری جذب کند",
        desc: "کلمات کلیدی کم‌رقابت کشف می‌شوند، توضیحات و FAQ فروش‌محور نوشته می‌شود و پلن‌های Basic / Standard / Premium با بیشترین سودآوری چیده می‌شوند.",
      },
      {
        tag: "گام ۲ • Inbox برق‌آسا و تبدیل پیام به Custom Offer",
        title: "پاسخگویی زیر ۱۵ دقیقه و رشد مشتریان تکرارشونده",
        desc: "با آلارم تلگرام و پیشنهادهای پاسخ ایمن، نرخ پاسخگویی ۱۰۰٪ حفظ می‌شود و هر سوال خریدار به یک سفارش سفارشی با ارزش بالاتر تبدیل می‌گردد.",
      },
    ],
    closingHeadline: "با ایجنت فایور ولوآ، خدماتت را جهانی بفروش و دلاری درآمد بساز",
  },
};

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

// Smooth bell envelope: fades in over [inStart..inEnd], holds, fades out over [outStart..outEnd]
function windowOpacity(
  p: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number
) {
  if (p <= inStart || p >= outEnd) return 0;
  if (p < inEnd) return easeOutCubic((p - inStart) / (inEnd - inStart));
  if (p > outStart) return 1 - easeOutCubic((p - outStart) / (outEnd - outStart));
  return 1;
}

export function ProductScrollStoryHero({ agent }: { agent: VeloaAgentProduct }) {
  const trackRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  const story = STORY_BY_PLATFORM[agent.slug];
  const isLive = agent.status === "live";

  // Smooth damped scroll progress [0..1] (no scroll trap!)
  useEffect(() => {
    let rafId = 0;
    let running = false;
    let targetP = 0;
    let currentP = 0;

    const tick = () => {
      const diff = targetP - currentP;
      if (Math.abs(diff) > 0.001) {
        currentP += diff * 0.16;
        setProgress(currentP);
        rafId = requestAnimationFrame(tick);
      } else {
        currentP = targetP;
        setProgress(currentP);
        running = false;
      }
    };

    const onScroll = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      targetP = clamp(-rect.top / scrollable, 0, 1);
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const jumpToProgress = (targetRatio: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({ top: top + scrollable * targetRatio, behavior: "smooth" });
  };

  // Scroll-driven visual physics (mirrors @gughigug/scroll-locked-video-hero)
  const bgScale = 1 + progress * 0.07;
  const scrollCueOpacity = clamp(1 - progress * 16, 0, 1);

  // 4 progressive beats:
  // 1. Opening Hero Title (0.00 -> 0.25)
  const openOpacity = clamp(1 - progress / 0.25, 0, 1);
  // 2. Story Beat 1 (0.24 -> 0.54)
  const beat1Opacity = windowOpacity(progress, 0.22, 0.32, 0.48, 0.57);
  // 3. Story Beat 2 (0.52 -> 0.79)
  const beat2Opacity = windowOpacity(progress, 0.52, 0.62, 0.74, 0.82);
  // 4. Closing Dollar-Scale CTA (0.78 -> 1.00)
  const closeOpacity = easeOutCubic(clamp((progress - 0.77) / 0.16, 0, 1));

  // Scrubbed live dollar revenue counter & SVG trajectory chart [0..1]
  const chartProgress = easeOutCubic(clamp((progress - 0.14) / 0.72, 0, 1));
  const currentUsd = Math.round(story.targetMonthlyUsd * chartProgress);
  const pathLength = 420;
  const dashOffset = pathLength * (1 - chartProgress);

  // Which step dot is active (0..3)
  const activeStep =
    progress < 0.24 ? 0 : progress < 0.53 ? 1 : progress < 0.78 ? 2 : 3;

  return (
    <section
      ref={trackRef}
      className="relative h-[260vh] w-full bg-[#05030b] sm:h-[310vh]"
    >
      {/* Full-Viewport Scroll-Locked Cinematic Stage */}
      <div className="sticky top-16 flex h-[calc(100dvh-64px)] min-h-[560px] w-full items-center justify-center overflow-hidden bg-[#05030b]">
        {/* ============================================================ */}
        {/* LAYER 1: FULL-BLEED PUSH-IN AGENT & DOLLAR-GROWTH SCENE      */}
        {/* ============================================================ */}
        <div
          style={{ transform: `scale(${bgScale.toFixed(4)})` }}
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          {/* Subtle Obsidian Tech Grid */}
          <div
            className="absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(226,182,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(226,182,255,0.08) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />

          {/* Scroll-Expanding Radial Platform Aura */}
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(${Math.round(
                440 + progress * 260
              )}px ${Math.round(320 + progress * 160)}px at 50% 48%, rgba(${
                story.accentRgb
              }, ${(0.22 + progress * 0.2).toFixed(2)}), transparent 72%), radial-gradient(480px 260px at 50% 82%, rgba(${
                story.secondaryRgb
              }, ${(0.12 + progress * 0.14).toFixed(2)}), transparent 74%)`,
            }}
          />

          {/* Centered Iconic 3D Agent Artwork Rotating & Illuminating Gently */}
          <div
            style={{
              opacity: 0.34 + (1 - Math.abs(progress - 0.5) * 0.5) * 0.26,
              transform: `translate(-50%, -50%) scale(${(0.92 + progress * 0.18).toFixed(
                3
              )})`,
            }}
            className="absolute left-1/2 top-1/2 h-[300px] w-[300px] overflow-hidden rounded-full border border-white/10 shadow-[0_0_90px_rgba(168,85,247,0.3)] sm:h-[460px] sm:w-[460px]"
          >
            <img
              src={agent.image}
              alt={agent.nameFa}
              className="h-full w-full object-cover brightness-110"
            />
          </div>

          {/* Scrubbed Live Dollar-Earning Growth Curve (Middle Act Visual!) */}
          <div
            style={{
              opacity: clamp(chartProgress * 1.4, 0, 0.92),
            }}
            className="absolute inset-x-0 bottom-[14%] mx-auto flex max-w-4xl flex-col items-center px-5 sm:bottom-[12%]"
          >
            <svg
              viewBox="0 0 420 110"
              className="h-24 w-full max-w-2xl overflow-visible sm:h-32"
              fill="none"
            >
              <defs>
                <linearGradient id="usdLine" x1="0" y1="0" x2="420" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor={story.strokeHex} stopOpacity="0.35" />
                  <stop offset="55%" stopColor="#34d399" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#ffffff" />
                </linearGradient>
              </defs>
              {/* Baseline grid */}
              <line x1="0" y1="98" x2="420" y2="98" stroke="rgba(255,255,255,0.12)" strokeDasharray="4 6" />
              <line x1="0" y1="54" x2="420" y2="54" stroke="rgba(255,255,255,0.07)" strokeDasharray="4 6" />
              {/* Scrubbed growth curve */}
              <path
                d="M 10 96 C 85 92, 130 78, 195 62 C 265 44, 330 22, 410 10"
                stroke="url(#usdLine)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={pathLength}
                strokeDashoffset={dashOffset}
              />
            </svg>
          </div>
        </div>

        {/* Signature @gughigug Full-Bleed Dark Vignette */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(rgba(5, 3, 11, 0.58), rgba(5, 3, 11, 0.16) 28%, rgba(5, 3, 11, 0.24) 68%, rgba(5, 3, 11, 0.82))",
          }}
        />

        {/* ============================================================ */}
        {/* FLOATING LIVE DOLLAR REVENUE HUD (Visible across Middle Act) */}
        {/* ============================================================ */}
        <div
          style={{
            opacity: windowOpacity(progress, 0.14, 0.24, 0.86, 0.96),
            transform: `translateY(${(1 - clamp(progress * 4, 0, 1)) * -12}px)`,
          }}
          className="pointer-events-none absolute inset-x-4 top-4 z-20 mx-auto flex max-w-4xl items-center justify-between gap-2 sm:top-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-[#0b0714]/88 px-3.5 py-1.5 backdrop-blur-md">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              <DollarSign className="h-3.5 w-3.5" />
            </span>
            <div className="text-right leading-none">
              <div className="text-[9px] font-bold text-[#aea4b4]">
                پتانسیل درآمد ماهانه {agent.platform}
              </div>
              <div
                dir="ltr"
                className="mt-0.5 tabular-nums text-xs font-black text-emerald-300 sm:text-sm"
              >
                ${currentUsd.toLocaleString("en-US")} / mo
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/25 bg-[#0b0714]/88 px-3 py-1.5 text-[11px] font-extrabold text-[#e6ccff] backdrop-blur-md">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
            <span dir="ltr">{story.rateLabel}</span>
          </div>
        </div>

        {/* ============================================================ */}
        {/* BEAT 1: OPENING CINEMATIC TITLE (0% -> 25%)                  */}
        {/* ============================================================ */}
        <div
          style={{
            opacity: openOpacity,
            transform: `translate3d(0, ${(-progress * 80).toFixed(1)}px, 0) scale(${(
              1 -
              progress * 0.14
            ).toFixed(3)})`,
            pointerEvents: openOpacity > 0.25 ? "auto" : "none",
          }}
          className="relative z-20 mx-auto max-w-4xl px-5 text-center will-change-transform"
        >
          <div className="inline-flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-300/30 bg-[#120a22]/90 px-3.5 py-1.5 text-xs font-extrabold text-white backdrop-blur-md">
              <PlatformLogoMark platform={agent.platform} className="h-4 w-4" />
              <span className="font-sans">{agent.shortTitle}</span>
            </span>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-extrabold backdrop-blur-md ${agent.badgeClass}`}
            >
              {agent.statusLabel}
            </span>
          </div>

          <h1
            className="veloa-gradient-text mt-5 font-black leading-[1.15] tracking-tight"
            style={{
              fontSize: "clamp(30px, 6vw, 68px)",
              textShadow: "0 4px 32px rgba(0,0,0,0.65)",
            }}
          >
            {agent.nameFa}
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm font-bold leading-7 text-[#e8def2] sm:text-lg sm:leading-8">
            {story.openingPromise}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={agent.appHref}
              className="veloa-btn-glow inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold sm:text-sm"
            >
              {isLive
                ? "شروع رایگان در استودیو ولوآ"
                : "عضویت در لیست انتظار"}
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <a
              href="#pricing"
              className="inline-flex items-center gap-2 rounded-full border border-purple-300/25 bg-[#120b20]/85 px-5 py-3 text-xs font-bold text-white backdrop-blur-md transition hover:border-purple-400/55 sm:text-sm"
            >
              مشاهده تعرفه‌ها
            </a>
          </div>
        </div>

        {/* ============================================================ */}
        {/* BEAT 2: SCROLL STORY STEP 1 (24% -> 54%)                     */}
        {/* ============================================================ */}
        <div
          style={{
            opacity: beat1Opacity,
            transform: `translate3d(0, ${((1 - beat1Opacity) * 20).toFixed(1)}px, 0)`,
            pointerEvents: beat1Opacity > 0.3 ? "auto" : "none",
          }}
          className="absolute inset-x-4 z-20 mx-auto max-w-2xl will-change-transform"
        >
          <div className="rounded-[28px] border border-purple-300/30 bg-[#0d0819]/88 p-5 text-center shadow-[0_24px_70px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/20 px-3.5 py-1 text-[11px] font-extrabold text-[#e6ccff]">
              <Sparkles className="h-3.5 w-3.5" />
              {story.beats[0].tag}
            </span>
            <h2 className="mt-3.5 text-xl font-black leading-snug text-white sm:text-3xl">
              {story.beats[0].title}
            </h2>
            <p className="mt-3 text-xs leading-7 text-[#ddd3e8] sm:text-sm sm:leading-8">
              {story.beats[0].desc}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1.5 text-[11px] font-extrabold text-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>{story.milestoneNotifications[0]}</span>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* BEAT 3: SCROLL STORY STEP 2 (52% -> 79%)                     */}
        {/* ============================================================ */}
        <div
          style={{
            opacity: beat2Opacity,
            transform: `translate3d(0, ${((1 - beat2Opacity) * 20).toFixed(1)}px, 0)`,
            pointerEvents: beat2Opacity > 0.3 ? "auto" : "none",
          }}
          className="absolute inset-x-4 z-20 mx-auto max-w-2xl will-change-transform"
        >
          <div className="rounded-[28px] border border-emerald-400/30 bg-[#0c0a18]/88 p-5 text-center shadow-[0_24px_70px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-1 text-[11px] font-extrabold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {story.beats[1].tag}
            </span>
            <h2 className="mt-3.5 text-xl font-black leading-snug text-white sm:text-3xl">
              {story.beats[1].title}
            </h2>
            <p className="mt-3 text-xs leading-7 text-[#ddd3e8] sm:text-sm sm:leading-8">
              {story.beats[1].desc}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/25 bg-purple-500/15 px-3 py-1 text-[11px] font-bold text-[#e6ccff]">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                {story.milestoneNotifications[1]}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-200">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-300" />
                {story.milestoneNotifications[2]}
              </span>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* BEAT 4: CLOSING CINEMATIC REVEAL & CTAS (78% -> 100%)        */}
        {/* ============================================================ */}
        <div
          style={{
            opacity: closeOpacity,
            transform: `translate3d(0, ${((1 - closeOpacity) * 24).toFixed(1)}px, 0) scale(${(
              0.96 +
              closeOpacity * 0.04
            ).toFixed(3)})`,
            pointerEvents: closeOpacity > 0.35 ? "auto" : "none",
          }}
          className="absolute inset-x-4 z-20 mx-auto max-w-3xl text-center will-change-transform"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-4 py-1 text-xs font-extrabold text-emerald-300 backdrop-blur-md">
            <DollarSign className="h-3.5 w-3.5" />
            مسیر روشن درآمد دلاری با {agent.shortTitle}
          </span>

          <h2
            className="veloa-gradient-text mt-4 font-black leading-tight"
            style={{
              fontSize: "clamp(22px, 3.6vw, 42px)",
              textShadow: "0 4px 24px rgba(0,0,0,0.65)",
            }}
          >
            {story.closingHeadline}
          </h2>

          {/* 3 Product Hero Telemetry Stats */}
          <div className="mx-auto mt-6 grid max-w-xl grid-cols-3 gap-2.5 sm:gap-3.5">
            {agent.heroMetrics.map((m) => (
              <div
                key={m.label}
                className="rounded-2xl border border-purple-300/25 bg-[#120b20]/88 p-3 text-center backdrop-blur-md sm:p-4"
              >
                <div
                  dir="ltr"
                  className="tabular-nums text-sm font-black text-[#e6ccff] sm:text-xl"
                >
                  {m.value}
                </div>
                <div className="mt-1 text-[10px] text-[#aea4b4] sm:text-[11px]">
                  {m.label}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <Link
              href={agent.appHref}
              className="veloa-btn-glow inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold sm:text-sm"
            >
              {isLive
                ? "شروع رایگان در استودیو ولوآ"
                : "عضویت در لیست انتظار نسخه زودهنگام"}
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <a
              href="#pricing"
              className="inline-flex items-center gap-2 rounded-full border border-purple-300/25 bg-[#140d23]/90 px-5 py-3 text-xs font-bold text-white backdrop-blur-md transition hover:border-purple-400/55 sm:text-sm"
            >
              مشاهده تعرفه‌ها
            </a>
            {isLive && (
              <Link
                href="/app/preply/growth"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-xs font-extrabold text-emerald-300 backdrop-blur-md transition hover:bg-emerald-500/25"
              >
                <Chrome className="h-4 w-4" />
                افزونه ایمن کروم
              </Link>
            )}
          </div>
        </div>

        {/* ============================================================ */}
        {/* BOTTOM SCROLL CUE (fades immediately when scrolling starts)  */}
        {/* ============================================================ */}
        <button
          type="button"
          onClick={() => jumpToProgress(0.36)}
          style={{
            opacity: scrollCueOpacity,
            pointerEvents: scrollCueOpacity > 0.2 ? "auto" : "none",
          }}
          className="absolute bottom-11 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1.5 text-[11px] font-bold text-[#e2d9ec] transition-opacity duration-300"
        >
          <span className="tracking-wide opacity-85">اسکرول برای دیدن مسیر درآمد دلاری</span>
          <ArrowDown className="h-4 w-4 animate-bounce text-[#d7b8ff]" />
        </button>

        {/* Quick Tap Chapter Dots (super helpful on Mobile & Desktop!) */}
        <div className="absolute bottom-3.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#0c0716]/85 px-3 py-1 backdrop-blur-md">
          {[0, 0.36, 0.65, 0.96].map((ratio, idx) => (
            <button
              key={ratio}
              type="button"
              onClick={() => jumpToProgress(ratio)}
              aria-label={`مرحله ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                activeStep === idx
                  ? "w-7 bg-gradient-to-r from-[#b267f0] to-[#34d399]"
                  : "w-2 bg-white/25 hover:bg-white/55"
              }`}
            />
          ))}
        </div>

        {/* Signature 2px Flush Progress Bar at Bottom Edge (@gughigug style) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[2.5px] bg-white/12">
          <div
            style={{
              transform: `scaleX(${Math.max(0.02, progress).toFixed(4)})`,
              transformOrigin: "left center",
            }}
            className="h-full w-full bg-gradient-to-r from-[#b267f0] via-[#e2b6ff] to-[#34d399]"
          />
        </div>
      </div>
    </section>
  );
}
