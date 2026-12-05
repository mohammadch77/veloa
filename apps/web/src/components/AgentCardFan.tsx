"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { VELOA_AGENTS } from "@/lib/agents-catalog";
import { PlatformLogoMark } from "@/components/PlatformLogos";

export function AgentCardFan() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = VELOA_AGENTS.length;
  const activeAgent = VELOA_AGENTS[activeIndex];

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 5200);
    return () => clearInterval(timer);
  }, [paused, count]);

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % count);

  const getRelativeOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  return (
    <div
      className="relative mx-auto mt-10 max-w-5xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Radial Obsidian-Violet Stage Aura */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/20 blur-[110px]"
      />

      {/* Fanned Cards Stage */}
      <div
        dir="ltr"
        className="relative mx-auto flex h-[390px] w-full items-center justify-center overflow-visible sm:h-[430px]"
      >
        {VELOA_AGENTS.map((agent, index) => {
          const offset = getRelativeOffset(index);
          const isCenter = offset === 0;
          const absOffset = Math.abs(offset);

          // Fan arc geometry inspired by @aashirzayd/components/card-fan
          const translateX = offset * 170;
          const translateY = absOffset === 0 ? 0 : absOffset === 1 ? 26 : 56;
          const rotate = offset * 9;
          const scale = isCenter ? 1 : absOffset === 1 ? 0.88 : 0.78;
          const zIndex = 30 - absOffset * 10;
          const opacity = isCenter ? 1 : absOffset === 1 ? 0.74 : 0.44;

          return (
            <div
              key={agent.slug}
              role="button"
              tabIndex={0}
              onClick={() => {
                if (!isCenter) setActiveIndex(index);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveIndex(index);
                }
              }}
              style={{
                transform: `translateX(${translateX}px) translateY(${translateY}px) rotate(${rotate}deg) scale(${scale})`,
                zIndex,
                opacity,
                transition:
                  "transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease, filter 420ms ease",
              }}
              className={`group absolute w-[260px] select-none rounded-[28px] sm:w-[300px] ${
                isCenter
                  ? "cursor-default"
                  : "cursor-pointer saturate-75 hover:opacity-95"
              }`}
            >
              <div
                className={`relative overflow-hidden rounded-[28px] border p-3.5 backdrop-blur-xl transition-all duration-300 ${
                  isCenter
                    ? "border-purple-300/45 bg-gradient-to-b from-[#1e1233]/95 via-[#120b20]/95 to-[#0b0714]/98 shadow-[0_28px_70px_rgba(0,0,0,0.75),0_0_45px_rgba(178,103,240,0.32)]"
                    : "border-purple-300/15 bg-[#120c1e]/85 shadow-[0_18px_40px_rgba(0,0,0,0.6)]"
                }`}
              >
                {/* Specular diagonal sheen on center hover */}
                {isCenter && (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -inset-12 rotate-12 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  />
                )}

                {/* Agent 3D Artwork */}
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-purple-300/20 bg-[#08060c]">
                  <img
                    src={agent.image}
                    alt={agent.nameFa}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Platform badge top-left */}
                  <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0a0612]/80 px-2.5 py-1 text-[11px] font-extrabold text-white backdrop-blur-md">
                    <PlatformLogoMark platform={agent.platform} className="h-4 w-4" />
                    <span className="font-sans">{agent.platform}</span>
                  </div>
                  {/* Status badge top-right */}
                  <div
                    dir="rtl"
                    className={`absolute right-2.5 top-2.5 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold backdrop-blur-md ${agent.badgeClass}`}
                  >
                    {agent.status === "live"
                      ? "فعال"
                      : agent.status === "beta"
                      ? "بتا"
                      : "به‌زودی"}
                  </div>
                </div>

                {/* Card Copy */}
                <div dir="rtl" className="mt-3.5 px-1 text-right">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-white">
                      {agent.nameFa}
                    </h3>
                    <Sparkles className="h-4 w-4 shrink-0 text-[#d7b8ff]" />
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-5 text-[#c5bad2]">
                    {agent.tagline}
                  </p>

                  {isCenter && (
                    <div className="mt-3.5 flex items-center gap-2">
                      <Link
                        href={agent.productHref}
                        className="veloa-btn-glow inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold"
                      >
                        مشاهده و تعرفه ایجنت
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Floating Pill Controls (Card-Fan Style) */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-purple-300/20 bg-[#130d20]/90 px-3 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="ایجنت قبلی"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-purple-300/15 bg-white/5 text-[#e2d9ec] transition hover:border-purple-400/50 hover:bg-purple-500/20 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1.5 px-1">
            {VELOA_AGENTS.map((agent, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={agent.slug}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`نمایش ${agent.nameFa}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    active
                      ? "w-7 bg-gradient-to-r from-[#b267f0] to-[#e2b6ff] shadow-[0_0_12px_rgba(178,103,240,0.8)]"
                      : "w-2 bg-purple-300/30 hover:bg-purple-300/60"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="ایجنت بعدی"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-purple-300/15 bg-white/5 text-[#e2d9ec] transition hover:border-purple-400/50 hover:bg-purple-500/20 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>

        {/* Active Agent Mini Telemetry Pill */}
        <Link
          href={activeAgent.productHref}
          className="inline-flex items-center gap-2 rounded-full border border-purple-300/20 bg-[#130d20]/85 px-4 py-2 text-xs font-bold text-[#e2d9ec] backdrop-blur-xl transition hover:border-purple-400/45 hover:text-white"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>{activeAgent.nameFa}</span>
          <span className="text-[#a99cb8]">•</span>
          <span className="text-[#d7b8ff]">{activeAgent.heroMetrics[0].value}</span>
        </Link>
      </div>
    </div>
  );
}
