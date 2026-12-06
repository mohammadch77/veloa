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
    ring: string;
  }
> = {
  preply: {
    back: "from-[#4c1d95] to-[#2e1065]",
    tab: "bg-[#6d28d9]",
    front: "from-[#9333ea] via-[#7c3aed] to-[#4c1d95]",
    border: "border-purple-400/45",
    glow: "rgba(168,85,247,0.34)",
    accentText: "text-[#e2b6ff]",
    ring: "ring-purple-400/50",
  },
  upwork: {
    back: "from-[#065f46] to-[#064e3b]",
    tab: "bg-[#059669]",
    front: "from-[#10b981] via-[#059669] to-[#064e3b]",
    border: "border-emerald-400/45",
    glow: "rgba(16,185,129,0.3)",
    accentText: "text-emerald-300",
    ring: "ring-emerald-400/50",
  },
  fiverr: {
    back: "from-[#86198f] to-[#4a044e]",
    tab: "bg-[#c026d3]",
    front: "from-[#d946ef] via-[#a21caf] to-[#581c87]",
    border: "border-fuchsia-400/45",
    glow: "rgba(217,70,239,0.32)",
    accentText: "text-fuchsia-300",
    ring: "ring-fuchsia-400/50",
  },
  freelancer: {
    back: "from-[#075985] to-[#0c4a6e]",
    tab: "bg-[#0284c7]",
    front: "from-[#38bdf8] via-[#0284c7] to-[#1e3a8a]",
    border: "border-sky-400/45",
    glow: "rgba(56,189,248,0.32)",
    accentText: "text-sky-300",
    ring: "ring-sky-400/50",
  },
};

export function Agent3DFolders() {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState<{
    agentSlug: VeloaAgentProduct["slug"];
    moduleIndex: number;
  } | null>(null);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const touchDeltaX = useRef(0);
  const touchDeltaY = useRef(0);

  // Explicit order: Preply, Upwork, Fiverr, Freelancer
  const orderedAgents: VeloaAgentProduct[] = [
    VELOA_AGENTS.find((a) => a.slug === "preply")!,
    VELOA_AGENTS.find((a) => a.slug === "upwork")!,
    VELOA_AGENTS.find((a) => a.slug === "fiverr")!,
    VELOA_AGENTS.find((a) => a.slug === "freelancer")!,
  ];

  const activeAgent = openModal
    ? orderedAgents.find((a) => a.slug === openModal.agentSlug) ?? orderedAgents[0]
    : null;

  useEffect(() => {
    if (!openModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenModal(null);
      } else if (e.key === "ArrowLeft") {
        setOpenModal((prev) =>
          prev ? { ...prev, moduleIndex: (prev.moduleIndex + 1) % 4 } : null
        );
      } else if (e.key === "ArrowRight") {
        setOpenModal((prev) =>
          prev ? { ...prev, moduleIndex: (prev.moduleIndex + 3) % 4 } : null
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
      if (!prev || !activeAgent) return null;
      const len = activeAgent.modules.length;
      return {
        ...prev,
        moduleIndex: (prev.moduleIndex + dir + len) % len,
      };
    });
  };

  const onSheetTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    touchDeltaX.current = 0;
    touchDeltaY.current = 0;
  };
  const onSheetTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
    touchDeltaY.current = e.touches[0].clientY - touchStartY.current;
  };
  const onSheetTouchEnd = () => {
    if (touchStartX.current === null) return;
    const dx = touchDeltaX.current;
    const dy = touchDeltaY.current;
    // Swipe down on header/sheet closes smoothly on mobile
    if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.4) {
      setOpenModal(null);
    } else if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      stepModal(dx < 0 ? 1 : -1);
    }
    touchStartX.current = null;
    touchStartY.current = null;
    touchDeltaX.current = 0;
    touchDeltaY.current = 0;
  };

  return (
    <>
      {/* 2x2 Compact Grid on Mobile -> 4 Columns on Desktop */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {orderedAgents.map((agent) => {
          const theme = FOLDER_THEMES[agent.slug];
          const isOpen = hoveredSlug === agent.slug;
          const previewModules = agent.modules.slice(0, 3);

          return (
            <div
              key={agent.slug}
              onMouseEnter={() => setHoveredSlug(agent.slug)}
              onMouseLeave={() => setHoveredSlug(null)}
              onClick={() =>
                setOpenModal({ agentSlug: agent.slug, moduleIndex: 0 })
              }
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setOpenModal({ agentSlug: agent.slug, moduleIndex: 0 });
                }
              }}
              style={{ perspective: "1000px" }}
              className="veloa-card group relative flex min-h-[235px] cursor-pointer flex-col items-center justify-between overflow-hidden rounded-[22px] p-3.5 text-center select-none sm:min-h-[330px] sm:rounded-[28px] sm:p-6"
            >
              {/* Hover Radial Accent Glow */}
              <div
                aria-hidden
                style={{
                  background: `radial-gradient(circle at 50% 60%, ${theme.glow} 0%, transparent 72%)`,
                  opacity: isOpen ? 1 : 0.32,
                }}
                className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              />

              {/* Top Status Pill */}
              <div className="relative z-10 flex w-full items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0b0714]/85 px-2 py-0.5 text-[10px] font-extrabold text-white sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[11px]">
                  <PlatformLogoMark
                    platform={agent.platform}
                    className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                  />
                  <span className="font-sans">{agent.platform}</span>
                </span>
                <span
                  className={`rounded-full border px-1.5 py-0.5 text-[9px] font-extrabold sm:px-2 sm:text-[10px] ${agent.badgeClass}`}
                >
                  {agent.status === "live"
                    ? "فعال"
                    : agent.status === "beta"
                    ? "بتا"
                    : "به‌زودی"}
                </span>
              </div>

              {/* 3D Folder Stage — Compact on Mobile, Full Size on Desktop */}
              <div
                dir="ltr"
                className="relative z-10 my-1 flex h-[112px] w-full items-center justify-center sm:my-4 sm:h-[168px]"
              >
                <div className="relative flex h-[168px] w-[210px] scale-[0.68] items-center justify-center sm:scale-100">
                  {/* 1. Folder Back Panel */}
                  <div
                    style={{
                      transformOrigin: "center bottom",
                      transform: isOpen ? "rotateX(-16deg)" : "rotateX(0deg)",
                      transition:
                        "transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1)",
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
                      transition:
                        "transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                    }}
                    className={`absolute left-[38px] top-[34px] z-10 h-4 w-14 rounded-t-lg ${theme.tab}`}
                  />

                  {/* 3. Fanned Sub-Agent Preview Cards Inside Folder */}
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
                            setOpenModal({
                              agentSlug: agent.slug,
                              moduleIndex: idx,
                            });
                          }}
                          style={{
                            transition: `transform 580ms cubic-bezier(0.34, 1.56, 0.64, 1) ${
                              idx * 70
                            }ms, opacity 350ms ease`,
                            transform: isOpen
                              ? `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${pos.rot}deg) scale(1)`
                              : `translate3d(${(idx - 1) * 6}px, ${-10 + idx * 2}px, 0) rotate(${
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
                      transition:
                        "transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                    }}
                    className={`absolute bottom-4 z-30 flex h-24 w-36 flex-col items-center justify-center overflow-hidden rounded-xl border ${theme.border} bg-gradient-to-br ${theme.front} shadow-[0_18px_36px_rgba(0,0,0,0.65)]`}
                  >
                    <div
                      aria-hidden
                      style={{
                        background:
                          "linear-gradient(135deg, rgba(255,255,255,0.34) 0%, transparent 52%)",
                      }}
                      className="pointer-events-none absolute inset-0"
                    />
                    <PlatformLogoMark
                      platform={agent.platform}
                      className="relative h-8 w-8 drop-shadow"
                    />
                    <span className="relative mt-1 font-sans text-[11px] font-black tracking-wide text-white/95">
                      {agent.platform}
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer Text & Interactive Hint */}
              <div className="relative z-10 w-full">
                <h3 className="text-xs font-black text-white sm:text-base">
                  {agent.nameFa}
                </h3>
                <p
                  className={`mt-0.5 text-[10px] font-bold sm:mt-1 sm:text-xs ${theme.accentText}`}
                >
                  {agent.modules.length} زیر-ایجنت تخصصی
                </p>
                <div className="mt-2 inline-flex items-center gap-1 rounded-full border border-purple-300/20 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-[#d7b8ff] transition group-hover:border-purple-400/50 group-hover:bg-purple-500/20 group-hover:text-white sm:mt-3 sm:gap-1.5 sm:px-3.5 sm:py-1.5 sm:text-[11px]">
                  <FolderOpen className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  <span>باز کردن پوشه</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* RESPONSIVE NATIVE BOTTOM-SHEET (Mobile) / GLASS LIGHTBOX (Desktop) */}
      {/* ================================================================= */}
      {openModal && activeAgent && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setOpenModal(null)}
          className="fixed inset-0 z-[100] flex items-end justify-center bg-[#040208]/82 backdrop-blur-xl sm:items-center sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchStart={onSheetTouchStart}
            onTouchMove={onSheetTouchMove}
            onTouchEnd={onSheetTouchEnd}
            className="veloa-fade-up flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[30px] border-t border-purple-300/35 bg-gradient-to-b from-[#1a102e] via-[#110a1f] to-[#0a0612] shadow-[0_-16px_70px_rgba(168,85,247,0.28)] sm:max-h-[90vh] sm:rounded-[28px] sm:border"
          >
            {/* Mobile Drag Handle Bar */}
            <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
              <span className="h-1.5 w-11 rounded-full bg-purple-300/35" />
            </div>

            {/* Top Folder Switcher Bar — Jump directly between all 4 folders! */}
            <div className="flex items-center justify-between gap-2 border-b border-purple-300/15 px-4 py-3 sm:px-5">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {orderedAgents.map((item) => {
                  const isCurrentFolder = item.slug === activeAgent.slug;
                  const fTheme = FOLDER_THEMES[item.slug];
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() =>
                        setOpenModal({ agentSlug: item.slug, moduleIndex: 0 })
                      }
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-extrabold transition ${
                        isCurrentFolder
                          ? `${fTheme.border} bg-white/12 text-white ring-1 ${fTheme.ring}`
                          : "border-white/10 bg-white/5 text-[#9c90ad] hover:text-white"
                      }`}
                    >
                      <PlatformLogoMark
                        platform={item.platform}
                        className="h-3.5 w-3.5"
                      />
                      <span className="font-sans">{item.platform}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setOpenModal(null)}
                aria-label="بستن"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-purple-300/25 bg-white/5 text-[#e2d9ec] transition hover:border-purple-400 hover:bg-purple-500/25 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Inside-Folder File Selector Strip (4 Files Inside Active Folder) */}
            <div className="grid grid-cols-4 gap-1.5 border-b border-purple-300/10 bg-[#0d0818]/85 px-4 py-2.5 sm:px-5">
              {activeAgent.modules.map((mod, idx) => {
                const active = idx === openModal.moduleIndex;
                return (
                  <button
                    key={mod.code}
                    type="button"
                    onClick={() =>
                      setOpenModal({ ...openModal, moduleIndex: idx })
                    }
                    className={`rounded-xl border px-2 py-1.5 text-center text-[11px] font-extrabold transition ${
                      active
                        ? "border-purple-400 bg-purple-500/30 text-white shadow-[0_0_16px_rgba(168,85,247,0.3)]"
                        : "border-purple-300/10 bg-white/5 text-[#a799ba] hover:text-white"
                    }`}
                  >
                    {mod.code}
                  </button>
                );
              })}
            </div>

            {/* Scroll-Safe Content Body (Compact Horizontal Header on Phone!) */}
            {(() => {
              const activeMod = activeAgent.modules[openModal.moduleIndex];
              const matchingCapability =
                activeAgent.capabilities[openModal.moduleIndex] ??
                activeAgent.capabilities[0];
              return (
                <div
                  key={`${activeAgent.slug}-${activeMod.code}`}
                  className="veloa-fade-up flex-1 overflow-y-auto px-4 py-4 sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:grid sm:grid-cols-12 sm:gap-5">
                    {/* Compact Thumbnail + Title Row on Mobile / Square Card on Desktop */}
                    <div className="flex items-center gap-3.5 sm:col-span-4 sm:block">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-purple-300/30 bg-[#08060c] sm:aspect-square sm:h-auto sm:w-full">
                        <img
                          src={activeAgent.image}
                          alt={activeMod.title}
                          className="h-full w-full object-cover brightness-110"
                        />
                      </div>
                      <div className="min-w-0 flex-1 sm:hidden">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full border border-purple-400/35 bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-[#e6ccff]">
                            {activeMod.code} از {activeAgent.modules.length}
                          </span>
                          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300">
                            {activeMod.metric}
                          </span>
                        </div>
                        <h4 className="mt-1.5 text-base font-black leading-6 text-white">
                          {activeMod.title}
                        </h4>
                      </div>
                    </div>

                    {/* Details Column */}
                    <div className="sm:col-span-8">
                      <div className="hidden flex-wrap items-center gap-2 sm:flex">
                        <span className="rounded-full border border-purple-400/35 bg-purple-500/20 px-3 py-0.5 text-[11px] font-extrabold text-[#e6ccff]">
                          {activeMod.code} از {activeAgent.modules.length}
                        </span>
                        <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-300">
                          {activeMod.metric}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${activeAgent.badgeClass}`}
                        >
                          {activeAgent.statusLabel}
                        </span>
                      </div>

                      <h4 className="mt-3 hidden text-xl font-black text-white sm:block">
                        {activeMod.title}
                      </h4>

                      <p className="text-xs leading-7 text-[#e2d9ec] sm:mt-2.5 sm:text-sm sm:leading-8">
                        {activeMod.desc}
                      </p>

                      <div className="mt-3.5 flex items-start gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-3 text-xs leading-6 text-emerald-100">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{matchingCapability}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Sticky Thumb-Friendly Bottom Footer */}
            <div className="flex items-center justify-between gap-2 border-t border-purple-300/15 bg-[#0b0714]/95 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepModal(-1)}
                  aria-label="ماژول قبلی"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-purple-300/25 bg-white/5 text-white transition hover:border-purple-400 hover:bg-purple-500/25"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepModal(1)}
                  aria-label="ماژول بعدی"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-purple-300/25 bg-white/5 text-white transition hover:border-purple-400 hover:bg-purple-500/25"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="hidden items-center gap-1 pr-1 text-[11px] text-[#9c90ad] sm:inline-flex">
                  <MoveHorizontal className="h-3.5 w-3.5 text-[#d7b8ff]" />
                  <span>سوایپ یا کلید جهت</span>
                </span>
              </div>

              <Link
                href={activeAgent.productHref}
                onClick={() => setOpenModal(null)}
                className="veloa-btn-glow inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-extrabold"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>صفحه و تعرفه {activeAgent.platform}</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
