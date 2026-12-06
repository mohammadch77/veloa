"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
  Sparkles,
} from "lucide-react";
import type { VeloaAgentProduct } from "@/lib/agents-catalog";

interface RadialModulesGalleryProps {
  agent: VeloaAgentProduct;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function RadialModulesGallery({ agent }: RadialModulesGalleryProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollDriven, setScrollDriven] = useState(true);
  const [wheelAngle, setWheelAngle] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef(0);

  const modules = agent.modules;
  const count = modules.length;
  const angleStep = 34; // crisp arc spacing so all 4 cards stay visible on upper semicircle

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  // Scroll-scrubbed radial wheel rotation (desktop & mobile) — zero scroll trap!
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

  const radius = isMobile ? 260 : 410;
  const activeMod = modules[activeIndex];
  const matchingCap =
    agent.capabilities[activeIndex] ?? agent.capabilities[0];

  return (
    <div
      ref={trackRef}
      className="relative min-h-[760px] w-full md:h-[195vh]"
    >
      {/* Sticky Stage on Desktop (smoothly rotates cards on scroll) + Clean Responsive Block on Mobile */}
      <div
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="md:sticky md:top-16 md:flex md:min-h-[calc(100vh-64px)] md:flex-col md:justify-center"
      >
        {/* Header */}
        <div className="mx-auto max-w-2xl px-4 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/25 bg-purple-500/10 px-4 py-1 text-xs font-extrabold text-[#d7b8ff]">
            <Sparkles className="h-3.5 w-3.5" />
            معماری {count} ماژوله {agent.shortTitle}
          </span>
          <h2 className="mt-3 text-2xl font-black text-white sm:text-4xl">
            هر ماژول دقیقاً یکی از گلوگاه‌های رشد در {agent.platform} را حل می‌کند
          </h2>
          <p className="mt-2 text-xs leading-6 text-[#aea4b4] sm:text-sm">
            با اسکرول یا کلیک/سوایپ روی کارت‌های چرخ مداری زیر، جزئیات کامل هر
            ماژول را شفاف و خوانا ببینید.
          </p>
        </div>

        {/* ============================================================ */}
        {/* RADIAL SEMICIRCLE WHEEL (inspired by @iamsatish4564 gallery) */}
        {/* ============================================================ */}
        <div
          dir="ltr"
          className="relative mx-auto mt-6 h-[270px] w-full max-w-5xl overflow-hidden sm:h-[340px]"
          style={{
            maskImage:
              "linear-gradient(to top, transparent 0%, rgba(0,0,0,0.85) 26%, black 100%)",
            WebkitMaskImage:
              "linear-gradient(to top, transparent 0%, rgba(0,0,0,0.85) 26%, black 100%)",
          }}
        >
          {/* Ambient Top Spotlight behind Center Card */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-56"
            style={{
              background:
                "radial-gradient(420px 180px at 50% 45%, rgba(168, 85, 247, 0.3), transparent 72%)",
            }}
          />

          <ul
            style={{
              width: `${radius * 2}px`,
              height: `${radius * 2}px`,
              bottom: `${-radius + (isMobile ? 120 : 165)}px`,
              transform: `translateX(-50%) rotate(${wheelAngle}deg)`,
              transition: scrollDriven
                ? "transform 160ms linear"
                : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="absolute left-1/2 list-none p-0 will-change-transform"
          >
            {modules.map((mod, idx) => {
              const cardAngle = idx * angleStep; // 0deg = top center (12 o'clock)
              const isActive = idx === activeIndex;

              return (
                <li
                  key={mod.code}
                  style={{
                    transform: `translate(-50%, -50%) rotate(${cardAngle}deg) translateY(${-radius}px)`,
                    zIndex: isActive ? 40 : 20 - Math.abs(idx - activeIndex),
                  }}
                  className="absolute left-1/2 top-1/2"
                >
                  <button
                    type="button"
                    onClick={() => selectIndex(idx)}
                    className={`group relative flex h-[190px] w-[150px] flex-col justify-between overflow-hidden rounded-2xl border p-3.5 text-right transition-all duration-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 sm:h-[235px] sm:w-[195px] sm:p-4 ${
                      isActive
                        ? "-translate-y-4 scale-110 border-purple-300/75 bg-[#1b1031] opacity-100 shadow-[0_22px_55px_rgba(168,85,247,0.45)]"
                        : "scale-95 border-purple-300/20 bg-[#120b20]/85 opacity-55 hover:opacity-90"
                    }`}
                  >
                    {/* Background 3D Agent Art */}
                    <img
                      src={agent.image}
                      alt={mod.title}
                      loading="lazy"
                      decoding="async"
                      className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 ${
                        isActive
                          ? "scale-105 opacity-45"
                          : "scale-100 opacity-25 grayscale-[35%]"
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#08060c] via-[#0c0717]/75 to-[#120a21]/40" />

                    {/* Top Badge & Circular ArrowUpRight */}
                    <div
                      dir="rtl"
                      className="relative z-10 flex items-center justify-between gap-1"
                    >
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          isActive
                            ? "bg-purple-500/40 text-white"
                            : "bg-white/10 text-[#d7b8ff]"
                        }`}
                      >
                        {mod.code}
                      </span>
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full border transition-all duration-300 ${
                          isActive
                            ? "border-purple-300/60 bg-purple-500/35 text-white opacity-100"
                            : "border-white/15 bg-white/5 text-[#aea4b4] opacity-60"
                        }`}
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    {/* Bottom Card Title + Animated Underline Bar */}
                    <div dir="rtl" className="relative z-10">
                      <span className="inline-block rounded-md bg-emerald-500/20 px-2 py-0.5 text-[9px] font-extrabold text-emerald-300">
                        {mod.metric}
                      </span>
                      <h3 className="mt-1.5 line-clamp-2 text-xs font-black leading-5 text-white sm:text-sm">
                        {mod.title}
                      </h3>
                      <div
                        className={`mt-2 h-0.5 rounded-full bg-gradient-to-l from-[#b267f0] to-[#f0c4ff] transition-all duration-500 ${
                          isActive ? "w-full" : "w-0"
                        }`}
                      />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* ============================================================ */}
        {/* CRYSTAL-CLEAR ACTIVE MODULE READOUT PANEL (Desktop + Mobile) */}
        {/* ============================================================ */}
        <div className="mx-auto mt-2 w-full max-w-4xl px-4">
          <div
            key={activeMod.code}
            className="veloa-fade-up veloa-beam-border rounded-[26px] p-[1.5px]"
          >
            <div className="rounded-[25px] bg-gradient-to-b from-[#170e29] to-[#0c0716] p-5 sm:p-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-purple-400/40 bg-purple-500/25 px-3 py-1 text-xs font-extrabold text-white">
                    {activeMod.code} از {count}
                  </span>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-300">
                    {activeMod.metric}
                  </span>
                </div>

                {/* Quick Module Selector + Arrows */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => selectIndex(activeIndex - 1)}
                    aria-label="ماژول قبلی"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-purple-300/25 bg-white/5 text-white transition hover:border-purple-400 hover:bg-purple-500/25"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  {modules.map((m, idx) => (
                    <button
                      key={m.code}
                      type="button"
                      onClick={() => selectIndex(idx)}
                      className={`h-8 min-w-8 rounded-full px-2.5 text-xs font-extrabold transition ${
                        idx === activeIndex
                          ? "bg-gradient-to-r from-[#b267f0] to-[#d99bff] text-[#090512]"
                          : "border border-purple-300/20 bg-white/5 text-[#c7bdd2] hover:text-white"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => selectIndex(activeIndex + 1)}
                    aria-label="ماژول بعدی"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-purple-300/25 bg-white/5 text-white transition hover:border-purple-400 hover:bg-purple-500/25"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <h3 className="mt-4 text-lg font-black text-white sm:text-2xl">
                {activeMod.title}
              </h3>

              <p className="mt-2.5 text-sm leading-7 text-[#e2d9ec] sm:text-base sm:leading-8">
                {activeMod.desc}
              </p>

              <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-3.5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-2 text-xs leading-6 text-emerald-100">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{matchingCap}</span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#d7b8ff] md:hidden">
                  <MoveHorizontal className="h-3.5 w-3.5" />
                  بکشید یا لمس کنید
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
