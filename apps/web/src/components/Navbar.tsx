import Link from "next/link";
import { ShieldCheck, Sparkles } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-pink-500 text-base font-extrabold text-white shadow-md shadow-indigo-500/25">
            V
          </div>
          <div>
            <div className="text-base font-extrabold tracking-tight text-slate-900">
              Veloa <span className="text-xs font-bold text-indigo-600">ولوا</span>
            </div>
            <div className="text-[11px] text-slate-500">پلتفرم ایجنت‌های رشد کار آنلاین</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-bold text-slate-600 md:flex">
          <Link href="/" className="transition hover:text-indigo-600">
            همه ایجنت‌ها
          </Link>
          <Link href="/preply" className="transition hover:text-indigo-600">
            ایجنت Preply
          </Link>
          <Link
            href="/app/preply/onboarding"
            className="flex items-center gap-1.5 text-emerald-700 transition hover:text-emerald-800"
          >
            <ShieldCheck className="h-4 w-4" />
            تست رایگان پروفایل
          </Link>
        </nav>

        <Link
          href="/app/preply/onboarding"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white shadow-sm shadow-indigo-500/30 transition hover:bg-indigo-700"
        >
          <Sparkles className="h-4 w-4" />
          شروع رایگان
        </Link>
      </div>
    </header>
  );
}
