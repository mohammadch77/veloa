import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { VeloaLogo } from "@/components/VeloaLogo";
import { VELOA_AGENTS } from "@/lib/agents-catalog";

export function SiteFooter() {
  return (
    <footer className="border-t border-purple-300/10 bg-[#06040a] py-14 text-xs text-[#9b8faa]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="group inline-block">
            <VeloaLogo size="sm" />
          </Link>
          <p className="mt-4 leading-6 text-[#aea4b4]">
            ولوآ (Veloa) مرجع تخصصی طراحی و عرضه ایجنت‌های هوش مصنوعی برای رشد و
            درآمدزایی دلاری در پلتفرم‌های بین‌المللی — ۱۰۰٪ منطبق با قوانین و
            بدون ربات خودکار.
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            معماری Human-in-the-Loop + Zero Audio Storage
          </div>
        </div>

        <div>
          <div className="font-extrabold text-white">ایجنت‌های ولوآ</div>
          <ul className="mt-4 space-y-2.5">
            {VELOA_AGENTS.map((agent) => (
              <li key={agent.slug}>
                <Link
                  href={agent.productHref}
                  className="inline-flex items-center gap-2 transition hover:text-[#e2b6ff]"
                >
                  <span>{agent.nameFa}</span>
                  <span className="font-sans text-[11px] text-[#7c708a]">
                    ({agent.platform})
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="font-extrabold text-white">دسترسی سریع</div>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link href="/blog" className="transition hover:text-[#e2b6ff]">
                وبلاگ و مقالات تخصصی
              </Link>
            </li>
            <li>
              <Link href="/about" className="transition hover:text-[#e2b6ff]">
                درباره ولوآ
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition hover:text-[#e2b6ff]">
                تماس با ما و پشتیبانی
              </Link>
            </li>
            <li>
              <Link
                href="/app/preply/onboarding"
                className="transition hover:text-[#e2b6ff]"
              >
                ورود به استودیو ایجنت پریپلی
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <div className="font-extrabold text-white">ارتباط و ابزارها</div>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link
                href="/app/preply/growth"
                className="transition hover:text-[#e2b6ff]"
              >
                دانلود افزونه امن کروم ولوآ
              </Link>
            </li>
            <li>
              <Link
                href="/app/preply/billing"
                className="transition hover:text-[#e2b6ff]"
              >
                مدیریت اشتراک و سهمیه ماژولار
              </Link>
            </li>
            <li>
              <Link href="/admin" className="transition hover:text-[#e2b6ff]">
                پنل مانیتورینگ سیستم
              </Link>
            </li>
          </ul>
          <p className="mt-5 text-[11px] leading-5 text-[#756985]">
            © ۲۰۲۵–۲۰۲۶ ولوآ (Veloa AI). تمامی حقوق محفوظ است.
          </p>
        </div>
      </div>
    </footer>
  );
}
