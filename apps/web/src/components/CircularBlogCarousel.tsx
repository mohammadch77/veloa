"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  MoveHorizontal,
  Sparkles,
} from "lucide-react";
import { VELOA_BLOG_ARTICLES } from "@/lib/agents-catalog";

const ARTICLE_IMAGES = [
  "/images/agents/agent-preply.jpg",
  "/images/agents/agent-preply.jpg",
  "/images/agents/agent-upwork.jpg",
  "/images/agents/agent-fiverr.svg",
];

export function CircularBlogCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef(0);

  const items = VELOA_BLOG_ARTICLES;
  const total = items.length;
  const current = items[activeIndex];

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 6500);
    return () => clearInterval(id);
  }, [paused, total]);

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % total);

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
    if (Math.abs(dx) > 40) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  };

  const getDeckStyle = (index: number) => {
    const isActive = index === activeIndex;
    const isPrev = (activeIndex - 1 + total) % total === index;
    const isNext = (activeIndex + 1) % total === index;

    if (isActive) {
      return {
        zIndex: 30,
        opacity: 1,
        transform: "translate3d(0px, 0px, 0) scale(1) rotate(0deg)",
      };
    }
    if (isNext) {
      return {
        zIndex: 20,
        opacity: 0.68,
        transform: "translate3d(-38px, 14px, 0) scale(0.88) rotate(-7deg)",
      };
    }
    if (isPrev) {
      return {
        zIndex: 20,
        opacity: 0.68,
        transform: "translate3d(38px, 14px, 0) scale(0.88) rotate(7deg)",
      };
    }
    return {
      zIndex: 10,
      opacity: 0,
      transform: "translate3d(0px, 22px, 0) scale(0.76) rotate(0deg)",
    };
  };

  return (
    <div
      className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Stacked 3D Editorial Visual Deck (Swipeable left/right on mobile!) */}
      <div className="relative mx-auto flex h-[240px] w-full max-w-[330px] items-center justify-center sm:h-[340px] sm:max-w-[390px] lg:col-span-5">
        {items.map((post, idx) => {
          const style = getDeckStyle(idx);
          return (
            <div
              key={post.slug}
              onClick={() => setActiveIndex(idx)}
              style={{
                ...style,
                transition:
                  "transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease",
              }}
              className="absolute inset-0 cursor-pointer overflow-hidden rounded-[26px] border border-purple-300/30 bg-[#120b20] shadow-[0_22px_55px_rgba(0,0,0,0.75)]"
            >
              <img
                src={ARTICLE_IMAGES[idx % ARTICLE_IMAGES.length]}
                alt={post.title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover opacity-55"
              />
              <div
                className={`absolute inset-0 bg-gradient-to-t from-[#08060c] via-[#0c0717]/75 to-transparent`}
              />
              <div className="absolute inset-0 flex flex-col justify-between p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-purple-300/30 bg-[#120a21]/90 px-3 py-1 text-[10px] font-extrabold text-[#e6ccff]">
                    {post.platformTag}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-bold text-[#d2cbd8]">
                    <Clock className="h-3 w-3" />
                    {post.readTime}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-[#d7b8ff]">
                    {post.category} • {post.date}
                  </span>
                  <h4 className="mt-1.5 line-clamp-3 text-sm font-black leading-6 text-white sm:text-base sm:leading-7">
                    {post.title}
                  </h4>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Editorial Article Details + Swipe/Arrow Controls */}
      <div className="flex flex-col justify-between lg:col-span-7">
        <div key={current.slug} className="veloa-fade-up">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-extrabold text-[#e2b6ff]">
              <BookOpen className="h-3.5 w-3.5" />
              {current.category}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[#9c90ad]">
              <Clock className="h-3.5 w-3.5" />
              {current.readTime} • {current.date}
            </span>
          </div>

          <h3 className="mt-3.5 text-xl font-black leading-tight text-white sm:text-3xl">
            {current.title}
          </h3>

          <p className="mt-3 text-xs leading-7 text-[#d7cee2] sm:text-sm sm:leading-8">
            {current.excerpt}
          </p>

          {/* Top 2 Key Highlights */}
          <div className="mt-4 space-y-2 rounded-2xl border border-purple-300/15 bg-[#110a1e]/85 p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#d7b8ff]">
              <Sparkles className="h-3.5 w-3.5" />
              در این مقاله می‌خوانید:
            </div>
            {current.highlights.slice(0, 2).map((h) => (
              <div
                key={h}
                className="flex items-start gap-2 text-xs leading-6 text-[#e8def2]"
              >
                <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{h}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href={`/blog/${current.slug}`}
              className="veloa-btn-glow inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold sm:text-sm"
            >
              مطالعه مقاله کامل
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/20 bg-white/5 px-4 py-2.5 text-xs font-bold text-[#e2b6ff] transition hover:bg-white/10"
            >
              همه مقالات ({total})
            </Link>
          </div>
        </div>

        {/* Navigation Row (Arrows + Dots + Mobile Swipe Hint) */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-purple-300/10 pt-5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="مقاله قبلی"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-purple-300/25 bg-[#150e24] text-white transition hover:border-purple-400 hover:bg-purple-500/25"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="مقاله بعدی"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-purple-300/25 bg-[#150e24] text-white transition hover:border-purple-400 hover:bg-purple-500/25"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#9c90ad] md:hidden">
              <MoveHorizontal className="h-3.5 w-3.5 text-[#d7b8ff]" />
              به چپ و راست بکشید
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {items.map((post, idx) => (
              <button
                key={post.slug}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={post.title}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === activeIndex
                    ? "w-8 bg-gradient-to-r from-[#b267f0] to-[#f0c4ff]"
                    : "w-2 bg-purple-300/30 hover:bg-purple-300/60"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
