import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  FolderOpen,
  Layers,
  MessageSquareQuote,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { ScrollMorphHero } from "@/components/ScrollMorphHero";
import { Agent3DFolders } from "@/components/Agent3DFolders";
import { AgentsRadialCatalog } from "@/components/AgentsRadialCatalog";
import { StaggerTestimonials } from "@/components/StaggerTestimonials";
import { CircularBlogCarousel } from "@/components/CircularBlogCarousel";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#08060c] text-[#f5f3f7]">
      <Navbar />

      {/* ================================================================= */}
      {/* 1. ULTRA-FAST 4-CARD SCROLL MORPH HERO (1 per platform)            */}
      {/* ================================================================= */}
      <ScrollMorphHero />

      <div className="veloa-divider mx-auto max-w-6xl" />

      {/* ================================================================= */}
      {/* 2. 3D AGENT FOLDERS (@jatin-yadav05/3d-folder — 4 Platforms)       */}
      {/* ================================================================= */}
      <section id="folders" className="relative py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/25 bg-purple-500/10 px-4 py-1 text-xs font-extrabold text-[#d7b8ff]">
              <FolderOpen className="h-3.5 w-3.5" />
              دسته‌بندی هوشمند پوشه‌های ایجنت
            </span>
            <h2 className="mt-4 text-2xl font-black text-white sm:text-4xl">
              هر پلتفرم، یک پوشه کامل از ایجنت‌های بومی
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#aea4b4]">
              روی هر پوشه (Preply، Upwork، Fiverr یا Freelancer) بروید یا کلیک
              کنید تا زیر-ایجنت‌های آن باز شوند و توضیحاتشان را فوری و بدون
              اسکرول اضافی بخوانید.
            </p>
          </div>

          <Agent3DFolders />
        </div>
      </section>

      <div className="veloa-divider mx-auto max-w-6xl" />

      {/* ================================================================= */}
      {/* 3. AGENTS CATALOG SECTION — Large-Card Radial Scroll Gallery       */}
      {/* ================================================================= */}
      <section id="agents" className="relative overflow-x-clip py-16 sm:py-24">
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
              با کلیک یا کشیدن به چپ و راست، خدمات کامل، شاخص‌ها و لینک معرفی و
              تعرفه هر ایجنت را ببینید.
            </p>
          </div>

          <AgentsRadialCatalog />
        </div>
      </section>

      <div className="veloa-divider mx-auto max-w-6xl" />

      {/* ================================================================= */}
      {/* 4. STAGGER TESTIMONIALS (@vaib215/stagger-testimonials — NO PHOTOS) */}
      {/* ================================================================= */}
      <section className="relative overflow-hidden py-16 sm:py-24">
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
      {/* 5. BLOG ARTICLES — Circular Stacked Deck & Horizontal Swipe        */}
      {/* ================================================================= */}
      <section id="blog" className="relative py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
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

          <CircularBlogCarousel />
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
