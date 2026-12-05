"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, Bot, ShieldCheck, Sparkles } from "lucide-react";
import { VELOA_AGENTS, type VeloaAgentProduct } from "@/lib/agents-catalog";
import { PlatformLogoMark, PlatformTrustBar } from "@/components/PlatformLogos";

interface MorphCardItem {
  id: string;
  agent: VeloaAgentProduct;
  serviceChip: string;
  scatterX: number;
  scatterY: number;
  scatterRot: number;
}

const TOTAL_CARDS = 16;

// Deterministic scattered intro positions (no hydration mismatch)
const SCATTER_OFFSETS: [number, number, number][] = [
  [-420, -210, -22],
  [380, -230, 18],
  [-310, 190, 14],
  [440, 165, -19],
  [-180, -260, 11],
  [175, -245, -15],
  [-460, 20, -26],
  [465, -35, 24],
  [-155, 245, -12],
  [215, 235, 17],
  [-345, -95, 21],
  [335, 95, -23],
  [-65, -275, -8],
  [75, 265, 9],
  [-245, 115, -16],
  [265, -125, 19],
];

const SERVICE_CHIPS = [
  "پروفایل ضد-رد",
  "پروپوزال هوشمند",
  "رادار پروژه",
  "سئوی Gig",
  "همیار زنده کلاس",
  "تحلیل کارفرما",
  "بید ۱۵ ثانیه‌ای",
  "پکیج ۳ سطحی",
  "نشان Super Tutor",
  "صرفه‌جویی Connects",
  "مدیریت Milestone",
  "Custom Offer",
  "سپر قوانین چت",
  "همیار Discovery",
  "محاسبه قیمت برنده",
  "نرخ پاسخ ۱۰۰٪",
];

const MORPH_CARDS: MorphCardItem[] = Array.from({ length: TOTAL_CARDS }, (_, i) => {
  const agent = VELOA_AGENTS[i % VELOA_AGENTS.length];
  const [sx, sy, sr] = SCATTER_OFFSETS[i];
  return {
    id: `morph-${i}`,
    agent,
    serviceChip: SERVICE_CHIPS[i],
    scatterX: sx,
    scatterY: sy,
    scatterRot: sr,
  };
});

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

  // Intro choreography: scatter -> line -> circle
  const [introPhase, setIntroPhase] = useState<"scatter" | "line" | "circle">("scatter");
  // Responsive container width/height
  const [stageSize, setStageSize] = useState({ w: 1280, h: 780 });
  // Smooth scroll progress [0..1]
  const [progress, setProgress] = useState(0);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);

  // Intro timeline (matches @prashantsom75/scroll-morph-hero)
  useEffect(() => {
    const t1 = setTimeout(() => setIntroPhase("line"), 320);
    const t2 = setTimeout(() => setIntroPhase("circle"), 980);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  // Observe stage size for crisp responsive circle & arc radii
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      setStageSize({ w: el.clientWidth || 1280, h: el.clientHeight || 780 });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Native sticky scroll tracking (zero scroll-trapping!) with spring-like rAF damping
  useEffect(() => {
    let rafId = 0;

    const updateTarget = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const raw = clamp(-rect.top / scrollable, 0, 1);
      targetProgressRef.current = raw;
    };

    const tick = () => {
      const diff = targetProgressRef.current - currentProgressRef.current;
      if (Math.abs(diff) > 0.0004) {
        currentProgressRef.current += diff * 0.14;
        setProgress(currentProgressRef.current);
      } else if (currentProgressRef.current !== targetProgressRef.current) {
        currentProgressRef.current = targetProgressRef.current;
        setProgress(currentProgressRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };

    updateTarget();
    window.addEventListener("scroll", updateTarget, { passive: true });
    window.addEventListener("resize", updateTarget, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("scroll", updateTarget);
      window.removeEventListener("resize", updateTarget);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Phase 4: morph Circle -> Bottom Rainbow Arc over progress [0 .. 0.45]
  const morphT = easeOutCubic(clamp(progress / 0.45, 0, 1));
  // Phase 5: turntable rotation along bottom arc over progress [0.40 .. 1.0]
  const rotateT = clamp((progress - 0.4) / 0.6, 0, 1);

  const isMobile = stageSize.w < 640;
  const cardW = isMobile ? 56 : 70;
  const cardH = isMobile ? 78 : 98;

  // Circle radius scales safely with viewport
  const circleRadius = isMobile
    ? Math.min(148, stageSize.w * 0.37)
    : Math.min(285, stageSize.w * 0.25, stageSize.h * 0.37);

  // Bottom giant rainbow arc geometry
  const arcRadius = isMobile
    ? Math.max(460, stageSize.w * 1.45)
    : Math.max(820, stageSize.w * 0.78);
  const arcCenterY = arcRadius + (isMobile ? stageSize.h * 0.17 : stageSize.h * 0.14);
  const arcSpanDeg = isMobile ? 76 : 92;

  // Cross-fade between Circle Center Copy and Arc Top Vision Copy
  const circleTextOpacity = introPhase === "circle" ? clamp(1 - morphT * 1.7, 0, 1) : 0;
  const arcTextOpacity = clamp((morphT - 0.35) / 0.65, 0, 1);

  const scrollToArc = () => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({ top: top + scrollable * 0.55, behavior: "smooth" });
  };

  return (
    <section
      ref={trackRef}
      className="veloa-hero-grid relative h-[220vh] w-full"
    >
      {/* Sticky Full-Viewport Stage */}
      <div
        ref={stageRef}
        className="sticky top-16 flex h-[calc(100vh-64px)] min-h-[640px] w-full items-center justify-center overflow-hidden"
      >
        {/* Obsidian-Violet Atmospheric Glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[440px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/20 blur-[130px]"
        />
        <div
          aria-hidden
          style={{ opacity: 0.25 + morphT * 0.45 }}
          className="pointer-events-none absolute bottom-[-120px] left-1/2 h-[340px] w-[880px] -translate-x-1/2 rounded-full bg-fuchsia-600/20 blur-[120px]"
        />

        {/* ============================================================ */}
        {/* CIRCLE PHASE CENTER HEADLINE (fades out cleanly on scroll)   */}
        {/* ============================================================ */}
        <div
          style={{
            opacity: circleTextOpacity,
            transform: `translateY(${-morphT * 28}px) scale(${1 - morphT * 0.06})`,
            filter: `blur(${morphT * 8}px)`,
            pointerEvents: circleTextOpacity > 0.25 ? "auto" : "none",
          }}
          className="relative z-20 mx-auto max-w-xl px-4 text-center transition-opacity duration-500"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-[#150d24]/90 px-4 py-1.5 text-[11px] font-bold text-[#e2b6ff] shadow-[0_0_24px_rgba(178,103,240,0.28)] backdrop-blur-md">
            <Bot className="h-3.5 w-3.5 text-[#c785ff]" />
            <span>ولوآ (Veloa AI) • مرجع ایجنت‌های هوش مصنوعی</span>
          </div>

          <h1 className="veloa-gradient-text mt-4 text-3xl font-black leading-[1.2] tracking-tight sm:text-5xl">
            آینده کار دلاری با ایجنت‌های ولوآ
          </h1>

          <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-[#cfc6d8] sm:text-sm">
            اکوسیستم ایجنت‌های تخصصی برای <strong className="text-white">Preply</strong>،{" "}
            <strong className="text-white">Upwork</strong>،{" "}
            <strong className="text-white">Freelancer</strong> و{" "}
            <strong className="text-white">Fiverr</strong>
          </p>

          <button
            type="button"
            onClick={scrollToArc}
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-purple-300/25 bg-[#140d23]/85 px-4 py-2 text-[11px] font-extrabold text-[#e6ccff] backdrop-blur-md transition hover:border-purple-400/60 hover:bg-purple-500/20"
          >
            <span>اسکرول کنید تا اکوسیستم باز شود</span>
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#d7b8ff]" />
          </button>
        </div>

        {/* ============================================================ */}
        {/* ARC PHASE TOP VISION BLOCK (fades in cleanly on scroll)      */}
        {/* ============================================================ */}
        <div
          style={{
            opacity: arcTextOpacity,
            transform: `translateY(${lerp(28, 0, arcTextOpacity)}px)`,
            pointerEvents: arcTextOpacity > 0.35 ? "auto" : "none",
          }}
          className="absolute inset-x-0 top-[7%] z-20 mx-auto max-w-3xl px-4 text-center sm:top-[9%]"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-1 text-xs font-extrabold text-emerald-300 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            <span>۴ پلتفرم جهانی • ۱۰۰٪ منطبق با قوانین (Human-in-the-Loop)</span>
          </div>

          <h2 className="veloa-gradient-text mt-4 text-2xl font-black leading-tight sm:text-5xl">
            مرجع فروش ایجنت‌های هوشمند رشد و درآمد دلاری
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-xs leading-7 text-[#cfc6d8] sm:text-sm">
            روی هر کارت در قوس پایین بروید تا پشت آن باز شود و مستقیم وارد صفحه معرفی
            و تعرفه همان ایجنت شوید.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href="#agents"
              className="veloa-btn-glow inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold sm:px-6 sm:py-3 sm:text-sm"
            >
              مشاهده کاتالوگ ایجنت‌ها
              <ArrowLeft className="h-4 w-4" />
            </a>
            <Link
              href="/app/preply/onboarding"
              className="inline-flex items-center gap-2 rounded-full border border-purple-300/25 bg-[#140d23]/90 px-5 py-2.5 text-xs font-bold text-white backdrop-blur-md transition hover:border-purple-400/55 hover:bg-[#1e1435] sm:text-sm"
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
        {/* 16 MORPHING 3D-FLIP CARDS (Scatter -> Line -> Circle -> Arc) */}
        {/* ============================================================ */}
        <div
          dir="ltr"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
        >
          {MORPH_CARDS.map((card, idx) => {
            // 1. Intro positions: scatter vs horizontal line vs circle
            const lineSpacing = Math.min(cardW + 10, (stageSize.w - 48) / TOTAL_CARDS);
            const lineX = (idx - (TOTAL_CARDS - 1) / 2) * lineSpacing;

            const circleAngleDeg = (idx / TOTAL_CARDS) * 360 - 90;
            const circleAngleRad = (circleAngleDeg * Math.PI) / 180;
            const circleX = Math.cos(circleAngleRad) * circleRadius;
            const circleY = Math.sin(circleAngleRad) * circleRadius;
            const circleRot = circleAngleDeg + 90;

            // 2. Bottom Rainbow Arc position + clamped turntable rotation
            const normalizedIdx = idx / (TOTAL_CARDS - 1) - 0.5; // -0.5 .. +0.5
            const turntableShiftDeg = lerp(-14, 22, rotateT);
            const arcAngleDeg = normalizedIdx * arcSpanDeg + turntableShiftDeg;
            const arcAngleRad = ((arcAngleDeg - 90) * Math.PI) / 180;
            const arcX = Math.cos(arcAngleRad) * arcRadius;
            const arcY = arcCenterY + Math.sin(arcAngleRad) * arcRadius;
            const arcRot = arcAngleDeg * 0.85;

            let x = card.scatterX;
            let y = card.scatterY;
            let rot = card.scatterRot;
            let scale = 0.72;
            let opacity = 0.25;

            if (introPhase === "line") {
              x = lineX;
              y = 0;
              rot = 0;
              scale = 0.92;
              opacity = 0.9;
            } else if (introPhase === "circle") {
              x = lerp(circleX, arcX, morphT);
              y = lerp(circleY, arcY, morphT);
              rot = lerp(circleRot, arcRot, morphT);
              scale = lerp(1, isMobile ? 1.48 : 1.72, morphT);
              opacity = 1;
            }

            return (
              <Link
                key={card.id}
                href={card.agent.productHref}
                aria-label={`${card.agent.nameFa} - ${card.serviceChip}`}
                style={{
                  width: `${cardW}px`,
                  height: `${cardH}px`,
                  opacity,
                  transform: `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${scale})`,
                  transition:
                    progress < 0.01
                      ? "transform 780ms cubic-bezier(0.22, 1, 0.36, 1), opacity 550ms ease"
                      : "none",
                }}
                className="group pointer-events-auto absolute [perspective:1000px]"
              >
                <div className="relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
                  {/* Front Face */}
                  <div className="absolute inset-0 overflow-hidden rounded-xl border border-purple-300/35 bg-[#120b20] shadow-[0_12px_30px_rgba(0,0,0,0.65),0_0_20px_rgba(168,85,247,0.22)] [backface-visibility:hidden]">
                    <img
                      src={card.agent.image}
                      alt={card.agent.nameFa}
                      className="h-full w-full object-cover brightness-110"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#08060c] via-[#08060c]/75 to-transparent p-1.5">
                      <div className="flex items-center justify-center gap-1">
                        <PlatformLogoMark
                          platform={card.agent.platform}
                          className="h-3 w-3 shrink-0"
                        />
                        <span className="truncate font-sans text-[8px] font-extrabold text-white">
                          {card.agent.platform}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Back Face (3D Flip Reveal on Hover) */}
                  <div
                    dir="rtl"
                    className="absolute inset-0 flex flex-col items-center justify-between rounded-xl border border-purple-400/70 bg-gradient-to-b from-[#251344] to-[#0e081a] p-2 text-center shadow-[0_0_28px_rgba(178,103,240,0.5)] [backface-visibility:hidden] [transform:rotateY(180deg)]"
                  >
                    <PlatformLogoMark
                      platform={card.agent.platform}
                      className="h-4 w-4"
                    />
                    <div>
                      <div className="text-[7px] font-extrabold text-[#e2b6ff]">
                        {card.serviceChip}
                      </div>
                      <div className="mt-0.5 text-[8px] font-black text-white">
                        {card.agent.platform}
                      </div>
                    </div>
                    <span className="rounded-full bg-purple-500/35 px-1.5 py-0.5 text-[7px] font-extrabold text-white">
                      مشاهده ←
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Subtle Scroll Progress Bar at Bottom Edge of Sticky Stage */}
        <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-purple-300/20 bg-[#120b20]/80 px-3 py-1 backdrop-blur-md">
          <span className="text-[10px] font-bold text-[#c7bdd2]">
            {morphT < 0.5 ? "نمای حلقه‌ای ایجنت‌ها" : "قوس تعاملی ایجنت‌های ولوآ"}
          </span>
          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
            <div
              style={{ width: `${Math.max(12, Math.round(progress * 100))}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#b267f0] to-[#f0c4ff]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
