import {
  AudioLines,
  BrainCircuit,
  Briefcase,
  Cpu,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const MARQUEE_ITEMS = [
  { name: "Preply Copilot", tag: "ایجنت فعال تدریس", accent: "from-purple-500/30 to-fuchsia-500/10", icon: GraduationCap },
  { name: "Claude Sonnet 5.5", tag: "استراتژی و کپی‌رایتینگ", accent: "from-violet-500/30 to-indigo-500/10", icon: Sparkles },
  { name: "Whisper Live + VAD", tag: "دستیار زنده سر کلاس", accent: "from-rose-500/30 to-purple-500/10", icon: AudioLines },
  { name: "Gemini 2.5 Pro", tag: "برنامه مطالعاتی ۲۴h", accent: "from-sky-500/30 to-indigo-500/10", icon: BrainCircuit },
  { name: "Policy Guardrail", tag: "سپر ایمنی اکانت", accent: "from-emerald-500/30 to-teal-500/10", icon: ShieldCheck },
  { name: "DeepSeek V4 & Nano", tag: "پاسخ‌ساز سریع اقتصادی", accent: "from-amber-500/25 to-purple-500/10", icon: Cpu },
  { name: "Upwork Copilot", tag: "ایجنت بعدی ولوا", accent: "from-emerald-500/25 to-cyan-500/10", icon: Briefcase },
  { name: "BGE-M3 Memory", tag: "حافظه معنایی شاگردان", accent: "from-indigo-500/30 to-violet-500/10", icon: Layers },
];

export function AgentMarquee() {
  const doubled = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div dir="ltr" className="relative overflow-hidden py-6">
      {/* Edge fade masks */}
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#08060c] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#08060c] to-transparent" />

      <div className="veloa-marquee-track gap-4">
        {doubled.map((item, idx) => {
          const Icon = item.icon;
          const lower = idx % 2 === 1;
          return (
            <div
              key={`${item.name}-${idx}`}
              className={`veloa-card flex h-56 w-52 shrink-0 flex-col items-center justify-between rounded-[28px] p-5 text-center ${
                lower ? "mt-7" : "mt-0"
              }`}
            >
              <div
                className={`flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br ${item.accent} border border-purple-300/15 text-[#e6ccff] shadow-inner`}
              >
                <Icon className="h-11 w-11 stroke-[1.6]" />
              </div>
              <div dir="rtl">
                <div className="font-sans text-sm font-extrabold text-white">{item.name}</div>
                <div className="mt-1 rounded-full border border-purple-300/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-bold text-[#d7b8ff]">
                  {item.tag}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
