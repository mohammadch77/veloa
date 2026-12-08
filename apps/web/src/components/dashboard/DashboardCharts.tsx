"use client";

import React from "react";

interface AreaLinePoint {
  label: string;
  value: number;
}

export function SmoothAreaLineChart({
  data,
  stroke = "#a855f7",
  fillId = "veloaAreaGrad",
  unitSuffix = "",
}: {
  data: AreaLinePoint[];
  stroke?: string;
  fillId?: string;
  unitSuffix?: string;
}) {
  const safe = data.length > 0 ? data : [{ label: "-", value: 0 }];
  const maxVal = Math.max(1, ...safe.map((d) => d.value));
  const w = 480;
  const h = 175;
  const padX = 22;
  const padY = 18;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2 - 18;

  const points = safe.map((d, idx) => {
    const x =
      safe.length === 1
        ? padX + innerW / 2
        : padX + (idx / (safe.length - 1)) * innerW;
    const y = padY + innerH - (d.value / maxVal) * innerH;
    return { x, y, ...d };
  });

  // Smooth cubic spline path
  let linePath = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const cx = (prev.x + curr.x) / 2;
    linePath += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
  }
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${
    padY + innerH
  } L ${points[0].x} ${padY + innerH} Z`;

  return (
    <div dir="ltr" className="w-full overflow-hidden rounded-xl border border-white/[0.06] bg-[#070709] p-3">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-44 w-full" fill="none">
        <defs>
          <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity="0.32" />
            <stop offset="100%" stopColor={stroke} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Faint horizontal gridlines */}
        {[0, 0.33, 0.66, 1].map((t, i) => {
          const y = padY + innerH * t;
          return (
            <line
              key={i}
              x1={padX}
              y1={y}
              x2={w - padX}
              y2={y}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="3 5"
            />
          );
        })}

        {/* Area gradient fill */}
        <path d={areaPath} fill={`url(#${fillId})`} />

        {/* Smooth line stroke */}
        <path
          d={linePath}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Crisp circular points + axis labels */}
        {points.map((pt) => (
          <g key={pt.label}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r="3.8"
              fill="#070709"
              stroke={stroke}
              strokeWidth="2.2"
            />
            <text
              x={pt.x}
              y={h - 4}
              textAnchor="middle"
              fill="#7c758a"
              fontSize="10"
              fontFamily="system-ui, sans-serif"
            >
              {pt.label}
            </text>
          </g>
        ))}
      </svg>

      <div className="mt-1 flex items-center justify-between px-1 text-[10px] text-[#8a8298]">
        <span>بازه ۷ روز اخیر</span>
        <span className="tabular-nums font-bold text-[#e2b6ff]">
          بیشینه: {maxVal.toLocaleString("fa-IR")} {unitSuffix}
        </span>
      </div>
    </div>
  );
}

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

export function ThickRingDonutChart({
  segments,
  centerTitle,
  centerValue,
}: {
  segments: DonutSegment[];
  centerTitle: string;
  centerValue: string;
}) {
  const total = segments.reduce((acc, s) => acc + Math.max(0, s.value), 0);
  const r = 56;
  const circumference = 2 * Math.PI * r;
  let cumulative = 0;

  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-white/[0.06] bg-[#070709] p-4 sm:flex-row sm:justify-between">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
          <circle
            cx="75"
            cy="75"
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="16"
          />
          {total > 0 &&
            segments.map((seg) => {
              const frac = Math.max(0, seg.value) / total;
              const dashLen = Math.max(0, frac * circumference - 3);
              const offset = -cumulative * circumference;
              cumulative += frac;
              return (
                <circle
                  key={seg.label}
                  cx="75"
                  cy="75"
                  r={r}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="16"
                  strokeDasharray={`${dashLen} ${circumference}`}
                  strokeDashoffset={offset}
                  strokeLinecap="butt"
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="tabular-nums text-lg font-black text-white">
            {centerValue}
          </span>
          <span className="text-[10px] text-[#8a8298]">{centerTitle}</span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-2.5">
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
          return (
            <div
              key={seg.label}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="truncate text-[#d2cbd8]">{seg.label}</span>
              </div>
              <span className="tabular-nums shrink-0 font-extrabold text-white">
                {pct}٪
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
