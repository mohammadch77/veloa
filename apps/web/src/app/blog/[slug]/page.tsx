import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { VELOA_BLOG_ARTICLES } from "@/lib/agents-catalog";

export function generateStaticParams() {
  return VELOA_BLOG_ARTICLES.map((post) => ({ slug: post.slug }));
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = VELOA_BLOG_ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();

  return (
    <div className="min-h-screen bg-[#08060c] text-[#f5f3f7]">
      <Navbar />

      <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#d7b8ff] transition hover:text-white"
        >
          <ArrowRight className="h-4 w-4" />
          بازگشت به وبلاگ ولوآ
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-xs font-extrabold text-[#e2b6ff]">
            {article.category}
          </span>
          <span className="rounded-full border border-purple-300/15 bg-white/5 px-3 py-1 text-xs font-bold text-[#cfc6d8]">
            {article.platformTag}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-[#9b8faa]">
            <Clock className="h-3.5 w-3.5" />
            {article.readTime} • {article.date}
          </span>
        </div>

        <h1 className="veloa-gradient-text mt-5 text-2xl font-black leading-tight sm:text-4xl">
          {article.title}
        </h1>
        <p className="mt-4 text-sm leading-7 text-[#d2cbd8] sm:text-base">
          {article.excerpt}
        </p>

        <div className="veloa-card mt-8 rounded-[26px] p-6">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#e2b6ff]">
            <Sparkles className="h-4 w-4" />
            نکات کلیدی این راهنما
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-[#e8def2]">
            {article.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-8 text-[#d9d0e4] sm:text-base sm:leading-9">
          {article.body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>

        <div className="veloa-card mt-12 flex flex-col items-start justify-between gap-4 rounded-[28px] p-6 sm:flex-row sm:items-center">
          <div>
            <div className="text-base font-extrabold text-white">
              آماده‌اید با ایجنت‌های تخصصی ولوآ شروع کنید؟
            </div>
            <p className="mt-1 text-xs text-[#aea4b4]">
              اولین ایجنت فعال ولوآ (Preply) همین الان با شروع رایگان در دسترس است.
            </p>
          </div>
          <Link
            href="/agents/preply"
            className="veloa-btn-glow shrink-0 rounded-full px-5 py-2.5 text-xs font-extrabold"
          >
            مشاهده ایجنت پریپلی
          </Link>
        </div>
      </article>

      <SiteFooter />
    </div>
  );
}
