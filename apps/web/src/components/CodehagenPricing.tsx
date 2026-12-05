"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Sparkles } from "lucide-react";
import type { AgentPricingTier } from "@/lib/agents-catalog";

interface CodehagenPricingProps {
  title?: string;
  subtitle?: string;
  tiers: AgentPricingTier[];
}

export function CodehagenPricing({
  title = "تعرفه‌های شفاف و ماژولار",
  subtitle = "فقط برای ماژولی هزینه کنید که همین الان در مسیر رشد شما بیشترین بازده را دارد.",
  tiers,
}: CodehagenPricingProps) {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="mx-auto max-w-6xl">
      {/* Centered Header + Annual Toggle Switch (inspired by @Codehagen/components/pricing) */}
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/25 bg-purple-500/10 px-4 py-1 text-xs font-extrabold text-[#d7b8ff]">
          <Sparkles className="h-3.5 w-3.5" />
          قیمت‌گذاری ماژولار ولوآ
        </span>
        <h2 className="veloa-gradient-text mt-4 text-2xl font-black sm:text-4xl">
          {title}
        </h2>
        <p className="mt-3 text-sm leading-7 text-[#bfb5cb]">{subtitle}</p>

        {/* Interactive Billing Switch */}
        <div className="mt-7 inline-flex items-center gap-3 rounded-full border border-purple-300/20 bg-[#130d21]/90 px-4 py-2 backdrop-blur-xl">
          <span
            className={`text-xs font-bold transition ${
              !annual ? "text-white" : "text-[#8e829e]"
            }`}
          >
            پرداخت ماهانه
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={annual}
            onClick={() => setAnnual((v) => !v)}
            className={`relative inline-flex h-7 w-13 items-center rounded-full border transition-colors ${
              annual
                ? "border-purple-300/50 bg-gradient-to-r from-[#9333ea] to-[#c084fc]"
                : "border-purple-300/25 bg-[#1e1530]"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-300 ${
                annual ? "-translate-x-7" : "-translate-x-1"
              }`}
            />
          </button>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold transition ${
              annual ? "text-white" : "text-[#8e829e]"
            }`}
          >
            <span>پرداخت سالانه</span>
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300">
              ۲۰٪ تخفیف
            </span>
          </span>
        </div>
      </div>

      {/* 3-Column Equal-Height Pricing Cards */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {tiers.map((tier) => {
          const price = annual ? tier.yearlyPrice : tier.monthlyPrice;
          const unit = annual ? tier.unitYearly : tier.unitMonthly;

          return (
            <div
              key={tier.id}
              className={`relative flex flex-col justify-between rounded-[26px] border p-7 transition-all duration-300 ${
                tier.highlighted
                  ? "border-purple-400/60 bg-gradient-to-b from-[#23143b]/95 via-[#150d26]/95 to-[#0d0818] shadow-[0_0_55px_rgba(178,103,240,0.28)] lg:-translate-y-2"
                  : "border-purple-300/15 bg-[#110b1d]/90 hover:border-purple-400/35"
              }`}
            >
              {/* Popular Corner Pill */}
              {tier.badge && (
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${
                      tier.highlighted
                        ? "bg-gradient-to-r from-[#b267f0] to-[#d99bff] text-[#090512]"
                        : "border border-purple-300/20 bg-white/5 text-[#d7b8ff]"
                    }`}
                  >
                    {tier.badge}
                  </span>
                  {tier.highlighted && (
                    <span className="text-[11px] font-extrabold text-emerald-300">
                      پیشنهاد ویژه
                    </span>
                  )}
                </div>
              )}

              <div>
                <h3 className="text-lg font-extrabold text-white">{tier.name}</h3>

                {/* Animated Price Display */}
                <div className="mt-5 flex items-baseline gap-2">
                  <span
                    key={price}
                    className="veloa-fade-up tabular-nums text-3xl font-black text-white sm:text-4xl"
                  >
                    {price}
                  </span>
                  <span className="text-xs font-bold text-[#aea4b4]">{unit}</span>
                </div>

                {/* Feature List */}
                <ul className="mt-6 space-y-3 border-t border-purple-300/15 pt-6 text-xs leading-6 text-[#ded5e9]">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                          tier.highlighted
                            ? "bg-purple-400/25 text-[#e6ccff]"
                            : "bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 border-t border-purple-300/10 pt-5">
                <Link
                  href={tier.ctaHref}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-extrabold transition ${
                    tier.highlighted
                      ? "veloa-btn-glow"
                      : "border border-purple-300/25 bg-white/5 text-white hover:border-purple-400/50 hover:bg-purple-500/15"
                  }`}
                >
                  {tier.ctaLabel}
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <p className="mt-3 text-center text-[11px] leading-5 text-[#988ca8]">
                  {tier.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
