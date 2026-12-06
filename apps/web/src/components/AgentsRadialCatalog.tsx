"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
  Sparkles,
} from "lucide-react";
import { VELOA_AGENTS } from "@/lib/agents-catalog";
import { PlatformLogoMark } from "@/components/PlatformLogos";

const AURA_COLORS: Record<string, string> = {
  preply: "rgba(168,85,247,0.34)",
  upwork: "rgba(16,185,129,0.3)",
  freelancer: "rgba(56,189,248,0.3)",
  fiverr: "rgba(232,121,249,0.32)",
};

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function AgentsRadialCatalog() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollDriven, setScrollDriven] = useState(true);
  const [wheelAngle, setWheelAngle] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef(0);

  const agents = VELOA_AGENTS;
  const count = agents.length;
  const angleStep = 34;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  // Scroll-scrubbed radial rotation on desktop (and smooth optional scroll on mobile)
  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const raw = clamp(-rect.top / scrollable, 0, 1);

      if (raw > 0.01 && raw < 0.99) {
        setScrollDriven(true);
        const continuousIdx = raw * (count - 1);
        setWheelAngle(-continuousIdx * angleStep);
        const nearest = Math.round(continuousIdx);
        setActiveIndex((prev) => (prev === nearest ? prev : nearest));
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, [count]);

  const selectIndex = (idx: number) => {
    const normalized = (idx + count) % count;
    setScrollDriven(false);
    setActiveIndex(normalized);
    setWheelAngle(-normalized * angleStep);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
  };
  const onTouchEnd = () => {
    if (touchStartX.current === null) return;
    if (Math.abs(touchDeltaX.current) > 38) {
      selectIndex(activeIndex + (touchDeltaX.current < 0 ? 1 : -1));
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  };

  // Large desktop wheel (big vivid cards like Card Fan) + compact mobile wheel (matching product radial module)
  const radius = isMobile ? 260 : 540;
  const activeAgent = agents[activeIndex];

  return (
    <div ref={trackRef} className="relative w-full md:h-[225vh]">
      <div
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="md:sticky md:top-16 md:flex md:min-h-[calc(100vh-64px)] md:flex-col md:justify-center"
      >
        {/* ============================================================ */}
        {/* LARGE-CARD RADIAL WHEEL (Desktop) / COMPACT WHEEL (Mobile)   */}
        {/* ============================================================ */}
        <div
          dir="ltr"
          className="relative mx-auto h-[290px] w-full max-w-6xl overflow-hidden md:h-[420px]"
          style={{
            maskImage:
              "linear-gradient(to top, transparent 0%, rgba(0,0,0,0.94) 18%, black 100%)",
            WebkitMaskImage:
              "linear-gradient(to top, transparent 0%, rgba(0,0,0,0.94) 18%, black 100%)",
          }}
        >
          {/* Dynamic Colored Aura behind Active Agent */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-72 transition-all duration-700"
            style={{
              background: `radial-gradient(500px 220px at 50% 45%, ${
                AURA_COLORS[activeAgent.slug] ?? "rgba(168,85,247,0.3)"
              }, transparent 72%)`,
            }}
          />

          <ul
            style={{
              width: `${radius * 2}px`,
              height: `${radius * 2}px`,
              top: `${isMobile ? 128 : 200}px`,
              transform: `translateX(-50%) rotate(${wheelAngle}deg)`,
              transition: scrollDriven
                ? "transform 160ms linear"
                : "transform 540ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="absolute left-1/2 list-none p-0 will-change-transform"
          >
            {agents.map((agent, idx) => {
              const cardAngle = idx * angleStep;
              const isActive = idx === activeIndex;

              return (
                <li
                  key={agent.slug}
                  style={{
                    transform: `translate(-50%, -50%) rotate(${cardAngle}deg) translateY(${-radius}px)`,
                    zIndex: isActive ? 40 : 20 - Math.abs(idx - activeIndex),
                  }}
                  className="absolute left-1/2 top-1/2"
                >
                  <button
                    type="button"
                    onClick={() => selectIndex(idx)}
                    className={`group relative overflow-hidden rounded-[24px] text-right transition-all duration-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 md:rounded-[28px] ${
                      isActive
                        ? "veloa-beam-border -translate-y-4 scale-[1.06] p-[2px] opacity-100 shadow-[0_24px_70px_rgba(168,85,247,0.45)]"
                        : "scale-95 border border-purple-300/20 bg-[#120b20]/90 p-[1px] opacity-60 hover:opacity-95"
                    }`}
                  >
                    <div className="relative flex h-[196px] w-[156px] flex-col justify-between overflow-hidden rounded-[22px] bg-gradient-to-b from-[#1e1236] via-[#130b22] to-[#0b0714] p-3 md:h-[330px] md:w-[280px] md:rounded-[26px] md:p-4">
                      {/* Full-bleed background on Mobile / Top framed Artwork on Desktop */}
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/15 bg-[#08060c] md:rounded-[18px]">
                        <img
                          src={agent.image}
                          alt={agent.nameFa}
                          loading="lazy"
                          decoding="async"
                          className={`h-full w-full object-cover transition-transform duration-500 ${
                            isActive
                              ? "scale-105 brightness-110"
                              : "brightness-90 grayscale-[20%]"
                          }`}
                        />
                        <div className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#0b0614]/85 px-2 py-0.5 text-[9px] font-extrabold text-white md:left-2.5 md:top-2.5 md:gap-1.5 md:px-2.5 md:py-1 md:text-[11px]">
                          <PlatformLogoMark
                            platform={agent.platform}
                            className="h-3 w-3 md:h-4 md:w-4"
                          />
                          <span className="font-sans">{agent.platform}</span>
                        </div>
                        <span
                          dir="rtl"
                          className={`absolute right-1.5 top-1.5 hidden rounded-full border px-2 py-0.5 text-[10px] font-extrabold backdrop-blur-md md:inline-flex ${agent.badgeClass}`}
                        >
                          {agent.statusLabel}
                        </span>
                      </div>

                      {/* Card Title & Metric */}
                      <div dir="rtl" className="mt-2.5 flex-1 md:mt-3.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <h3 className="truncate text-xs font-black text-white md:text-base">
                            {agent.nameFa}
                          </h3>
                          <span className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full border border-purple-300/35 bg-purple-500/25 text-white md:flex">
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <p className="mt-1 hidden line-clamp-2 text-[11px] leading-5 text-[#cfc6d8] md:block">
                          {agent.tagline}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between md:mt-3">
                          <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[9px] font-extrabold text-emerald-300 md:text-[10px]">
                            {agent.heroMetrics[0].value}
                          </span>
                          <span className="hidden text-[10px] font-bold text-[#d7b8ff] md:inline">
                            {isActive ? "انتخاب‌شده" : "کلیک کنید"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* ============================================================ */}
        {/* SYNCED READOUT PANEL (Matches Product Radial Gallery Style!) */}
        {/* ============================================================ */}
        <div className="mx-auto mt-2 w-full max-w-5xl px-4">
          <div
            key={activeAgent.slug}
            className="veloa-fade-up veloa-beam-border rounded-[26px] p-[1.5px]"
          >
            <div className="rounded-[25px] bg-gradient-to-b from-[#170e29] to-[#0c0716] p-5 sm:p-6">
              {/* Top Row: Active Agent Identity + 1-4 Quick Jump & Platform Controls */}
              <div className="flex flex-col justify-between gap-4 border-b border-purple-300/15 pb-4 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/40 bg-purple-500/25 px-3 py-1 text-xs font-extrabold text-white">
                    <PlatformLogoMark
                      platform={activeAgent.platform}
                      className="h-4 w-4"
                    />
                    <span className="font-sans">{activeAgent.platform}</span>
                    <span>•</span>
                    <span>
                      {activeIndex + 1} از {count}
                    </span>
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${activeAgent.badgeClass}`}
                  >
                    {activeAgent.statusLabel}
                  </span>
                </div>

                {/* Controls (1..4 pills + Arrows) */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => selectIndex(activeIndex - 1)}
                    aria-label="ایجنت قبلی"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-purple-300/25 bg-white/5 text-white transition hover:border-purple-400 hover:bg-purple-500/25"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  {agents.map((a, idx) => (
                    <button
                      key={a.slug}
                      type="button"
                      onClick={() => selectIndex(idx)}
                      className={`h-8 rounded-full px-3 text-xs font-extrabold transition ${
                        idx === activeIndex
                          ? "bg-gradient-to-r from-[#b267f0] to-[#d99bff] text-[#090512]"
                          : "border border-purple-300/20 bg-white/5 text-[#c7bdd2] hover:text-white"
                      }`}
                    >
                      <span className="hidden sm:inline font-sans">{a.platform}</span>
                      <span className="sm:hidden">{idx + 1}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => selectIndex(activeIndex + 1)}
                    aria-label="ایجنت بعدی"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-purple-300/25 bg-white/5 text-white transition hover:border-purple-400 hover:bg-purple-500/25"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Description + Key Metrics */}
              <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-black text-white sm:text-2xl">
                    {activeAgent.nameFa}
                  </h3>
                  <p className="mt-1.5 text-xs leading-7 text-[#d9d0e4] sm:text-sm">
                    {activeAgent.description}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  {activeAgent.heroMetrics.slice(0, 2).map((m) => (
                    <div
                      key={m.label}
                      className="flex-1 rounded-2xl border border-purple-300/15 bg-[#0b0714]/90 px-4 py-2.5 text-center sm:flex-none"
                    >
                      <div
                        dir="ltr"
                        className="tabular-nums text-sm font-black text-[#e6ccff]"
                      >
                        {m.value}
                      </div>
                      <div className="mt-0.5 text-[10px] text-[#9c90ad]">
                        {m.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4 Key Capabilities */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {activeAgent.capabilities.map((cap) => (
                  <div
                    key={cap}
                    className="flex items-start gap-2 rounded-2xl border border-purple-300/10 bg-[#0b0714]/85 p-3 text-xs leading-6 text-[#e8def2]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{cap}</span>
                  </div>
                ))}
              </div>

              {/* Bottom CTA + Mobile Swipe Cue */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#9c90ad]">
                  <MoveHorizontal className="h-3.5 w-3.5 text-[#d7b8ff] md:hidden" />
                  <span className="md:hidden">بکشید یا روی اعداد بزنید</span>
                  <span className="hidden md:inline">
                    با اسکرول یا انتخاب هر ایجنت، خدمات و مسیر رشد آن را ببینید
                  </span>
                </span>

                <Link
                  href={activeAgent.productHref}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold transition ${
                    activeAgent.status === "live"
                      ? "veloa-btn-glow"
                      : "border border-purple-300/25 bg-white/10 text-white hover:border-purple-400/55 hover:bg-purple-500/20"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  معرفی کامل و تعرفه {activeAgent.platform}
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
