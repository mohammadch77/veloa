import React from "react";

interface VeloaLogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  subtitle?: string;
}

export function VeloaLogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="لوگوی ولوآ"
    >
      <defs>
        <linearGradient id="veloaBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d8b4fe" />
          <stop offset="38%" stopColor="#9333ea" />
          <stop offset="100%" stopColor="#3b0764" />
        </linearGradient>
        <linearGradient id="veloaInner" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1b0d2e" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#090512" stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id="veloaV" x1="16" y1="16" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#e9d5ff" />
          <stop offset="100%" stopColor="#c084fc" />
        </linearGradient>
        <linearGradient id="veloaOrbit" x1="10" y1="22" x2="54" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="50%" stopColor="#f5d0fe" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
      </defs>

      {/* Outer luminous squircle frame */}
      <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#veloaBg)" />
      {/* Inner obsidian glass plate */}
      <rect
        x="4.5"
        y="4.5"
        width="55"
        height="55"
        rx="15.5"
        fill="url(#veloaInner)"
        stroke="#f3e8ff"
        strokeOpacity="0.28"
        strokeWidth="1"
      />

      {/* Orbital agent halo ring */}
      <ellipse
        cx="32"
        cy="34"
        rx="21"
        ry="9.5"
        transform="rotate(-22 32 34)"
        stroke="url(#veloaOrbit)"
        strokeWidth="1.6"
        strokeOpacity="0.72"
      />

      {/* Geometric Agent V-chassis wings */}
      <path
        d="M17.5 21.5L29.6 46.5C30.6 48.5 33.4 48.5 34.4 46.5L46.5 21.5"
        stroke="url(#veloaV)"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Agent sentinel neural head / floating AI core above apex */}
      <path
        d="M32 13.5L34.2 18.8L39.5 21L34.2 23.2L32 28.5L29.8 23.2L24.5 21L29.8 18.8L32 13.5Z"
        fill="#f5d0fe"
      />
      {/* Twin micro-optic nodes */}
      <circle cx="17.5" cy="21.5" r="2.6" fill="#34d399" />
      <circle cx="46.5" cy="21.5" r="2.6" fill="#e879f9" />
      {/* Active orbiting spark */}
      <circle cx="49" cy="28" r="2" fill="#ffffff" />
    </svg>
  );
}

export function VeloaLogo({
  size = "md",
  showText = true,
  subtitle = "مرجع ایجنت‌های هوش مصنوعی",
}: VeloaLogoProps) {
  const iconDim =
    size === "sm" ? "h-9 w-9" : size === "lg" ? "h-12 w-12" : "h-10 w-10";

  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="relative flex items-center justify-center rounded-2xl shadow-[0_0_24px_rgba(178,103,240,0.45)] transition-transform duration-300 group-hover:scale-105">
        <VeloaLogoMark className={iconDim} />
      </span>
      {showText && (
        <span className="flex flex-col text-right leading-none">
          <span className="flex items-center gap-1.5">
            <span className="text-[17px] font-black tracking-tight text-white">
              ولوآ
            </span>
            <span className="font-sans text-xs font-extrabold tracking-wide text-[#d7b8ff]">
              Veloa
            </span>
            <span className="rounded-md border border-purple-400/35 bg-purple-500/20 px-1.5 py-0.5 text-[9px] font-bold text-[#e6ccff]">
              AI
            </span>
          </span>
          <span className="mt-1 text-[10px] font-medium text-[#aea4b4]">
            {subtitle}
          </span>
        </span>
      )}
    </span>
  );
}
