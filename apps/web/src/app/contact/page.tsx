"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [topic, setTopic] = useState("پشتیبانی ایجنت پریپلی");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#08060c] text-[#f5f3f7]">
      <Navbar />

      <section className="veloa-hero-grid relative overflow-hidden py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-400/25 bg-[#150d24]/85 px-4 py-1.5 text-xs font-bold text-[#e2b6ff]">
              <MessageSquare className="h-3.5 w-3.5" />
              پشتیبانی و ارتباط با ولوآ
            </span>
            <h1 className="veloa-gradient-text mt-5 text-3xl font-black sm:text-5xl">
              تماس با تیم ولوآ
            </h1>
            <p className="mt-4 text-sm leading-7 text-[#c7bdd2]">
              سوالی درباره ایجنت‌های فعال، رزرو دسترسی زودهنگام (Upwork،
              Freelancer، Fiverr) یا همکاری سازمانی دارید؟ پیام بگذارید تا
              سریع پاسخ دهیم.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Contact Channels */}
            <div className="space-y-4 lg:col-span-5">
              <div className="veloa-card rounded-[26px] p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-purple-400/30 bg-purple-500/15 text-[#e2b6ff]">
                    <Send className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-white">
                      پشتیبانی تلگرام ولوآ
                    </div>
                    <div className="mt-0.5 font-sans text-xs text-[#d7b8ff]">
                      @VeloaSupport
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-6 text-[#aea4b4]">
                  پاسخگویی سریع به سوالات نصب اکستنشن کروم، فعال‌سازی اشتراک و
                  عیب‌یابی همیار زنده کلاس.
                </p>
              </div>

              <div className="veloa-card rounded-[26px] p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-white">
                      ایمیل رسمی و همکاری
                    </div>
                    <div className="mt-0.5 font-sans text-xs text-emerald-300">
                      hello@veloa.ai
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-6 text-[#aea4b4]">
                  برای همکاری آژانس‌ها، آموزشگاه‌های زبان و درخواست ایجنت‌های
                  اختصاصی سازمانی.
                </p>
              </div>

              <div className="rounded-[24px] border border-emerald-400/20 bg-emerald-500/10 p-5 text-xs leading-6 text-emerald-200">
                <div className="flex items-center gap-2 font-extrabold text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  تعهد پاسخگویی
                </div>
                <p className="mt-1.5 text-emerald-100/85">
                  تمام تیکت‌ها و درخواست‌های لیست انتظار ظرف کمتر از ۶ ساعت کاری
                  توسط تیم محصول ولوآ بررسی می‌شوند.
                </p>
              </div>
            </div>

            {/* Contact Form */}
            <div className="veloa-beam-border rounded-[28px] p-[1.5px] lg:col-span-7">
              <div className="rounded-[27px] bg-[#100a1c]/95 p-6 sm:p-8">
                {submitted ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/15 text-emerald-300">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                    <h2 className="mt-4 text-xl font-extrabold text-white">
                      پیام شما با موفقیت ثبت شد
                    </h2>
                    <p className="mt-2 text-xs leading-6 text-[#c7bdd2]">
                      ممنون {name} عزیز! تیم پشتیبانی ولوآ در کوتاه‌ترین زمان از
                      طریق {contact} با شما تماس می‌گیرد.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setMessage("");
                      }}
                      className="mt-6 rounded-full border border-purple-300/25 bg-white/5 px-5 py-2 text-xs font-bold text-[#e2b6ff] transition hover:bg-white/10"
                    >
                      ارسال پیام جدید
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                      <Sparkles className="h-4 w-4 text-[#d7b8ff]" />
                      فرم ارتباط مستقیم و عضویت در لیست انتظار
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#cfc6d8]">
                          نام و نام خانوادگی
                        </label>
                        <input
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="مثلاً: محمد رضایی"
                          className="veloa-input w-full rounded-xl px-4 py-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#cfc6d8]">
                          شماره موبایل یا آیدی تلگرام / ایمیل
                        </label>
                        <input
                          required
                          value={contact}
                          onChange={(e) => setContact(e.target.value)}
                          placeholder="0912... یا @username"
                          dir="ltr"
                          className="veloa-input w-full rounded-xl px-4 py-3 text-left text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#cfc6d8]">
                        موضوع پیام
                      </label>
                      <select
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="veloa-input w-full rounded-xl px-4 py-3 text-sm"
                      >
                        <option value="پشتیبانی ایجنت پریپلی">
                          پشتیبانی ایجنت پریپلی (Preply)
                        </option>
                        <option value="لیست انتظار ایجنت آپ‌ورک">
                          عضویت در لیست انتظار ایجنت Upwork
                        </option>
                        <option value="لیست انتظار ایجنت فریلنسر">
                          عضویت در لیست انتظار ایجنت Freelancer
                        </option>
                        <option value="لیست انتظار ایجنت فایور">
                          عضویت در لیست انتظار ایجنت Fiverr
                        </option>
                        <option value="همکاری و پلن سازمانی">
                          درخواست دمو و همکاری آژانسی / سازمانی
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#cfc6d8]">
                        شرح پیام یا نیاز شما
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="بگویید در کدام پلتفرم فعالیت می‌کنید و چطور می‌توانیم کمکتان کنیم..."
                        className="veloa-input w-full rounded-xl px-4 py-3 text-sm leading-6"
                      />
                    </div>

                    <button
                      type="submit"
                      className="veloa-btn-glow inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold"
                    >
                      ارسال پیام به تیم ولوآ
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
