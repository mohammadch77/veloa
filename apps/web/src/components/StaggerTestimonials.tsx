"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { STAGGER_TESTIMONIALS } from "@/lib/agents-catalog";
import { PlatformLogoMark } from "@/components/PlatformLogos";

export function StaggerTestimonials() {
  const [items, setItems] = useState(STAGGER_TESTIMONIALS);
  const centerIndex = Math.floor(items.length / 2);

  const shiftBy = (steps: number) => {
    if (steps === 0) return;
    setItems((prev) => {
      const next = [...prev];
      if (steps > 0) {
        for (let i = 0; i < steps; i++) {
          const first = next.shift();
          if (first) next.push(first);
        }
      } else {
        for (let i = 0; i < Math.abs(steps); i++) {
          const last = next.pop();
          if (last) next.unshift(last);
        }
      }
      return next;
    });
  };

  return (
    <div className="relative">
      {/* Horizontal Stagger Stage (inspired by @vaib215/stagger-testimonials, strictly NO photos) */}
      <div
        dir="ltr"
        className="relative mx-auto h-[410px] w-full overflow-hidden sm:h-[430px]"
      >
        {/* Subtle edge fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-30 w-16 bg-gradient-to-r from-[#08060c] to-transparent sm:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-30 w-16 bg-gradient-to-l from-[#08060c] to-transparent sm:w-28" />

        {items.map((item, idx) => {
          const position = idx - centerIndex;
          const isCenter = position === 0;
          const absPos = Math.abs(position);

          const cardW = 340;
          const translateX = position * (cardW * 0.68);
          const translateY = isCenter ? -28 : position % 2 === 0 ? 18 : -8;
          const rotate = isCenter ? 0 : position % 2 === 0 ? -2.8 : 2.8;
          const zIndex = 20 - absPos;
          const opacity = absPos > 2 ? 0 : isCenter ? 1 : absPos === 1 ? 0.82 : 0.48;

          return (
            <div
              key={item.id}
              onClick={() => shiftBy(position)}
              style={{
                width: `${cardW}px`,
                height: "330px",
                left: "50%",
                top: "52%",
                zIndex,
                opacity,
                clipPath:
                  "polygon(36px 0%, 100% 0%, 100% 100%, 0% 100%, 0% 36px)",
                transform: `translate(-50%, -50%) translateX(${translateX}px) translateY(${translateY}px) rotate(${rotate}deg)`,
                transition:
                  "transform 500ms cubic-bezier(0.22, 1, 0.36, 1), opacity 400ms ease, background-color 400ms ease",
              }}
              className={`absolute flex cursor-pointer flex-col justify-between border-2 p-7 select-none ${
                isCenter
                  ? "border-[#e2b6ff] bg-gradient-to-br from-[#9e4de8] via-[#7c3aed] to-[#4c1d95] text-white shadow-[0_22px_60px_rgba(147,51,234,0.45)]"
                  : "border-purple-300/20 bg-[#130d21] text-[#e8def2] hover:border-purple-400/45"
              }`}
            >
              {/* Signature 45deg chamfer corner line */}
              <span
                aria-hidden
                style={{
                  position: "absolute",
                  top: "-2px",
                  left: "34px",
                  width: "52px",
                  height: "2px",
                  transformOrigin: "left top",
                  transform: "rotate(135deg)",
                }}
                className={isCenter ? "bg-[#e2b6ff]" : "bg-purple-300/35"}
              />

              {/* Top Row (No Avatar/Photo — Platform Badge + Verified Metric) */}
              <div dir="rtl" className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold ${
                    isCenter
                      ? "bg-white/15 text-white"
                      : "border border-purple-300/20 bg-white/5 text-[#d7b8ff]"
                  }`}
                >
                  <PlatformLogoMark platform={item.platform} className="h-4 w-4" />
                  <span className="font-sans">{item.platform}</span>
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                    isCenter
                      ? "bg-emerald-400/20 text-emerald-200"
                      : "bg-purple-500/15 text-[#c79bff]"
                  }`}
                >
                  {item.metric}
                </span>
              </div>

              {/* Quote Copy */}
              <div dir="rtl" className="my-4 flex-1 text-right">
                <Quote
                  className={`mb-2 h-5 w-5 ${
                    isCenter ? "text-purple-200/80" : "text-purple-400/50"
                  }`}
                />
                <h3
                  className={`text-sm font-bold leading-7 sm:text-[15px] ${
                    isCenter ? "text-white" : "text-[#e2d9ec]"
                  }`}
                >
                  «{item.quote}»
                </h3>
              </div>

              {/* Footer Author Signature (Text Only) */}
              <div
                dir="rtl"
                className={`border-t pt-3 text-right text-xs ${
                  isCenter
                    ? "border-white/20 text-purple-100"
                    : "border-purple-300/15 text-[#9b8faa]"
                }`}
              >
                <div className="font-extrabold text-white">{item.author}</div>
                <div className="mt-0.5 text-[11px] opacity-90">{item.role}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Square Navigation Buttons */}
      <div className="mt-2 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => shiftBy(-1)}
          aria-label="نظر قبلی"
          className="flex h-12 w-12 items-center justify-center rounded-xl border border-purple-300/25 bg-[#150e24] text-white transition hover:border-purple-400 hover:bg-purple-500/25 hover:shadow-[0_0_24px_rgba(178,103,240,0.4)]"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => shiftBy(1)}
          aria-label="نظر بعدی"
          className="flex h-12 w-12 items-center justify-center rounded-xl border border-purple-300/25 bg-[#150e24] text-white transition hover:border-purple-400 hover:bg-purple-500/25 hover:shadow-[0_0_24px_rgba(178,103,240,0.4)]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
