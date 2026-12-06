"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  MoveHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { VELOA_AGENTS, type VeloaAgentProduct } from "@/lib/agents-catalog";
import { PlatformLogoMark } from "@/components/PlatformLogos";

const FOLDER_THEMES: Record<
  VeloaAgentProduct["slug"],
  {
    back: string;
    tab: string;
    front: string;
    border: string;
    glow: string;
    accentText: string;
  }
> = {
  preply: {
    back: "from-[#4c1d95] to-[#2e1065]",
    tab: "bg-[#6d28d9]",
    front: "from-[#9333ea] via-[#7c3aed] to-[#4c1d95]",
    border: "border-purple-400/40",
    glow: "rgba(168,85,247,0.34)",
    accentText: "text-[#e2b6ff]",
  },
  upwork: {
    back: "from-[#065f46] to-[#064e3b]",
    tab: "bg-[#059669]",
    front: "from-[#10b981] via-[#059669] to-[#064e3b]",
    border: "border-emerald-400/40",
    glow: "rgba(16,185,129,0.3)",
    accentText: "text-emerald-300",
  },
  fiverr: {
    back: "from-[#86198f] to-[#4a044e]",
    tab: "bg-[#c026d3]",
    front: "from-[#d946ef] via-[#a21caf] to-[#581c87]",
    border: "border-fuchsia-400/40",
    glow: "rgba(217,70,239,0.32)",
    accentText: "text-fuchsia-300",
  },
  freelancer: {
    back: "from-[#075985] to-[#0c4a6e]",
    tab: "bg-[#0284c7]",
    front: "from-[#38bdf8] via-[#0284c7] to-[#1e3a8a]",
    border: "border-sky-400/40",
    glow: "rgba(56,189,248,0.32)",
    accentText: "text-sky-300",
  },
};

export function Agent3DFolders() {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState<{
    agent: VeloaAgentProduct;
    moduleIndex: number;
  } | null>(null);

  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef(0);

  // Keyboard controls inside Lightbox (Escape / Arrows)
  useEffect(() => {
    if (!openModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenModal(null);
      } else if (e.key === "ArrowLeft") {
        setOpenModal((prev) =>
          prev
            ? {
                ...prev,
                moduleIndex: (prev.moduleIndex + 1) % prev.agent.modules.length,
              }
            : null
        );
      } else if (e.key === "ArrowRight") {
        setOpenModal((prev) =>
          prev
            ? {
                ...prev,
                moduleIndex:
                  (prev.moduleIndex - 1 + prev.agent.modules.length) %
                  prev.agent.modules.length,
              }
            : null
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [openModal]);

  const stepModal = (dir: 1 | -1) => {
    setOpenModal((prev) => {
      if (!prev) return null;
      const len = prev.agent.modules.length;
      return {
        ...prev,
        moduleIndex: (prev.moduleIndex + dir + len) % len,
      };
    });
  };

  const onModalTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
  };
  const onModalTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
  };
  const onModalTouchEnd = () => {
    if (touchStartX.current === null) return;
    if (Math.abs(touchDeltaX.current) > 40) {
      stepModal(touchDeltaX.current < 0 ? 1 : -1);
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  };

  // Explicit order requested: Preply, Upwork, Fiverr, Freelancer
  const orderedAgents: VeloaAgentProduct[] = [
    VELOA_AGENTS.find((a) => a.slug === "preply")!,
    VELOA_AGENTS.find((a) => a.slug === "upwork")!,
    VELOA_AGENTS.find((a) => a.slug === "fiverr")!,
    VELOA_AGENTS.find((a) => a.slug === "freelancer")!,
  ];

  return (
    <>
      {/* 4 Interactive 3D Folders Grid (inspired by @jatin-yadav05/components/3d-folder) */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {orderedAgents.map((agent) => {
          const theme = FOLDER_THEMES[agent.slug];
          const isOpen = hoveredSlug === agent.slug;
          const previewModules = agent.modules.slice(0, 3);

          return (
            <div
              key={agent.slug}
              onMouseEnter={() => setHoveredSlug(agent.slug)}
              onMouseLeave={() => setHoveredSlug(null)}
              onClick={() => setOpenModal({ agent, moduleIndex: 0 })}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setOpenModal({ agent, moduleIndex: 0 });
                }
              }}
              style={{ perspective: "1000px" }}
              className="veloa-card group relative flex min-h-[330px] cursor-pointer flex-col items-center justify-between overflow-hidden rounded-[28px] p-6 text-center select-none"
            >
              {/* Hover Radial Accent Glow */}
              <div
                aria-hidden
                style={{
                  background: `radial-gradient(circle at 50% 62%, ${theme.glow} 0%, transparent 72%)`,
                  opacity: isOpen ? 1 : 0.28,
                }}
                className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              />

              {/* Top Status Pill */}
              <div className="relative z-10 flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0b0714]/85 px-2.5 py-1 text-[11px] font-extrabold text-white">
                  <PlatformLogoMark platform={agent.platform} className="h-4 w-4" />
                  <span className="font-sans">{agent.platform}</span>
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${agent.badgeClass}`}
                >
                  {agent.status === "live"
                    ? "فعال"
                    : agent.status === "beta"
                    ? "بتا"
                    : "به‌زودی"}
                </span>
              </div>

              {/* 3D Folder Stage */}
              <div
                dir="ltr"
                className="relative z-10 my-4 flex h-[168px] w-[210px] items-center justify-center"
              >
                {/* 1. Folder Back Panel */}
                <div
                  style={{
                    transformOrigin: "center bottom",
                    transform: isOpen ? "rotateX(-16deg)" : "rotateX(0deg)",
                    transition: "transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                  }}
                  className={`absolute bottom-5 z-10 h-24 w-36 rounded-xl bg-gradient-to-b ${theme.back} shadow-lg`}
                />

                {/* 2. Folder Top Tab */}
                <div
                  style={{
                    transformOrigin: "center bottom",
                    transform: isOpen
                      ? "rotateX(-25deg) translateY(-3px)"
                      : "rotateX(0deg)",
                    transition: "transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                  }}
                  className={`absolute left-[38px] top-[34px] z-10 h-4 w-14 rounded-t-lg ${theme.tab}`}
                />

                {/* 3. Fanned Sub-Agent Preview Cards Tucked Inside Folder */}
                <div className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
                  {previewModules.map((mod, idx) => {
                    const fanPositions = [
                      { x: -58, y: -64, rot: -13 },
                      { x: 0, y: -74, rot: 0 },
                      { x: 58, y: -64, rot: 13 },
                    ];
                    const pos = fanPositions[idx];
                    return (
                      <button
                        key={mod.code}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenModal({ agent, moduleIndex: idx });
                        }}
                        style={{
                          transition: `transform 580ms cubic-bezier(0.34, 1.56, 0.64, 1) ${
                            idx * 70
                          }ms, opacity 350ms ease`,
                          transform: isOpen
                            ? `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${pos.rot}deg) scale(1)`
                            : `translate3d(${(idx - 1) * 6}px, ${-8 + idx * 2}px, 0) rotate(${
                                (idx - 1) * 3
                              }deg) scale(0.84)`,
                          zIndex: 10 - idx,
                        }}
                        className="absolute -left-10 -top-12 h-[106px] w-[80px] overflow-hidden rounded-xl border border-white/25 bg-[#120b20] shadow-[0_14px_30px_rgba(0,0,0,0.7)] transition-shadow hover:z-30 hover:ring-2 hover:ring-[#e2b6ff]"
                      >
                        <img
                          src={agent.image}
                          alt={mod.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover opacity-85"
                        />
                        <div
                          dir="rtl"
                          className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#08060c] via-[#08060c]/85 to-transparent p-1.5 text-right"
                        >
                          <div className="text-[8px] font-extrabold text-[#e6ccff]">
                            {mod.code}
                          </div>
                          <div className="truncate text-[9px] font-bold text-white">
                            {mod.title}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* 4. Folder Front Flap */}
                <div
                  style={{
                    transformOrigin: "center bottom",
                    transform: isOpen
                      ? "rotateX(28deg) translateY(8px)"
                      : "rotateX(0deg)",
                    transition: "transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                  }}
                  className={`absolute bottom-4 z-30 flex h-24 w-36 flex-col items-center justify-center overflow-hidden rounded-xl border ${theme.border} bg-gradient-to-br ${theme.front} shadow-[0_18px_36px_rgba(0,0,0,0.65)]`}
                >
                  {/* 5. Diagonal Glass Shine Layer */}
                  <div
                    aria-hidden
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(255,255,255,0.34) 0%, transparent 52%)",
                    }}
                    className="pointer-events-none absolute inset-0"
                  />
                  <PlatformLogoMark platform={agent.platform} className="relative h-8 w-8 drop-shadow" />
                  <span className="relative mt-1 font-sans text-[11px] font-black tracking-wide text-white/95">
                    {agent.platform}
                  </span>
                </div>
              </div>

              {/* Footer Text & Interactive Hint */}
              <div className="relative z-10 w-full">
                <h3 className="text-base font-black text-white transition-transform duration-300 group-hover:translate-y-0.5">
                  پوشه {agent.nameFa}
                </h3>
                <p className={`mt-1 text-xs font-bold ${theme.accentText}`}>
                  {agent.modules.length} زیر-ایجنت و ماژول تخصصی
                </p>
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-purple-300/20 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold text-[#d7b8ff] transition group-hover:border-purple-400/50 group-hover:bg-purple-500/20 group-hover:text-white">
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>برای مشاهده توضیحات کلیک کنید</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* INSTANT LIGHTBOX MODAL (Zero extra scrolling on Mobile & Desktop!) */}
      {/* ================================================================= */}
      {openModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setOpenModal(null)}
          className="fixed inset-0 z-[100] flex items-end justify-center bg-[#050308]/85 p-3 backdrop-blur-xl sm:items-center sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchStart={onModalTouchStart}
            onTouchMove={onModalTouchMove}
            onTouchEnd={onModalTouchEnd}
            className="veloa-fade-up relative w-full max-w-2xl overflow-hidden rounded-[28px] border border-purple-300/30 bg-gradient-to-b from-[#1a102e] via-[#110a1f] to-[#0a0612] shadow-[0_28px_90px_rgba(0,0,0,0.85),0_0_60px_rgba(168,85,247,0.3)]"
          >
            {/* Modal Header: Folder Name + Easy Close Button */}
            <div className="flex items-center justify-between gap-3 border-b border-purple-300/15 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <PlatformLogoMark
                  platform={openModal.agent.platform}
                  className="h-6 w-6"
                />
                <div>
                  <div className="text-sm font-black text-white">
                    پوشه {openModal.agent.nameFa}
                  </div>
                  <div className="text-[11px] text-[#aea4b4]">
                    {openModal.moduleIndex + 1} از {openModal.agent.modules.length}{" "}
                    زیر-ایجنت تخصصی
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpenModal(null)}
                aria-label="بستن و بازگشت به پوشه‌ها"
                className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/25 bg-white/5 px-3 py-1.5 text-xs font-bold text-[#e2d9ec] transition hover:border-purple-400 hover:bg-purple-500/25 hover:text-white"
              >
                <span>بستن</span>
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Sub-Agent Pill Tabs (Tap any agent inside the folder directly!) */}
            <div className="flex items-center gap-1.5 overflow-x-auto border-b border-purple-300/10 bg-[#0d0818]/80 px-5 py-3">
              {openModal.agent.modules.map((mod, idx) => {
                const active = idx === openModal.moduleIndex;
                return (
                  <button
                    key={mod.code}
                    type="button"
                    onClick={() =>
                      setOpenModal({ ...openModal, moduleIndex: idx })
                    }
                    className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-extrabold transition ${
                      active
                        ? "border-purple-400 bg-purple-500/30 text-white shadow-[0_0_16px_rgba(168,85,247,0.35)]"
                        : "border-purple-300/15 bg-white/5 text-[#b7aac6] hover:text-white"
                    }`}
                  >
                    {mod.code}: {mod.title.split(" ").slice(0, 2).join(" ")}
                  </button>
                );
              })}
            </div>

            {/* Active Sub-Agent Full Details Body */}
            {(() => {
              const activeMod = openModal.agent.modules[openModal.moduleIndex];
              const matchingCapability =
                openModal.agent.capabilities[openModal.moduleIndex] ??
                openModal.agent.capabilities[0];
              return (
                <div
                  key={activeMod.code}
                  className="veloa-fade-up grid grid-cols-1 gap-5 p-5 sm:grid-cols-12 sm:p-6"
                >
                  <div className="relative mx-auto aspect-square w-40 overflow-hidden rounded-2xl border border-purple-300/25 bg-[#08060c] sm:col-span-4 sm:w-full">
                    <img
                      src={openModal.agent.image}
                      alt={activeMod.title}
                      className="h-full w-full object-cover brightness-110"
                    />
                    <span className="absolute bottom-2.5 right-2.5 rounded-full border border-emerald-400/35 bg-[#090512]/90 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                      {activeMod.metric}
                    </span>
                  </div>

                  <div className="flex flex-col justify-between sm:col-span-8">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-purple-400/35 bg-purple-500/20 px-3 py-0.5 text-[11px] font-extrabold text-[#e6ccff]">
                          {activeMod.code}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${openModal.agent.badgeClass}`}
                        >
                          {openModal.agent.statusLabel}
                        </span>
                      </div>

                      <h4 className="mt-3 text-lg font-black text-white sm:text-xl">
                        {activeMod.title}
                      </h4>

                      <p className="mt-2.5 text-xs leading-7 text-[#ddd3e8] sm:text-sm sm:leading-8">
                        {activeMod.desc}
                      </p>

                      <div className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-3 text-xs leading-6 text-emerald-100">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{matchingCapability}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Modal Footer: Swipe/Prev/Next + Product Page CTA */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-purple-300/15 bg-[#0b0714]/90 px-5 py-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepModal(-1)}
                  aria-label="قبلی"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-purple-300/25 bg-white/5 text-white transition hover:border-purple-400 hover:bg-purple-500/25"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepModal(1)}
                  aria-label="بعدی"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-purple-300/25 bg-white/5 text-white transition hover:border-purple-400 hover:bg-purple-500/25"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#9c90ad]">
                  <MoveHorizontal className="h-3.5 w-3.5 text-[#d7b8ff]" />
                  <span>رد کردن آسان</span>
                </span>
              </div>

              <Link
                href={openModal.agent.productHref}
                onClick={() => setOpenModal(null)}
                className="veloa-btn-glow inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold"
              >
                <Sparkles className="h-3.5 w-3.5" />
                صفحه کامل و تعرفه {openModal.agent.platform}
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
