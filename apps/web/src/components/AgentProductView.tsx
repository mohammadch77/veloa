import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Chrome,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { PlatformLogoMark } from "@/components/PlatformLogos";
import { CodehagenPricing } from "@/components/CodehagenPricing";
import { VELOA_AGENTS, type VeloaAgentProduct } from "@/lib/agents-catalog";

export function AgentProductView({ agent }: { agent: VeloaAgentProduct }) {
  const isLive = agent.status === "live";
  const otherAgents = VELOA_AGENTS.filter((a) => a.slug !== agent.slug);

  return (
    <div className="min-h-screen bg-[#08060c] text-[#f5f3f7]">
      <Navbar />

      {/* Product Hero */}
      <section className="veloa-hero-grid relative overflow-hidden pb-16 pt-14 sm:pb-24 sm:pt-20">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-16 h-[380px] w-[620px] -translate-x-1/2 rounded-full bg-purple-600/20 blur-[120px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Copy Column */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-purple-300/25 bg-[#150e24]/90 px-3.5 py-1.5 text-xs font-extrabold text-white">
                  <PlatformLogoMark platform={agent.platform} className="h-4 w-4" />
                  <span className="font-sans">{agent.shortTitle}</span>
                </span>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-extrabold ${agent.badgeClass}`}
                >
                  {agent.statusLabel}
                </span>
              </div>

              <h1 className="veloa-gradient-text mt-5 text-3xl font-black leading-tight sm:text-5xl">
                {agent.nameFa}
              </h1>
              <p className="mt-4 text-base font-bold leading-8 text-[#e2d4f5] sm:text-lg">
                {agent.tagline}
              </p>
              <p className="mt-4 text-sm leading-7 text-[#bfb5cb]">
                {agent.description}
              </p>

              {/* Hero Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={agent.appHref}
                  className="veloa-btn-glow inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold"
                >
                  {isLive
                    ? "شروع رایگان در استودیو ولوآ"
                    : "عضویت در لیست انتظار نسخه زودهنگام"}
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <a
                  href="#pricing"
                  className="inline-flex items-center gap-2 rounded-full border border-purple-300/25 bg-white/5 px-6 py-3.5 text-sm font-bold text-white transition hover:border-purple-400/50 hover:bg-purple-500/15"
                >
                  مشاهده تعرفه‌ها و ماژول‌ها
                </a>
                {isLive && (
                  <Link
                    href="/app/preply/growth"
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-5 py-3.5 text-xs font-extrabold text-emerald-300 transition hover:bg-emerald-500/20"
                  >
                    <Chrome className="h-4 w-4" />
                    دانلود افزونه ایمن کروم
                  </Link>
                )}
              </div>

              {/* 3 Hero Telemetry Stats */}
              <div className="mt-9 grid grid-cols-3 gap-3 sm:max-w-xl">
                {agent.heroMetrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-2xl border border-purple-300/15 bg-[#120b20]/85 p-3.5 text-center backdrop-blur-md"
                  >
                    <div
                      dir="ltr"
                      className="tabular-nums text-base font-black text-[#e6ccff] sm:text-xl"
                    >
                      {m.value}
                    </div>
                    <div className="mt-1 text-[11px] text-[#9c90ad]">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3D Glass Visual Showcase Column */}
            <div className="lg:col-span-5">
              <div className="veloa-beam-border rounded-[32px] p-[1.5px]">
                <div className="overflow-hidden rounded-[31px] bg-[#0e081a] p-4">
                  <div className="relative aspect-square w-full overflow-hidden rounded-[24px] border border-purple-300/20 bg-[#08060c]">
                    <img
                      src={agent.image}
                      alt={agent.nameFa}
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#08060c] via-[#08060c]/60 to-transparent p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-[11px] font-extrabold text-emerald-300 backdrop-blur-md">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          سپر قوانین {agent.platform} فعال
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-purple-300/25 bg-[#150e24]/85 px-2.5 py-1 text-[10px] font-bold text-[#e2b6ff]">
                          <Lock className="h-3 w-3" />
                          Human-in-the-Loop
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Modules Breakdown */}
      <section className="border-t border-purple-300/10 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/25 bg-purple-500/10 px-4 py-1 text-xs font-extrabold text-[#d7b8ff]">
              <Sparkles className="h-3.5 w-3.5" />
              معماری ۴ ماژوله {agent.shortTitle}
            </span>
            <h2 className="mt-4 text-2xl font-black text-white sm:text-4xl">
              هر ماژول دقیقاً یکی از گلوگاه‌های رشد در {agent.platform} را حل
              می‌کند
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
            {agent.modules.map((mod) => (
              <div
                key={mod.code}
                className="veloa-card flex flex-col justify-between rounded-[28px] p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-xs font-extrabold text-[#e2b6ff]">
                      {mod.code}
                    </span>
                    <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
                      {mod.metric}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-white">
                    {mod.title}
                  </h3>
                  <p className="mt-2.5 text-xs leading-7 text-[#c7bdd2] sm:text-sm">
                    {mod.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Core Capabilities Checklist */}
          <div className="veloa-card mt-8 rounded-[28px] p-6 sm:p-8">
            <div className="text-sm font-extrabold text-[#e2b6ff]">
              چرا این ایجنت با ابزارهای عمومی هوش مصنوعی فرق دارد؟
            </div>
            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {agent.capabilities.map((cap) => (
                <div
                  key={cap}
                  className="flex items-start gap-2.5 rounded-2xl border border-purple-300/10 bg-[#0b0714]/80 p-4 text-xs leading-6 text-[#e8def2]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{cap}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Codehagen-Inspired Modular Pricing Section */}
      <section
        id="pricing"
        className="border-t border-purple-300/10 bg-[#0a0712]/70 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CodehagenPricing
            title={`تعرفه‌های ${agent.nameFa}`}
            subtitle="قیمت‌گذاری شفاف، ماژولار و قابل ارتقا — با امکان شروع سریع و تخفیف ۲۰ درصدی در پرداخت سالانه."
            tiers={agent.pricingTiers}
          />
        </div>
      </section>

      {/* Explore Other Veloa Agents */}
      <section className="border-t border-purple-300/10 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-white sm:text-2xl">
                سایر ایجنت‌های اکوسیستم ولوآ
              </h2>
              <p className="mt-1 text-xs text-[#9c90ad]">
                یک حساب کاربری واحد برای رشد در تمام پلتفرم‌های بین‌المللی
              </p>
            </div>
            <Link
              href="/"
              className="text-xs font-extrabold text-[#e2b6ff] hover:text-white"
            >
              بازگشت به صفحه اصلی ولوآ ←
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
            {otherAgents.map((other) => (
              <Link
                key={other.slug}
                href={other.productHref}
                className="veloa-card group flex items-center gap-4 rounded-[24px] p-4"
              >
                <img
                  src={other.image}
                  alt={other.nameFa}
                  className="h-16 w-16 shrink-0 rounded-2xl border border-purple-300/20 object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans text-xs font-extrabold text-[#d7b8ff]">
                      {other.platform}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[9px] font-bold ${other.badgeClass}`}
                    >
                      {other.status === "live" ? "فعال" : "به‌زودی"}
                    </span>
                  </div>
                  <div className="mt-1 truncate text-sm font-extrabold text-white">
                    {other.nameFa}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-[#9b8faa]">
                    {other.tagline}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
