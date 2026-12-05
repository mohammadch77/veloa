import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Bot,
  Clock,
  Layers,
  MessageSquareQuote,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { PlatformTrustBar } from "@/components/PlatformLogos";
import { AgentCardFan } from "@/components/AgentCardFan";
import { CircularAgentShowcase } from "@/components/CircularAgentShowcase";
import { AgentCatalogGallery } from "@/components/AgentCatalogGallery";
import { StaggerTestimonials } from "@/components/StaggerTestimonials";
import { VELOA_BLOG_ARTICLES } from "@/lib/agents-catalog";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#08060c] text-[#f5f3f7]">
      <Navbar />

      {/* ================================================================= */}
      {/* 1. HERO SECTION — Multi-Agent Marketplace + Platform Logos + Card Fan */}
      {/* ================================================================= */}
      <section className="veloa-hero-grid relative overflow-hidden pb-16 pt-10 sm:pb-24 sm:pt-14">
        {/* Ambient Obsidian-Violet Aura */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-12 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-purple-600/20 blur-[130px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/25 bg-[#150d24]/85 px-4 py-1.5 text-xs font-bold text-[#e2b6ff] shadow-[0_0_24px_rgba(178,103,240,0.2)] backdrop-blur-md">
              <Bot className="h-3.5 w-3.5 text-[#c785ff]" />
              <span>ولوآ (Veloa) • مرجع ایجنت‌های تخصصی کار و درآمد دلاری</span>
            </div>

            <h1 className="veloa-gradient-text mt-6 text-4xl font-black leading-[1.2] tracking-tight sm:text-6xl">
              ایجنت‌های هوشمند برای فتح پلتفرم‌های بین‌المللی
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-[#c7bdd2] sm:text-base">
              در ولوآ برای هر پلتفرم یک ایجنت مهندسی‌شده، ایمن و ماژولار بسازید
              و به کار بگیرید — از <strong className="text-white">Preply</strong>{" "}
              تا <strong className="text-white">Upwork</strong>،{" "}
              <strong className="text-white">Freelancer</strong> و{" "}
              <strong className="text-white">Fiverr</strong>؛ کاملاً منطبق با
              قوانین و بدون ربات خودکار.
            </p>

            {/* Primary CTA Pair */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/agents/preply"
                className="veloa-btn-glow inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold"
              >
                مشاهده ایجنت‌های ولوآ
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                href="/app/preply/onboarding"
                className="inline-flex items-center gap-2 rounded-full border border-purple-300/20 bg-[#140d22]/85 px-6 py-3.5 text-sm font-bold text-[#e8def2] backdrop-blur-md transition hover:border-purple-400/45 hover:bg-[#1c1330]"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                شروع رایگان ایجنت فعال
              </Link>
            </div>

            {/* Platform Brand Logos Bar (Preply, Upwork, Freelancer, Fiverr) */}
            <PlatformTrustBar />
          </div>

          {/* 21st.dev @aashirzayd/card-fan Interactive Multi-Agent Showcase */}
          <AgentCardFan />
        </div>
      </section>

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
      {/* 3. AGENTS & SERVICES GALLERY (Created & Upcoming Agents Only)      */}
      {/* ================================================================= */}
      <section id="agents" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/25 bg-purple-500/10 px-4 py-1 text-xs font-extrabold text-[#d7b8ff]">
              <Layers className="h-3.5 w-3.5" />
              کاتالوگ ایجنت‌های ولوآ
            </span>
            <h2 className="mt-4 text-2xl font-black text-white sm:text-4xl">
              ایجنت‌های ساخته‌شده و در دست توسعه
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#aea4b4]">
              با کلیک روی هر ایجنت می‌توانید صفحه اختصاصی معرفی، جزئیات
              ماژول‌ها و جدول تعرفه‌های همان محصول را ببینید.
            </p>
          </div>

          <AgentCatalogGallery />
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
      {/* 5. BLOG ARTICLES SECTION (Replaces Pricing on Homepage)            */}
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
