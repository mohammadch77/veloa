import Link from "next/link";
import { CheckCircle2, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductScrollStoryHero } from "@/components/ProductScrollStoryHero";
import { CodehagenPricing } from "@/components/CodehagenPricing";
import { RadialModulesGallery } from "@/components/RadialModulesGallery";
import { VELOA_AGENTS, type VeloaAgentProduct } from "@/lib/agents-catalog";

export function AgentProductView({ agent }: { agent: VeloaAgentProduct }) {
  const otherAgents = VELOA_AGENTS.filter((a) => a.slug !== agent.slug);

  return (
    <div className="min-h-screen bg-[#08060c] text-[#f5f3f7]">
      <Navbar />

      {/* 1. Scroll-Locked Dollar-Earning Story Hero (@gughigug/scroll-locked-video-hero) */}
      <ProductScrollStoryHero agent={agent} />

      {/* 2. 4 Core Modules Breakdown — Radial Scroll Gallery (@iamsatish4564) */}
      <section className="border-t border-purple-300/10 py-14 sm:py-20">
        <RadialModulesGallery agent={agent} />

        {/* Core Capabilities Checklist */}
        <div className="mx-auto mt-10 max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="veloa-card rounded-[28px] p-6 sm:p-8">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#e2b6ff]">
              <Sparkles className="h-4 w-4" />
              <span>چرا این ایجنت با ابزارهای عمومی هوش مصنوعی فرق دارد؟</span>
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

      {/* 3. Codehagen-Inspired Modular Pricing Section */}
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

      {/* 4. Explore Other Veloa Agents */}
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
                  loading="lazy"
                  decoding="async"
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
