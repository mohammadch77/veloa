import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Layers,
  MessageSquareQuote,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { ScrollMorphHero } from "@/components/ScrollMorphHero";
import { CircularAgentShowcase } from "@/components/CircularAgentShowcase";
import { AgentCardFan } from "@/components/AgentCardFan";
import { StaggerTestimonials } from "@/components/StaggerTestimonials";
import { VELOA_BLOG_ARTICLES } from "@/lib/agents-catalog";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#08060c] text-[#f5f3f7]">
      <Navbar />

      {/* ================================================================= */}
      {/* 1. SCROLL MORPH HERO (@prashantsom75/scroll-morph-hero)            */}
      {/* ================================================================= */}
      <ScrollMorphHero />

      <div className="veloa-divider mx-auto max-w-6xl" />

      {/* ================================================================= */}
      {/* 2. CIRCULAR AGENT SHOWCASE (@maxim.bort.devel/circular-testimonials) */}
      {/* ================================================================= */}
      <section className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/25 bg-purple-500/10 px-4 py-1 text-xs font-extrabold text-[#d7b8ff]">
              <Sparkles className="h-3.5 w-3.5" />
              اکوسیستم یکپارچه ایجنت‌ها
            </span>
            <h2 className="mt-4 text-2xl font-black text-white sm:text-4xl">
              هر پلتفرم، یک ایجنت بومی و دقیق
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#aea4b4]">
              به‌جای پرامپت‌های عمومی، ایجنت‌های ولوآ بر اساس قوانین، الگوریتم
              رتبه‌بندی و رفتار مشتریان واقعی هر پلتفرم آموزش دیده‌اند.
            </p>
          </div>

          <CircularAgentShowcase />
        </div>
      </section>

      <div className="veloa-divider mx-auto max-w-6xl" />

      {/* ================================================================= */}
      {/* 3. AGENTS CATALOG SECTION — Vivid Card Fan + Synced Services Panel */}
      {/* ================================================================= */}
      <section id="agents" className="relative overflow-hidden py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/25 bg-purple-500/10 px-4 py-1 text-xs font-extrabold text-[#d7b8ff]">
              <Layers className="h-3.5 w-3.5" />
              کاتالوگ ایجنت‌های ولوآ
            </span>
            <h2 className="mt-4 text-2xl font-black text-white sm:text-4xl">
              ایجنت‌های ساخته‌شده و در دست توسعه
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#aea4b4]">
              روی هر کارت کلیک کنید تا خدمات کامل، شاخص‌های کلیدی و لینک صفحه
              معرفی و تعرفه همان ایجنت نمایش داده شود.
            </p>
          </div>

          <AgentCardFan />
        </div>
      </section>

      <div className="veloa-divider mx-auto max-w-6xl" />

      {/* ================================================================= */}
      {/* 4. STAGGER TESTIMONIALS (@vaib215/stagger-testimonials — NO PHOTOS) */}
      {/* ================================================================= */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/25 bg-purple-500/10 px-4 py-1 text-xs font-extrabold text-[#d7b8ff]">
              <MessageSquareQuote className="h-3.5 w-3.5" />
              تجربه کاربران ولوآ
            </span>
            <h2 className="mt-4 text-2xl font-black text-white sm:text-4xl">
              متخصصانی که با ولوآ رشد کرده‌اند
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#aea4b4]">
              بازخورد واقعی مدرسان و فریلنسرهایی که از ایجنت‌های امن و ماژولار
              ولوآ استفاده کرده‌اند.
            </p>
          </div>

          <StaggerTestimonials />
        </div>
      </section>

      <div className="veloa-divider mx-auto max-w-6xl" />

      {/* ================================================================= */}
      {/* 5. BLOG ARTICLES SECTION                                           */}
      {/* ================================================================= */}
      <section id="blog" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/25 bg-purple-500/10 px-4 py-1 text-xs font-extrabold text-[#d7b8ff]">
                <BookOpen className="h-3.5 w-3.5" />
                مجله و وبلاگ تخصصی ولوآ
              </span>
              <h2 className="mt-4 text-2xl font-black text-white sm:text-4xl">
                آخرین مقالات رشد در پلتفرم‌های دلاری
              </h2>
            </div>

            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/20 bg-white/5 px-5 py-2.5 text-xs font-extrabold text-[#e2b6ff] transition hover:border-purple-400/50 hover:bg-purple-500/15 hover:text-white"
            >
              مشاهده همه مقالات
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {VELOA_BLOG_ARTICLES.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="veloa-card group flex flex-col justify-between rounded-[26px] p-5"
              >
                <div>
                  <div
                    className={`rounded-2xl border border-purple-300/15 bg-gradient-to-br ${post.accent} p-4`}
                  >
                    <span className="inline-block rounded-full border border-white/15 bg-[#0a0612]/70 px-2.5 py-0.5 text-[10px] font-bold text-[#e6ccff]">
                      {post.platformTag}
                    </span>
                    <h3 className="mt-3 line-clamp-3 text-sm font-extrabold leading-6 text-white transition group-hover:text-[#e6ccff]">
                      {post.title}
                    </h3>
                  </div>

                  <p className="mt-4 line-clamp-3 text-xs leading-6 text-[#bfb5cb]">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-purple-300/10 pt-3.5 text-[11px]">
                  <span className="inline-flex items-center gap-1 text-[#9b8faa]">
                    <Clock className="h-3.5 w-3.5" />
                    {post.readTime}
                  </span>
                  <span className="inline-flex items-center gap-1 font-extrabold text-[#d7b8ff] transition group-hover:text-white">
                    مطالعه
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                  </span>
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
