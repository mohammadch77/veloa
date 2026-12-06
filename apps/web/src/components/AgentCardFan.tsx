"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
  Sparkles,
} from "lucide-react";
import { VELOA_AGENTS } from "@/lib/agents-catalog";
import { PlatformLogoMark } from "@/components/PlatformLogos";

const CARD_GLOWS: Record<string, string> = {
  preply: "shadow-[0_20px_70px_rgba(168,85,247,0.45)]",
  upwork: "shadow-[0_20px_70px_rgba(16,185,129,0.4)]",
  freelancer: "shadow-[0_20px_70px_rgba(56,189,248,0.4)]",
  fiverr: "shadow-[0_20px_70px_rgba(232,121,249,0.42)]",
};

const AMBIENT_AURA: Record<string, string> = {
  preply: "rgba(168,85,247,0.28)",
  upwork: "rgba(16,185,129,0.24)",
  freelancer: "rgba(56,189,248,0.24)",
  fiverr: "rgba(232,121,249,0.26)",
};

export function AgentCardFan() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [mobileTab, setMobileTab] = useState<"card" | "services">("card");
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef(0);

  const count = VELOA_AGENTS.length;
  const activeAgent = VELOA_AGENTS[activeIndex];

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused, count]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
    setMobileTab("card");
  };
  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % count);
    setMobileTab("card");
  };

  // Native smooth touch swipe left/right for mobile
  const onTouchStart = (e: React.TouchEvent) => {
    setPaused(true);
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
  };
  const onTouchEnd = () => {
    if (touchStartX.current === null) return;
    const dx = touchDeltaX.current;
    if (Math.abs(dx) > 42) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  };

  const getRelativeOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  return (
    <div
      className="relative mx-auto max-w-6xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Dynamic Colored Stage Spotlight */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[440px] transition-all duration-700"
        style={{
          background: `radial-gradient(560px 280px at 50% 45%, ${
            AMBIENT_AURA[activeAgent.slug] ?? "rgba(168,85,247,0.25)"
          }, transparent 74%)`,
        }}
      />

      {/* ============================================================== */}
      {/* MOBILE-FIRST SWIPEABLE INTEGRATED CARD (ZERO VERTICAL HUNT!)   */}
      {/* ============================================================== */}
      <div className="md:hidden">
        {/* Quick Platform Pill Switcher at Top */}
        <div className="mb-4 flex items-center justify-center gap-1.5 overflow-x-auto pb-1">
          {VELOA_AGENTS.map((agent, idx) => (
            <button
              key={agent.slug}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                setMobileTab("card");
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-extrabold transition ${
                idx === activeIndex
                  ? "border-purple-400/70 bg-purple-500/25 text-white shadow-[0_0_16px_rgba(178,103,240,0.35)]"
                  : "border-purple-300/15 bg-[#120b20]/90 text-[#b7aac6]"
              }`}
            >
              <PlatformLogoMark platform={agent.platform} className="h-3.5 w-3.5" />
              <span className="font-sans">{agent.platform}</span>
            </button>
          ))}
        </div>

        {/* Single Touch-Swipeable Card with Instant Inline View Switch */}
        <div
          key={activeAgent.slug}
          className={`veloa-fade-up veloa-beam-border mx-auto max-w-sm rounded-[28px] p-[2px] ${
            CARD_GLOWS[activeAgent.slug] ?? ""
          }`}
        >
          <div className="overflow-hidden rounded-[26px] bg-gradient-to-b from-[#1e1236] via-[#130b22] to-[#0b0714] p-4">
            {/* Compact Header + Toggle Pill (Card vs Services in Same Spot!) */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0a0613]/85 px-2.5 py-1 text-[11px] font-extrabold text-white">
                <PlatformLogoMark platform={activeAgent.platform} className="h-4 w-4" />
                <span className="font-sans">{activeAgent.platform}</span>
              </div>

              <div className="inline-flex rounded-full border border-purple-300/20 bg-[#0b0714] p-0.5 text-[11px] font-extrabold">
                <button
                  type="button"
                  onClick={() => setMobileTab("card")}
                  className={`rounded-full px-3 py-1 transition ${
                    mobileTab === "card"
                      ? "bg-purple-500/35 text-white"
                      : "text-[#9c90ad]"
                  }`}
                >
                  نمای کلی
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab("services")}
                  className={`rounded-full px-3 py-1 transition ${
                    mobileTab === "services"
                      ? "bg-purple-500/35 text-white"
                      : "text-[#9c90ad]"
                  }`}
                >
                  خدمات و آمار
                </button>
              </div>
            </div>

            {mobileTab === "card" ? (
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#090512]">
                  <img
                    src={activeAgent.image}
                    alt={activeAgent.nameFa}
                    className="h-full w-full object-cover brightness-110"
                  />
                  <span
                    className={`absolute right-2.5 top-2.5 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold backdrop-blur-md ${activeAgent.badgeClass}`}
                  >
                    {activeAgent.statusLabel}
                  </span>
                </div>

                <h3 className="mt-3.5 text-lg font-black text-white">
                  {activeAgent.nameFa}
                </h3>
                <p className="mt-1 text-xs leading-6 text-[#d5cbe2]">
                  {activeAgent.tagline}
                </p>

                {/* Instant 2 Key Capabilities + Metrics Preview Right on Screen */}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {activeAgent.heroMetrics.slice(0, 2).map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl border border-purple-300/15 bg-[#0b0714]/90 px-3 py-2 text-center"
                    >
                      <div dir="ltr" className="tabular-nums text-xs font-black text-[#e6ccff]">
                        {m.value}
                      </div>
                      <div className="mt-0.5 text-[10px] text-[#9c90ad]">{m.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="veloa-fade-up space-y-2.5 py-1">
                <div className="text-xs font-extrabold text-[#e2b6ff]">
                  ۴ قابلیت کلیدی {activeAgent.nameFa}:
                </div>
                {activeAgent.capabilities.map((cap) => (
                  <div
                    key={cap}
                    className="flex items-start gap-2 rounded-xl border border-purple-300/15 bg-[#0b0714]/85 p-2.5 text-xs leading-5 text-[#e8def2]"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{cap}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Action Row */}
            <div className="mt-4 flex items-center gap-2">
              <Link
                href={activeAgent.productHref}
                className="veloa-btn-glow inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-extrabold"
              >
                <Sparkles className="h-3.5 w-3.5" />
                معرفی کامل و تعرفه
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() =>
                  setMobileTab((t) => (t === "card" ? "services" : "card"))
                }
                className="rounded-full border border-purple-300/25 bg-white/5 px-3.5 py-2.5 text-[11px] font-bold text-[#e2b6ff]"
              >
                {mobileTab === "card" ? "۴ خدمت" : "تصویر"}
              </button>
            </div>
          </div>
        </div>

        {/* Swipe Navigation Bar */}
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="ایجنت قبلی"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-purple-300/25 bg-[#150e26] text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/20 bg-[#120b20] px-3.5 py-1.5 text-[11px] font-bold text-[#c7bdd2]">
            <MoveHorizontal className="h-3.5 w-3.5 text-[#d7b8ff]" />
            <span>بکشید ({activeIndex + 1} از {count})</span>
          </span>
          <button
            type="button"
            onClick={handleNext}
            aria-label="ایجنت بعدی"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-purple-300/25 bg-[#150e26] text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* DESKTOP PANORAMIC CARD FAN + SYNCED SERVICES PANEL             */}
      {/* ============================================================== */}
      <div className="hidden md:block">
        <div
          dir="ltr"
          className="relative mx-auto flex h-[470px] w-full items-center justify-center overflow-visible"
        >
          {VELOA_AGENTS.map((agent, index) => {
            const offset = getRelativeOffset(index);
            const isCenter = offset === 0;
            const absOffset = Math.abs(offset);

            const translateX =
              absOffset === 0
                ? 0
                : offset > 0
                ? absOffset === 1
                  ? 245
                  : 420
                : absOffset === 1
                ? -245
                : -420;
            const translateY = absOffset === 0 ? -8 : absOffset === 1 ? 24 : 58;
            const rotate = offset * 9.5;
            const scale = isCenter ? 1.04 : absOffset === 1 ? 0.89 : 0.78;
            const zIndex = 30 - absOffset * 10;
            const opacity = isCenter ? 1 : absOffset === 1 ? 0.92 : 0.68;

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
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotate}deg) scale(${scale})`,
                  zIndex,
                  opacity,
                  transition:
                    "transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease",
                }}
                className={`group absolute w-[335px] select-none rounded-[30px] ${
                  isCenter
                    ? "cursor-default"
                    : "cursor-pointer hover:!opacity-100"
                }`}
              >
                <div
                  className={`rounded-[30px] ${
                    isCenter
                      ? `veloa-beam-border p-[2px] ${CARD_GLOWS[agent.slug] ?? ""}`
                      : "border border-purple-300/25 bg-[#150d26]/90 p-[1px] shadow-[0_20px_50px_rgba(0,0,0,0.75)] transition-colors group-hover:border-purple-300/55"
                  }`}
                >
                  <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-b from-[#1e1236] via-[#130b22] to-[#0b0714] p-4">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-white/15 bg-[#090512]">
                      <img
                        src={agent.image}
                        alt={agent.nameFa}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover brightness-110 transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0b0614]/85 px-3 py-1 text-xs font-extrabold text-white backdrop-blur-md">
                        <PlatformLogoMark platform={agent.platform} className="h-4 w-4" />
                        <span className="font-sans">{agent.platform}</span>
                      </div>
                      <div
                        dir="rtl"
                        className={`absolute right-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold backdrop-blur-md ${agent.badgeClass}`}
                      >
                        {agent.status === "live" && (
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                        )}
                        <span>{agent.statusLabel}</span>
                      </div>
                    </div>

                    <div dir="rtl" className="mt-4 px-1 text-right">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-black text-white">
                          {agent.nameFa}
                        </h3>
                        <span className="rounded-lg border border-purple-300/25 bg-purple-500/20 px-2 py-0.5 text-[10px] font-extrabold text-[#f0d6ff]">
                          {agent.heroMetrics[0].value}
                        </span>
                      </div>

                      <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-[#d5cbe2]">
                        {agent.tagline}
                      </p>

                      <div className="mt-4">
                        {isCenter ? (
                          <Link
                            href={agent.productHref}
                            className="veloa-btn-glow inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-extrabold"
                          >
                            <Sparkles className="h-4 w-4" />
                            معرفی کامل و تعرفه
                            <ArrowLeft className="h-4 w-4" />
                          </Link>
                        ) : (
                          <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-purple-300/20 bg-white/5 px-3 py-2 text-[11px] font-bold text-[#d7b8ff]">
                            کلیک برای مشاهده خدمات {agent.platform}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Floating Pill Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-300/25 bg-[#150e26]/95 px-3.5 py-2 shadow-[0_14px_40px_rgba(0,0,0,0.65)]">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="ایجنت قبلی"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-purple-300/20 bg-white/10 text-white transition hover:border-purple-400 hover:bg-purple-500/30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 px-1.5">
              {VELOA_AGENTS.map((agent, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={agent.slug}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`نمایش ${agent.nameFa}`}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      active
                        ? "w-9 bg-gradient-to-r from-[#b267f0] to-[#f0c4ff] shadow-[0_0_16px_rgba(178,103,240,0.9)]"
                        : "w-2.5 bg-purple-300/35 hover:bg-purple-300/70"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="ایجنت بعدی"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-purple-300/20 bg-white/10 text-white transition hover:border-purple-400 hover:bg-purple-500/30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {VELOA_AGENTS.map((agent, idx) => (
              <button
                key={agent.slug}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-extrabold transition ${
                  idx === activeIndex
                    ? "border-purple-400/60 bg-purple-500/25 text-white shadow-[0_0_20px_rgba(178,103,240,0.3)]"
                    : "border-purple-300/15 bg-[#120b20]/85 text-[#b7aac6] hover:border-purple-300/35 hover:text-white"
                }`}
              >
                <PlatformLogoMark platform={agent.platform} className="h-3.5 w-3.5" />
                <span className="font-sans">{agent.platform}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Synced Capabilities & Metrics Panel */}
        <div
          key={activeAgent.slug}
          className="veloa-fade-up veloa-card mx-auto mt-8 max-w-4xl rounded-[28px] p-7"
        >
          <div className="flex items-center justify-between gap-4 border-b border-purple-300/15 pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#e2b6ff]">
                  <Sparkles className="h-3.5 w-3.5" />
                  خدمات و قابلیت‌های {activeAgent.nameFa}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${activeAgent.badgeClass}`}
                >
                  {activeAgent.statusLabel}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-6 text-[#c7bdd2]">
                {activeAgent.description}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-4">
              {activeAgent.heroMetrics.slice(0, 2).map((m) => (
                <div
                  key={m.label}
                  className="rounded-2xl border border-purple-300/15 bg-[#0c0716]/90 px-4 py-2.5 text-center"
                >
                  <div
                    dir="ltr"
                    className="tabular-nums text-sm font-black text-[#e6ccff]"
                  >
                    {m.value}
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#9c90ad]">{m.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {activeAgent.capabilities.map((cap) => (
              <div
                key={cap}
                className="flex items-start gap-2.5 rounded-2xl border border-purple-300/10 bg-[#0b0714]/80 p-3.5 text-xs leading-6 text-[#e8def2]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{cap}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-[#9c90ad]">
              برای مشاهده جزئیات هر ۴ ماژول و جدول تعرفه ماژولار وارد صفحه اختصاصی شوید.
            </span>
            <Link
              href={activeAgent.productHref}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold transition ${
                activeAgent.status === "live"
                  ? "veloa-btn-glow"
                  : "border border-purple-300/25 bg-white/10 text-white hover:border-purple-400/55 hover:bg-purple-500/20"
              }`}
            >
              مشاهده صفحه اختصاصی و تعرفه {activeAgent.platform}
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
