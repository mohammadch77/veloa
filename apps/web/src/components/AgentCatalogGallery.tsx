import Link from "next/link";
import { ArrowLeft, CheckCircle2, Sparkles } from "lucide-react";
import { VELOA_AGENTS } from "@/lib/agents-catalog";
import { PlatformLogoMark } from "@/components/PlatformLogos";

export function AgentCatalogGallery() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {VELOA_AGENTS.map((agent) => (
        <div
          key={agent.slug}
          className="veloa-card group relative flex flex-col justify-between overflow-hidden rounded-[30px] p-6 sm:p-7"
        >
          {/* Ambient Top Accent Glow */}
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${agent.accentGlow} opacity-80`}
          />

          <div className="relative">
            {/* Top row: 3D Agent Visual + Platform Identity */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-[22px] border border-purple-300/25 bg-[#08060c] shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
                <img
                  src={agent.image}
                  alt={agent.nameFa}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/20 bg-[#120b20] px-3 py-1 text-xs font-extrabold text-white">
                    <PlatformLogoMark platform={agent.platform} className="h-4 w-4" />
                    <span className="font-sans">{agent.platform}</span>
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${agent.badgeClass}`}
                  >
                    {agent.statusLabel}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-black text-white">
                  {agent.nameFa}
                </h3>
                <p className="mt-1.5 text-xs leading-6 text-[#c7bdd2]">
                  {agent.tagline}
                </p>
              </div>
            </div>

            {/* Services / Capabilities of this Agent */}
            <div className="mt-6 rounded-2xl border border-purple-300/10 bg-[#0b0714]/75 p-4">
              <div className="mb-3 flex items-center gap-1.5 text-[11px] font-extrabold text-[#d7b8ff]">
                <Sparkles className="h-3.5 w-3.5" />
                خدمات و قابلیت‌های این ایجنت
              </div>
              <ul className="space-y-2 text-xs leading-6 text-[#ded5e9]">
                {agent.capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Card Footer Actions */}
          <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-purple-300/10 pt-4">
            <div className="flex items-center gap-3">
              {agent.heroMetrics.slice(0, 2).map((m) => (
                <div key={m.label} className="text-right">
                  <div className="text-xs font-extrabold text-[#e6ccff]">
                    {m.value}
                  </div>
                  <div className="text-[10px] text-[#8f829f]">{m.label}</div>
                </div>
              ))}
            </div>

            <Link
              href={agent.productHref}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-extrabold transition ${
                agent.status === "live"
                  ? "veloa-btn-glow"
                  : "border border-purple-300/25 bg-white/5 text-white hover:border-purple-400/50 hover:bg-purple-500/15"
              }`}
            >
              معرفی کامل و تعرفه
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
