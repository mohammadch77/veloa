"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, Bot, ShieldCheck, Sparkles } from "lucide-react";
import { VELOA_AGENTS } from "@/lib/agents-catalog";
import { PlatformLogoMark, PlatformTrustBar } from "@/components/PlatformLogos";

// 4 high-impact cards (1 per platform) with deterministic scatter coordinates
const SCATTER_4: [number, number, number][] = [
  [-290, -165, -18],
  [280, -175, 16],
  [-260, 165, 14],
  [275, 155, -15],
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

export function ScrollMorphHero() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Direct DOM refs so scroll animation runs at 60fps with ZERO React re-renders
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const circleTextRef = useRef<HTMLDivElement>(null);
  const arcTextRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const stageLabelRef = useRef<HTMLSpanElement>(null);

  // One-time intro phase (scatter -> line -> circle)
  const [introPhase, setIntroPhase] = useState<"scatter" | "line" | "circle">("scatter");
  const introPhaseRef = useRef<"scatter" | "line" | "circle">("scatter");

  useEffect(() => {
    const t1 = setTimeout(() => {
      introPhaseRef.current = "line";
      setIntroPhase("line");
    }, 240);
    const t2 = setTimeout(() => {
      introPhaseRef.current = "circle";
      setIntroPhase("circle");
    }, 820);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let isRunning = false;
    let targetP = 0;
    let currentP = 0;
    let stageW = stageRef.current?.clientWidth || 1280;
    let stageH = stageRef.current?.clientHeight || 740;

    const applyFrame = (p: number) => {
      const phase = introPhaseRef.current;
      const isMobile = stageW < 640;
      const morphT = easeOutCubic(clamp(p / 0.55, 0, 1));
      const rotateT = clamp((p - 0.45) / 0.55, 0, 1);

      // 4-Card Circle & Bottom Rainbow Arc geometry
      const circleR = isMobile
        ? Math.min(132, stageW * 0.34)
        : Math.min(255, stageW * 0.22, stageH * 0.35);

      const arcR = isMobile
        ? Math.max(360, stageW * 1.15)
        : Math.max(680, stageW * 0.62);
      const arcCenterY = arcR + (isMobile ? stageH * 0.14 : stageH * 0.12);
      const arcSpanDeg = isMobile ? 46 : 52;
      const turntableShift = lerp(-8, 10, rotateT);

      const lineGap = isMobile ? Math.min(82, (stageW - 40) / 4) : 138;

      for (let i = 0; i < VELOA_AGENTS.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const [sx, sy, sr] = SCATTER_4[i];
        const lineX = (i - 1.5) * lineGap;

        // Balanced diamond/orbital 4-card ring framing the hero text
        const circleAngleDeg = i * 90 - 45;
        const circleRad = (circleAngleDeg * Math.PI) / 180;
        const circleX = Math.cos(circleRad) * circleR * (isMobile ? 1.05 : 1.38);
        const circleY = Math.sin(circleRad) * circleR * (isMobile ? 1.05 : 0.92);
        const circleRot = i % 2 === 0 ? -7 : 7;

        // Bottom Rainbow Arc position
        const norm = i / 3 - 0.5; // -0.5 .. +0.5
        const arcAngleDeg = norm * arcSpanDeg + turntableShift;
        const arcRad = ((arcAngleDeg - 90) * Math.PI) / 180;
        const arcX = Math.cos(arcRad) * arcR;
        const arcY = arcCenterY + Math.sin(arcRad) * arcR;
        const arcRot = arcAngleDeg * 0.72;

        let x = sx * (isMobile ? 0.5 : 1);
        let y = sy * (isMobile ? 0.55 : 1);
        let rot = sr;
        let scale = 0.75;
        let opacity = 0.25;

        if (phase === "line") {
          x = lineX;
          y = 0;
          rot = 0;
          scale = 0.96;
          opacity = 0.95;
        } else if (phase === "circle") {
          x = lerp(circleX, arcX, morphT);
          y = lerp(circleY, arcY, morphT);
          rot = lerp(circleRot, arcRot, morphT);
          scale = lerp(1, isMobile ? 1.24 : 1.44, morphT);
          opacity = 1;
        }

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = String(opacity);
      }

      // Cross-fade Circle center text & Arc top vision text without blur jank
      const circleOp = phase === "circle" ? clamp(1 - morphT * 1.85, 0, 1) : 0;
      const arcOp = clamp((morphT - 0.35) / 0.65, 0, 1);

      if (circleTextRef.current) {
        circleTextRef.current.style.opacity = String(circleOp);
        circleTextRef.current.style.transform = `translate3d(0, ${(-morphT * 24).toFixed(1)}px, 0) scale(${(1 - morphT * 0.06).toFixed(3)})`;
        circleTextRef.current.style.pointerEvents = circleOp > 0.25 ? "auto" : "none";
      }
      if (arcTextRef.current) {
        arcTextRef.current.style.opacity = String(arcOp);
        arcTextRef.current.style.transform = `translate3d(0, ${lerp(22, 0, arcOp).toFixed(1)}px, 0)`;
        arcTextRef.current.style.pointerEvents = arcOp > 0.35 ? "auto" : "none";
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${Math.max(15, Math.round(p * 100))}%`;
      }
      if (stageLabelRef.current) {
        stageLabelRef.current.textContent =
          morphT < 0.5 ? "۴ ایجنت تخصصی ولوآ" : "قوس تعاملی ایجنت‌ها";
      }
    };

    const tick = () => {
      const diff = targetP - currentP;
      if (Math.abs(diff) > 0.0008) {
        currentP += diff * 0.16;
        applyFrame(currentP);
        rafId = requestAnimationFrame(tick);
      } else {
        currentP = targetP;
        applyFrame(currentP);
        isRunning = false;
      }
    };

    const startLoop = () => {
      if (!isRunning) {
        isRunning = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      targetP = clamp(-rect.top / scrollable, 0, 1);
      startLoop();
    };

    const onResize = () => {
      if (!stageRef.current) return;
      stageW = stageRef.current.clientWidth || 1280;
      stageH = stageRef.current.clientHeight || 740;
      onScroll();
      applyFrame(currentP);
    };

    // Initial paint & phase re-sync
    onResize();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(rafId);
    };
  }, [introPhase]);

  const scrollToArc = () => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({ top: top + scrollable * 0.65, behavior: "smooth" });
  };

  return (
    <section
      ref={trackRef}
      className="veloa-hero-grid relative h-[155vh] w-full sm:h-[180vh]"
    >
      {/* Sticky Full-Viewport Stage */}
      <div
        ref={stageRef}
        className="sticky top-16 flex h-[calc(100vh-64px)] min-h-[580px] w-full items-center justify-center overflow-hidden"
      >
        {/* Lightweight Radial Glow (no heavy full-screen blur on mobile) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(620px 360px at 50% 48%, rgba(168, 85, 247, 0.22), transparent 72%), radial-gradient(540px 260px at 50% 96%, rgba(217, 70, 239, 0.16), transparent 72%)",
          }}
        />

        {/* ============================================================ */}
        {/* CIRCLE PHASE CENTER HEADLINE                                 */}
        {/* ============================================================ */}
        <div
          ref={circleTextRef}
          style={{ opacity: introPhase === "circle" ? 1 : 0 }}
          className="relative z-20 mx-auto max-w-lg px-4 text-center transition-opacity duration-500 will-change-transform"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-[#150d24]/90 px-3.5 py-1.5 text-[11px] font-bold text-[#e2b6ff] shadow-[0_0_20px_rgba(178,103,240,0.22)]">
            <Bot className="h-3.5 w-3.5 text-[#c785ff]" />
            <span>ولوآ (Veloa AI) • مرجع ایجنت‌های هوش مصنوعی</span>
          </div>

          <h1 className="veloa-gradient-text mt-4 text-3xl font-black leading-[1.2] tracking-tight sm:text-5xl">
            آینده کار دلاری با ایجنت‌های ولوآ
          </h1>

          <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-[#cfc6d8] sm:text-sm">
            ۴ ایجنت تخصصی و ایمن برای <strong className="text-white">Preply</strong>،{" "}
            <strong className="text-white">Upwork</strong>،{" "}
            <strong className="text-white">Freelancer</strong> و{" "}
            <strong className="text-white">Fiverr</strong>
          </p>

          <button
            type="button"
            onClick={scrollToArc}
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-purple-300/25 bg-[#140d23]/90 px-4 py-2 text-[11px] font-extrabold text-[#e6ccff] transition hover:border-purple-400/60 hover:bg-purple-500/20"
          >
            <span>اسکرول کنید تا ۴ ایجنت باز شوند</span>
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#d7b8ff]" />
          </button>
        </div>

        {/* ============================================================ */}
        {/* ARC PHASE TOP VISION BLOCK                                   */}
        {/* ============================================================ */}
        <div
          ref={arcTextRef}
          style={{ opacity: 0, pointerEvents: "none" }}
          className="absolute inset-x-0 top-[6%] z-20 mx-auto max-w-3xl px-4 text-center will-change-transform sm:top-[8%]"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 text-[11px] font-extrabold text-emerald-300 sm:text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            <span>۴ پلتفرم جهانی • ۱۰۰٪ منطبق با قوانین (Human-in-the-Loop)</span>
          </div>

          <h2 className="veloa-gradient-text mt-3.5 text-2xl font-black leading-tight sm:text-5xl">
            مرجع فروش ایجنت‌های هوشمند رشد و درآمد دلاری
          </h2>

          <p className="mx-auto mt-2.5 max-w-xl text-xs leading-6 text-[#cfc6d8] sm:text-sm">
            روی هر یک از ۴ ایجنت زیر بروید یا کلیک کنید تا مستقیم وارد صفحه معرفی و تعرفه آن شوید.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href="#folders"
              className="veloa-btn-glow inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold sm:px-6 sm:py-3 sm:text-sm"
            >
              مشاهده پوشه ایجنت‌ها
              <ArrowLeft className="h-4 w-4" />
            </a>
            <Link
              href="/app/preply/onboarding"
              className="inline-flex items-center gap-2 rounded-full border border-purple-300/25 bg-[#140d23]/90 px-5 py-2.5 text-xs font-bold text-white transition hover:border-purple-400/55 hover:bg-[#1e1435] sm:text-sm"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              شروع رایگان ایجنت فعال
            </Link>
          </div>

          <div className="hidden sm:block">
            <PlatformTrustBar />
          </div>
        </div>

        {/* ============================================================ */}
        {/* 4 ULTRA-LIGHTWEIGHT MORPHING 3D-FLIP CARDS (1 per Platform)  */}
        {/* ============================================================ */}
        <div
          dir="ltr"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
        >
          {VELOA_AGENTS.map((agent, idx) => (
            <Link
              key={agent.slug}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              href={agent.productHref}
              aria-label={agent.nameFa}
              style={{
                opacity: 0.25,
                transition:
                  introPhase !== "circle"
                    ? "transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 480ms ease"
                    : "none",
              }}
              className="group pointer-events-auto absolute h-[112px] w-[82px] will-change-transform [perspective:900px] sm:h-[154px] sm:w-[114px]"
            >
              <div className="relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
                {/* Front Face */}
                <div className="absolute inset-0 overflow-hidden rounded-2xl border border-purple-300/40 bg-[#130b22] shadow-[0_14px_34px_rgba(0,0,0,0.68),0_0_24px_rgba(168,85,247,0.28)] [backface-visibility:hidden]">
                  <img
                    src={agent.image}
                    alt={agent.nameFa}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover brightness-110"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#08060c] via-[#08060c]/85 to-transparent p-2">
                    <div className="flex items-center justify-center gap-1">
                      <PlatformLogoMark
                        platform={agent.platform}
                        className="h-3.5 w-3.5 shrink-0"
                      />
                      <span className="truncate font-sans text-[10px] font-extrabold text-white sm:text-[11px]">
                        {agent.platform}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Back Face (3D Flip Reveal on Hover) */}
                <div
                  dir="rtl"
                  className="absolute inset-0 flex flex-col items-center justify-between rounded-2xl border border-purple-400/75 bg-gradient-to-b from-[#251344] to-[#0e081a] p-2.5 text-center shadow-[0_0_30px_rgba(178,103,240,0.5)] [backface-visibility:hidden] [transform:rotateY(180deg)]"
                >
                  <PlatformLogoMark platform={agent.platform} className="h-5 w-5" />
                  <div>
                    <div className="text-[9px] font-black text-white sm:text-[10px]">
                      {agent.nameFa}
                    </div>
                    <div className="mt-0.5 text-[8px] font-bold text-emerald-300">
                      {agent.heroMetrics[0].value}
                    </div>
                  </div>
                  <span className="rounded-full bg-purple-500/40 px-2 py-0.5 text-[8px] font-extrabold text-white">
                    مشاهده ←
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Minimal Scroll Progress Indicator */}
        <div className="pointer-events-none absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-purple-300/20 bg-[#120b20]/85 px-3 py-1">
          <span ref={stageLabelRef} className="text-[10px] font-bold text-[#c7bdd2]">
            ۴ ایجنت تخصصی ولوآ
          </span>
          <div className="h-1.5 w-14 overflow-hidden rounded-full bg-white/10">
            <div
              ref={progressBarRef}
              style={{ width: "15%" }}
              className="h-full rounded-full bg-gradient-to-r from-[#b267f0] to-[#f0c4ff]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
