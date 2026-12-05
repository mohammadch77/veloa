"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { CIRCULAR_AGENT_SHOWCASE } from "@/lib/agents-catalog";

export function CircularAgentShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const items = CIRCULAR_AGENT_SHOWCASE;
  const total = items.length;
  const current = items[activeIndex];

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 5500);
    return () => clearInterval(id);
  }, [paused, total]);

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const getDeckStyle = (index: number) => {
    const isActive = index === activeIndex;
    const isPrev = (activeIndex - 1 + total) % total === index;
    const isNext = (activeIndex + 1) % total === index;

    if (isActive) {
      return {
        zIndex: 30,
        opacity: 1,
        transform: "translateX(0px) translateY(0px) scale(1) rotate(0deg)",
      };
    }
    if (isNext) {
      return {
        zIndex: 20,
        opacity: 0.72,
        transform: "translateX(-46px) translateY(14px) scale(0.88) rotate(-8deg)",
      };
    }
    if (isPrev) {
      return {
        zIndex: 20,
        opacity: 0.72,
        transform: "translateX(46px) translateY(14px) scale(0.88) rotate(8deg)",
      };
    }
    return {
      zIndex: 10,
      opacity: 0,
      transform: "translateX(0px) translateY(24px) scale(0.75) rotate(0deg)",
    };
  };

  return (
    <div
      className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Stacked Circular 3D Deck (inspired by @maxim.bort.devel/circular-testimonials) */}
      <div className="relative mx-auto flex h-[320px] w-full max-w-[360px] items-center justify-center sm:h-[380px] sm:max-w-[400px] lg:col-span-5">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-6 rounded-full bg-purple-600/20 blur-[80px]"
        />
        {items.map((item, idx) => {
          const style = getDeckStyle(idx);
          return (
            <div
              key={item.id}
              onClick={() => setActiveIndex(idx)}
              style={{
                ...style,
                transition:
                  "transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 480ms ease",
              }}
              className="absolute inset-0 cursor-pointer overflow-hidden rounded-[28px] border border-purple-300/25 bg-[#120b20] shadow-[0_24px_65px_rgba(0,0,0,0.75)]"
            >
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#08060c] via-[#08060c]/60 to-transparent p-4">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/25 bg-[#120a21]/85 px-3 py-1 text-[11px] font-bold text-[#e2b6ff] backdrop-blur-md">
                  <Sparkles className="h-3 w-3" />
                  {item.stats}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Animated Text + Circular Navigation Column */}
      <div className="flex flex-col justify-between lg:col-span-7">
        <div key={current.id} className="veloa-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/15 px-3.5 py-1 text-xs font-extrabold text-[#e2b6ff]">
            {current.badge}
          </span>

          <h3 className="mt-4 text-2xl font-black text-white sm:text-3xl">
            {current.title}
          </h3>
          <p className="mt-1.5 text-sm font-bold text-[#c79bff]">
            {current.subtitle}
          </p>

          <p className="mt-5 text-sm leading-8 text-[#d7cee2] sm:text-base sm:leading-9">
            {current.quote}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={current.href}
              className="veloa-btn-glow inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold sm:text-sm"
            >
              {current.cta}
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <span className="rounded-full border border-purple-300/15 bg-white/5 px-4 py-2 text-xs font-bold text-[#c5bad2]">
              {activeIndex + 1} از {total} ایجنت تخصصی
            </span>
          </div>
        </div>

        {/* Circular Prev / Next Buttons */}
        <div className="mt-8 flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="قبلی"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-purple-300/25 bg-[#150e24] text-white transition hover:border-purple-400 hover:bg-purple-500/25 hover:shadow-[0_0_24px_rgba(178,103,240,0.45)]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="بعدی"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-purple-300/25 bg-[#150e24] text-white transition hover:border-purple-400 hover:bg-purple-500/25 hover:shadow-[0_0_24px_rgba(178,103,240,0.45)]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
