import Link from "next/link";
import { ArrowLeft, BookOpen, Clock, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { VELOA_BLOG_ARTICLES } from "@/lib/agents-catalog";

export const metadata = {
  title: "وبلاگ و مقالات تخصصی | ولوآ (Veloa AI)",
  description:
    "مقالات تخصصی درباره ایجنت‌های هوش مصنوعی، رشد در Preply، استراتژی Upwork، سئوی Fiverr و امنیت اکانت‌های دلاری.",
};

export default function BlogIndexPage() {
  return (
    <div className="min-h-screen bg-[#08060c] text-[#f5f3f7]">
      <Navbar />

      <section className="veloa-hero-grid relative overflow-hidden pb-16 pt-16 sm:pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-400/25 bg-[#150d24]/85 px-4 py-1.5 text-xs font-bold text-[#e2b6ff]">
              <BookOpen className="h-3.5 w-3.5" />
              وبلاگ تخصصی ولوآ
            </span>
            <h1 className="veloa-gradient-text mt-5 text-3xl font-black tracking-tight sm:text-5xl">
              دانشنامه رشد دلاری با ایجنت‌های هوش مصنوعی
            </h1>
            <p className="mt-4 text-sm leading-7 text-[#c7bdd2] sm:text-base">
              راهنماهای عملی برای ساخت پروفایل استاندارد، افزایش نرخ تبدیل،
              پروپوزال‌نویسی حرفه‌ای و حفظ امنیت کامل حساب در پلتفرم‌های
              بین‌المللی.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {VELOA_BLOG_ARTICLES.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="veloa-card group flex flex-col justify-between rounded-[28px] p-6 sm:p-7"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-extrabold text-[#d7b8ff]">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[#9b8faa]">
                      <Clock className="h-3.5 w-3.5" />
                      {post.readTime} • {post.date}
                    </span>
                  </div>

                  <div
                    className={`mt-5 rounded-2xl border border-purple-300/15 bg-gradient-to-br ${post.accent} p-4`}
                  >
                    <span className="text-[11px] font-bold text-[#e6ccff]">
                      {post.platformTag}
                    </span>
                    <h2 className="mt-2 text-lg font-extrabold leading-8 text-white transition group-hover:text-[#e6ccff]">
                      {post.title}
                    </h2>
                  </div>

                  <p className="mt-4 text-xs leading-6 text-[#cfc6d8] sm:text-sm">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-purple-300/10 pt-4 text-xs font-extrabold text-[#e2b6ff]">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    مطالعه مقاله کامل
                  </span>
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
