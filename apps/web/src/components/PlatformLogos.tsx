import React from "react";

export function PlatformLogoMark({
  platform,
  className = "h-5 w-5",
}: {
  platform: "Preply" | "Upwork" | "Freelancer" | "Fiverr";
  className?: string;
}) {
  if (platform === "Preply") {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
        <rect x="2" y="2" width="24" height="24" rx="7" fill="#FF7AAC" fillOpacity="0.18" stroke="#FF7AAC" strokeWidth="1.6" />
        <path
          d="M10.5 20V8.5H15.2C17.6 8.5 19.2 10 19.2 12.2C19.2 14.4 17.6 15.9 15.2 15.9H10.5"
          stroke="#FF9EC2"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (platform === "Upwork") {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
        <rect x="2" y="2" width="24" height="24" rx="7" fill="#14A800" fillOpacity="0.18" stroke="#34D399" strokeWidth="1.6" />
        <path
          d="M7.5 9.5V14.2C7.5 16.2 8.9 17.5 10.7 17.5C12.5 17.5 13.8 16.2 13.8 14.2V9.5L15.4 14.8C16.1 16.9 17.6 17.6 19.1 17.6C20.8 17.6 22 16.3 22 14.6C22 12.9 20.8 11.7 19.1 11.7C17.8 11.7 16.8 12.5 16.3 13.9L14.8 19.8"
          stroke="#4ADE80"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (platform === "Freelancer") {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
        <rect x="2" y="2" width="24" height="24" rx="7" fill="#29B2FE" fillOpacity="0.18" stroke="#38BDF8" strokeWidth="1.6" />
        <path
          d="M7.5 10L13 13.2L17.2 8.8L21.5 10.5L15.2 16.4L17 20.5L12.5 16.8L8.2 19.8L10.8 14.8L7.5 10Z"
          fill="#38BDF8"
          fillOpacity="0.35"
          stroke="#7DD3FC"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  // Fiverr
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="24" height="24" rx="7" fill="#1DBF73" fillOpacity="0.18" stroke="#2DD4BF" strokeWidth="1.6" />
      <path
        d="M17.5 8.8H15.2C13.7 8.8 12.8 9.7 12.8 11.2V19.5M10 13.4H17.2"
        stroke="#5EEAD4"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="19.2" cy="18.6" r="1.5" fill="#34D399" />
    </svg>
  );
}

export function PlatformTrustBar() {
  const platforms: {
    platform: "Preply" | "Upwork" | "Freelancer" | "Fiverr";
    label: string;
    status: string;
    href: string;
  }[] = [
    { platform: "Preply", label: "Preply", status: "فعال", href: "/agents/preply" },
    { platform: "Upwork", label: "Upwork", status: "بتا", href: "/agents/upwork" },
    { platform: "Freelancer", label: "Freelancer", status: "به‌زودی", href: "/agents/freelancer" },
    { platform: "Fiverr", label: "Fiverr", status: "به‌زودی", href: "/agents/fiverr" },
  ];

  return (
    <div className="mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-2.5 sm:gap-3">
      {platforms.map((item) => (
        <a
          key={item.platform}
          href={item.href}
          className="group inline-flex items-center gap-2.5 rounded-full border border-purple-300/15 bg-[#120d1d]/80 px-4 py-2 text-xs font-bold text-[#e8def2] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-purple-400/45 hover:bg-[#1a122a] hover:shadow-[0_0_24px_rgba(178,103,240,0.22)]"
        >
          <PlatformLogoMark platform={item.platform} className="h-5 w-5" />
          <span className="font-sans text-sm font-extrabold tracking-tight text-white">
            {item.label}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
              item.status === "فعال"
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-purple-500/20 text-[#d7b8ff]"
            }`}
          >
            {item.status}
          </span>
        </a>
      ))}
    </div>
  );
}
