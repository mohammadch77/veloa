"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Video, X } from "lucide-react";

interface TeleprompterHUDProps {
  script: string;
  checklist: string[];
  onClose: () => void;
}

export function TeleprompterHUD({ script, checklist, onClose }: TeleprompterHUDProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1.2); // px per tick
  const [fontSize, setFontSize] = useState<number>(28);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isPlaying) return;
    const scrollInterval = window.setInterval(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop += speed;
      }
    }, 35);
    const timerInterval = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => {
      window.clearInterval(scrollInterval);
      window.clearInterval(timerInterval);
    };
  }, [isPlaying, speed]);

  const handleReset = () => {
    setIsPlaying(false);
    setElapsedSec(0);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
  const secs = String(elapsedSec % 60).padStart(2, "0");
  const timerColor =
    elapsedSec > 115
      ? "text-rose-400 border-rose-500/40 bg-rose-500/15"
      : elapsedSec >= 30 && elapsedSec <= 85
      ? "text-emerald-300 border-emerald-500/40 bg-emerald-500/15"
      : "text-amber-300 border-amber-500/40 bg-amber-500/15";

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/97 text-slate-50 backdrop-blur-md">
      {/* Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Video className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold">تله‌پرامپتر ضبط ویدیوی Preply (حالت افقی)</div>
            <div className="text-[11px] text-slate-400">
              گوشی یا لپ‌تاپ را هم‌سطح چشم و افقی نگه دارید • هدف: ۴۵ تا ۷۵ ثانیه
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className={`tabular-nums rounded-full border px-3.5 py-1 text-sm font-extrabold ${timerColor}`}
          >
            {mins}:{secs}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            aria-label="بستن تله‌پرامپتر"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Script Viewport with Eye-Level Guide */}
      <div className="relative flex-1 overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-1/3 z-10 flex items-center justify-between border-y border-indigo-400/35 bg-indigo-500/5 px-4 py-2">
          <span className="rounded-md bg-indigo-600/80 px-2 py-0.5 text-[10px] font-bold text-white">
            خط نگاه به لنز دوربین
          </span>
          <span className="text-[10px] font-bold text-indigo-300">Landscape • Chest-Up</span>
        </div>

        <div
          ref={scrollRef}
          className="target-lang-block h-full overflow-y-auto px-6 py-28 sm:px-16 md:px-28"
          style={{ fontSize: `${fontSize}px`, lineHeight: 1.75 }}
        >
          <div className="mx-auto max-w-3xl whitespace-pre-line font-bold text-slate-100">
            {script}
          </div>
          <div className="h-64" />
        </div>
      </div>

      {/* Bottom Controls + Quick Checklist */}
      <div className="border-t border-slate-800 bg-slate-900/90 px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-extrabold text-white transition hover:bg-indigo-500"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isPlaying ? "توقف اسکرول" : "شروع حرکت متن"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 text-xs font-bold text-slate-200 hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
              شروع مجدد
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <label className="flex items-center gap-2">
              <span>سرعت:</span>
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.25}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="accent-indigo-500"
              />
            </label>
            <label className="flex items-center gap-2">
              <span>سایز متن:</span>
              <input
                type="range"
                min={20}
                max={42}
                step={2}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="accent-indigo-500"
              />
            </label>
          </div>
        </div>

        <div className="mx-auto mt-2.5 flex max-w-4xl flex-wrap gap-2">
          {checklist.slice(0, 3).map((item) => (
            <span
              key={item}
              className="rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-[11px] text-slate-300"
            >
              ✔ {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
