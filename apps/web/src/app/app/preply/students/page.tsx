"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  Clock,
  Copy,
  GraduationCap,
  MessageSquare,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { PreplyAppNav } from "@/components/preply/PreplyAppNav";
import {
  createPreplyStudent,
  draftPreplyChat,
  generatePostTrialFollowup,
  generateTrialBlueprint,
  getPreplyOnboarding,
  listPreplyStudents,
  type ChatDraftResponse,
  type PostTrialFollowupOut,
  type StudentOut,
  type TrialBlueprintOut,
} from "@/lib/api";

const BLOCK_TYPE_STYLES: Record<
  string,
  { badge: string; cardCls: string; pillCls: string }
> = {
  actual_lesson: {
    badge: "⭐ تدریس عملی واقعی",
    cardCls:
      "border-emerald-400/45 bg-gradient-to-b from-emerald-950/40 via-[#0b1111] to-[#0b0813] shadow-[0_0_28px_rgba(16,185,129,0.12)]",
    pillCls: "border-emerald-400/40 bg-emerald-500/20 text-emerald-200",
  },
  tutor_method: {
    badge: "معرفی شما و روش تدریس",
    cardCls: "border-purple-400/35 bg-[#120b20]/90",
    pillCls: "border-purple-400/35 bg-purple-500/20 text-[#e2b6ff]",
  },
  feedback_close: {
    badge: "نقشه راه و پیشنهاد اشتراک",
    cardCls: "border-amber-400/30 bg-[#14100b]/85",
    pillCls: "border-amber-400/35 bg-amber-500/20 text-amber-200",
  },
  discovery: {
    badge: "معارفه و نیازسنجی",
    cardCls: "border-purple-300/15 bg-[#0b0813]/90",
    pillCls: "border-sky-400/30 bg-sky-500/15 text-sky-200",
  },
};

export default function PreplyStudentsPage() {
  const intakeRef = useRef<HTMLDivElement>(null);
  const blueprintRef = useRef<HTMLDivElement>(null);

  // Module 2 state
  const [studentNameChat, setStudentNameChat] = useState("");
  const [incomingMsg, setIncomingMsg] = useState("");
  const [chatRes, setChatRes] = useState<ChatDraftResponse | null>(null);
  const [chatLoading, setChatLoading] = useState(false);

  // Module 3: Students CRM state
  const [students, setStudents] = useState<StudentOut[]>([]);
  const [newName, setNewName] = useState("");
  const [newGoal, setNewGoal] = useState("");
  const [newLevel, setNewLevel] = useState("B1");

  // Module 3: Specialized Pre-Trial Tutor Intake state (pre-filled from Module 1!)
  const [selectedStudent, setSelectedStudent] = useState<StudentOut | null>(null);
  const [trialDuration, setTrialDuration] = useState<25 | 50>(25);
  const [tutorIntro, setTutorIntro] = useState("");
  const [teachingMethod, setTeachingMethod] = useState("");
  const [materialsBooks, setMaterialsBooks] = useState("");
  const [miniLessonTopic, setMiniLessonTopic] = useState("");
  const [studentBgNotes, setStudentBgNotes] = useState("");
  const [subOfferPlan, setSubOfferPlan] = useState("۲ جلسه در هفته");
  const [blueprintLoading, setBlueprintLoading] = useState(false);

  const [blueprint, setBlueprint] = useState<TrialBlueprintOut | null>(null);
  const [tutorNotes, setTutorNotes] = useState("");
  const [followupLoading, setFollowupLoading] = useState(false);
  const [followup, setFollowup] = useState<PostTrialFollowupOut | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listPreplyStudents().then(setStudents).catch(() => {});
    // Auto-hydrate tutor's own background & methodology from saved Module 1 profile
    getPreplyOnboarding()
      .then((saved) => {
        if (!saved) return;
        const certs =
          Array.isArray(saved.certifications) && saved.certifications.length > 0
            ? ` | مدارک: ${saved.certifications.join("، ")}`
            : "";
        const introCombined = `${saved.experience_summary || ""}${certs}`.trim();
        if (introCombined) setTutorIntro(introCombined);
        if (saved.teaching_methodology) {
          setTeachingMethod(saved.teaching_methodology);
        }
      })
      .catch(() => {});
  }, []);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {}
  };

  const handleDraftChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incomingMsg.trim()) return;
    setError(null);
    setChatLoading(true);
    try {
      const res = await draftPreplyChat({
        student_message: incomingMsg,
        student_name: studentNameChat || undefined,
      });
      setChatRes(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ابتدا وارد حساب کاربری خود شوید."
      );
    } finally {
      setChatLoading(false);
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setError(null);
    try {
      const created = await createPreplyStudent({
        display_name: newName,
        goal_summary: newGoal,
        cefr_level: newLevel,
      });
      setStudents((prev) => [created, ...prev]);
      setNewName("");
      setNewGoal("");
      setSelectedStudent(created);
      setTrialDuration(25);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ثبت شاگرد");
    }
  };

  const openTrialBriefing = (student: StudentOut, duration: 25 | 50) => {
    setSelectedStudent(student);
    setTrialDuration(duration);
    setError(null);
    setTimeout(() => {
      intakeRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  const handleBuildBlueprint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    setError(null);
    setBlueprintLoading(true);
    try {
      const bp = await generateTrialBlueprint({
        student_id: selectedStudent.id,
        duration_minutes: trialDuration,
        tutor_intro_style: tutorIntro,
        teaching_methodology: teachingMethod,
        materials_and_books: materialsBooks,
        mini_lesson_topic: miniLessonTopic,
        student_background_notes: studentBgNotes,
        subscription_offer_plan: subOfferPlan,
      });
      setBlueprint(bp);
      setFollowup(null);
      setTimeout(() => {
        blueprintRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "خطا در تولید سناریوی Trial"
      );
    } finally {
      setBlueprintLoading(false);
    }
  };

  const handleGenerateFollowup = async () => {
    if (!blueprint || !tutorNotes.trim()) return;
    setError(null);
    setFollowupLoading(true);
    try {
      const res = await generatePostTrialFollowup(
        blueprint.lesson_id,
        tutorNotes
      );
      setFollowup(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "خطا در ساخت برنامه مطالعاتی"
      );
    } finally {
      setFollowupLoading(false);
    }
  };

  const copyFullBlueprint = () => {
    if (!blueprint) return;
    const text = blueprint.blocks
      .map(
        (b) =>
          `[${b.minute_range}] ${b.title}\n${b.script_prompts
            .map((p) => `- ${p}`)
            .join("\n")}\nهدف: ${b.goal}`
      )
      .join("\n\n");
    copyText("full-blueprint", text);
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#08060c] pb-28 text-[#f9f7fa]">
      <Navbar />
      <PreplyAppNav active="students" />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {error && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Module 2: Safe Chat Drafter */}
          <section className="veloa-card rounded-[26px] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-emerald-400" />
                <h2 className="text-base font-extrabold text-white">
                  پاسخ‌ساز ایمن چت Preply (ماژول ۲)
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                سپر قوانین فعال
              </span>
            </div>

            <form onSubmit={handleDraftChat} className="mt-4 space-y-3">
              <input
                type="text"
                value={studentNameChat}
                onChange={(e) => setStudentNameChat(e.target.value)}
                placeholder="نام شاگرد (اختیاری — مثلاً Albert)"
                className="veloa-input h-11 w-full rounded-xl px-3 text-sm"
              />
              <textarea
                rows={3}
                dir="auto"
                value={incomingMsg}
                onChange={(e) => setIncomingMsg(e.target.value)}
                placeholder="پیام شاگرد در چت Preply را اینجا پیست کنید..."
                className="veloa-input w-full rounded-xl p-3 text-sm"
              />
              <button
                type="submit"
                disabled={chatLoading}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 text-sm font-extrabold text-white shadow-[0_6px_22px_rgba(16,185,129,0.35)] transition hover:brightness-110 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {chatLoading
                  ? "در حال ساخت ۳ پاسخ ایمن..."
                  : "تولید ۳ گزینه پاسخ ایمن"}
              </button>
            </form>

            {chatRes && (
              <div className="mt-5 space-y-3">
                {chatRes.policy_warnings.map((w) => (
                  <div
                    key={w}
                    className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-500/15 p-3 text-xs font-bold text-amber-200"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{w}</span>
                  </div>
                ))}
                {chatRes.replies.map((opt, i) => (
                  <div
                    key={`${opt.label}-${i}`}
                    className="rounded-2xl border border-emerald-400/20 bg-[#0b0813]/90 p-3.5"
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-emerald-300">
                        {opt.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(`reply-${i}`, opt.text)}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                      >
                        {copiedKey === `reply-${i}` ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        {copiedKey === `reply-${i}` ? "کپی شد" : "کپی ۱ کلیک"}
                      </button>
                    </div>
                    <p className="target-lang-block text-xs leading-6 text-[#e2d9ec]">
                      {opt.text}
                    </p>
                  </div>
                ))}
                <div className="text-center text-[11px] font-bold text-[#aea4b4]">
                  مدل استفاده‌شده:{" "}
                  <span dir="ltr" className="font-mono text-[#e2b6ff]">
                    {chatRes.model_used}
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* Module 3: Student CRM & Duration Selector */}
          <section className="veloa-card rounded-[26px] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-amber-400" />
                <h2 className="text-base font-extrabold text-white">
                  مدیریت شاگردان و سناریوی Trial (ماژول ۳)
                </h2>
              </div>
              <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#e2b6ff]">
                ۲۵ و ۵۰ دقیقه‌ای
              </span>
            </div>

            <form
              onSubmit={handleAddStudent}
              className="mt-4 grid gap-2.5 sm:grid-cols-3"
            >
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="نام شاگرد"
                className="veloa-input h-10 rounded-xl px-3 text-sm"
              />
              <input
                type="text"
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                placeholder="هدف (DELF / IELTS / مکالمه)"
                className="veloa-input h-10 rounded-xl px-3 text-sm"
              />
              <div className="flex gap-2">
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value)}
                  className="veloa-input h-10 w-20 rounded-xl px-2 text-xs font-bold"
                >
                  {["A1", "A2", "B1", "B2", "C1", "C2"].map((lvl) => (
                    <option key={lvl} value={lvl} className="bg-[#15101d]">
                      {lvl}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-xl bg-amber-500 px-3 text-xs font-extrabold text-slate-950 hover:bg-amber-400"
                >
                  <Plus className="h-4 w-4" />
                  ثبت
                </button>
              </div>
            </form>

            <div className="mt-4 space-y-2.5">
              {students.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-purple-300/20 bg-[#0b0813]/60 p-5 text-center text-xs text-[#9e93a8]">
                  هنوز شاگردی ثبت نشده است؛ اولین شاگرد را اضافه کنید تا بسته به
                  انتخاب شاگرد (۲۵ یا ۵۰ دقیقه) سناریوی اختصاصی جلسه Trial را
                  بسازید.
                </div>
              ) : (
                students.map((st) => {
                  const isSelected = selectedStudent?.id === st.id;
                  return (
                    <div
                      key={st.id}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3.5 transition ${
                        isSelected
                          ? "border-purple-400/55 bg-purple-500/12"
                          : "border-purple-300/15 bg-[#0b0813]/85"
                      }`}
                    >
                      <div>
                        <div className="text-sm font-extrabold text-white">
                          {st.display_name}{" "}
                          <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                            {st.cefr_level}
                          </span>
                        </div>
                        <div className="text-xs text-[#aea4b4]">
                          {st.goal_summary || "هدف عمومی"}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => openTrialBriefing(st, 25)}
                          className="veloa-btn-glow rounded-full px-3 py-1.5 text-[11px] font-bold text-white"
                        >
                          سناریو ۲۵ دقیقه (۷+ دقیقه درس)
                        </button>
                        <button
                          type="button"
                          onClick={() => openTrialBriefing(st, 50)}
                          className="rounded-full border border-purple-400/35 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-[#e2b6ff] hover:bg-purple-500/20"
                        >
                          ۵۰ دقیقه (۱۵+ دقیقه درس)
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* ================================================================ */}
        {/* SPECIALIZED PRE-TRIAL TUTOR INTAKE STUDIO                        */}
        {/* ================================================================ */}
        {selectedStudent && (
          <section
            ref={intakeRef}
            className="veloa-card rounded-[26px] border border-purple-400/35 p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-purple-400/35 bg-purple-500/15 text-[#e2b6ff]">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    طراحی سناریوی اختصاصی جلسه Trial برای{" "}
                    <span className="text-[#e2b6ff]">
                      {selectedStudent.display_name}
                    </span>{" "}
                    ({selectedStudent.cefr_level})
                  </h3>
                  <p className="mt-0.5 text-xs text-[#9e93a8]">
                    اطلاعات شخصی، روش تدریس و منابع خودتان را بررسی یا تکمیل
                    کنید تا کل سناریو دقیقاً بر اساس سبک تدریس خود شما ساخته شود.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#b7aac6] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleBuildBlueprint} className="mt-5 space-y-4">
              {/* Trial Duration Toggle (Chosen by Student on Preply) */}
              <div className="rounded-2xl border border-emerald-400/25 bg-[#0b0f12] p-4">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                    <Clock className="h-4 w-4 text-emerald-400" />
                    مدت زمان جلسه Trial که شاگرد در Preply رزرو کرده:
                  </span>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                    {trialDuration === 25
                      ? "تضمین حداقل ۷ دقیقه تدریس عملی واقعی"
                      : "تضمین حداقل ۱۵ دقیقه تدریس عملی واقعی"}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setTrialDuration(25)}
                    className={`rounded-xl border p-3 text-right transition ${
                      trialDuration === 25
                        ? "border-purple-400/60 bg-purple-500/20 text-white shadow-[0_0_20px_rgba(168,85,247,0.2)]"
                        : "border-white/[0.08] bg-white/[0.03] text-[#9e93a8] hover:text-white"
                    }`}
                  >
                    <div className="text-xs font-black">
                      جلسه ۲۵ دقیقه‌ای (استاندارد کوتاه)
                    </div>
                    <div className="mt-1 text-[11px] opacity-85">
                      حداقل ۷–۸ دقیقه مینی‌درس عملی + ۱۷ دقیقه معارفه، روش تدریس
                      شما و پیشنهاد اشتراک
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrialDuration(50)}
                    className={`rounded-xl border p-3 text-right transition ${
                      trialDuration === 50
                        ? "border-purple-400/60 bg-purple-500/20 text-white shadow-[0_0_20px_rgba(168,85,247,0.2)]"
                        : "border-white/[0.08] bg-white/[0.03] text-[#9e93a8] hover:text-white"
                    }`}
                  >
                    <div className="text-xs font-black">
                      جلسه ۵۰ دقیقه‌ای (کامل و عمیق)
                    </div>
                    <div className="mt-1 text-[11px] opacity-85">
                      حداقل ۱۵–۱۸ دقیقه تدریس عملی واقعی + ۳۲ دقیقه معارفه عمیق،
                      روش تدریس شما، تعیین سطح و بستن اشتراک
                    </div>
                  </button>
                </div>
              </div>

              {/* Tutor Personal Info & Methodology Inputs (Auto-filled from Module 1) */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                    معرفی شخصی شما، تحصیلات و سابقه (برای گفتن در جلسه)
                  </label>
                  <textarea
                    rows={3}
                    value={tutorIntro}
                    onChange={(e) => setTutorIntro(e.target.value)}
                    placeholder="مثلاً: کارشناسی ارشد ادبیات فرانسه، ۲ سال سابقه تدریس با لهجه بین‌المللی..."
                    className="veloa-input w-full rounded-xl p-3 text-xs leading-6"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                    روش تدریس اختصاصی شما در کلاس‌ها
                  </label>
                  <textarea
                    rows={3}
                    value={teachingMethod}
                    onChange={(e) => setTeachingMethod(e.target.value)}
                    placeholder="مثلاً: روش پویا و تعاملی، ترکیب کتاب‌های معتبر + فایل‌های شخصی + ویدیو و رول‌پلی..."
                    className="veloa-input w-full rounded-xl p-3 text-xs leading-6"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                    کتاب‌ها و منابع کلاسی شما
                  </label>
                  <input
                    type="text"
                    value={materialsBooks}
                    onChange={(e) => setMaterialsBooks(e.target.value)}
                    placeholder="مثلاً: Édito, Alter Ego، فایل‌های PDF شخصی"
                    className="veloa-input h-11 w-full rounded-xl px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                    موضوع دلخواه بخش درس عملی (اختیاری)
                  </label>
                  <input
                    type="text"
                    value={miniLessonTopic}
                    onChange={(e) => setMiniLessonTopic(e.target.value)}
                    placeholder="خالی بگذارید تا AI بهترین موضوع را انتخاب کند"
                    className="veloa-input h-11 w-full rounded-xl px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                    پیشنهاد اشتراک پایان جلسه
                  </label>
                  <select
                    value={subOfferPlan}
                    onChange={(e) => setSubOfferPlan(e.target.value)}
                    className="veloa-input h-11 w-full rounded-xl px-3 text-xs"
                  >
                    <option value="۲ جلسه در هفته (پیشنهادی)">
                      ۲ جلسه در هفته (پیشنهادی)
                    </option>
                    <option value="۳ جلسه در هفته (فشرده آزمون/مهاجرت)">
                      ۳ جلسه در هفته (فشرده آزمون/مهاجرت)
                    </option>
                    <option value="۱ جلسه در هفته (مکالمه مستمر)">
                      ۱ جلسه در هفته (مکالمه مستمر)
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#d2cbd8]">
                  نکات یا دغدغه‌های شاگرد که از چت قبلی می‌دانید (اختیاری)
                </label>
                <input
                  type="text"
                  value={studentBgNotes}
                  onChange={(e) => setStudentBgNotes(e.target.value)}
                  placeholder="مثلاً: برای آزمون DELF A1 آماده می‌شود، ۶ ماه فرصت دارد، از مکالمه استرس دارد..."
                  className="veloa-input h-11 w-full rounded-xl px-3 text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="submit"
                  disabled={blueprintLoading}
                  className="veloa-btn-glow inline-flex h-11 items-center justify-center gap-2 rounded-2xl px-6 text-xs font-extrabold text-white disabled:opacity-60 sm:text-sm"
                >
                  <Sparkles className="h-4 w-4" />
                  {blueprintLoading
                    ? `در حال طراحی سناریوی دقیق ${trialDuration} دقیقه‌ای...`
                    : `تولید سناریوی اختصاصی ${trialDuration} دقیقه‌ای (${
                        trialDuration === 25 ? "حداقل ۷ دقیقه درس" : "حداقل ۱۵ دقیقه درس"
                      })`}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* ================================================================ */}
        {/* GENERATED TRIAL BLUEPRINT & 24H FOLLOW-UP                        */}
        {/* ================================================================ */}
        {blueprint && (
          <section
            ref={blueprintRef}
            className="veloa-beam-border veloa-card rounded-[26px] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <BookOpen className="h-5 w-5 text-[#d7b8ff]" />
                <h3 className="text-base font-black text-white">
                  سناریوی دقیق جلسه Trial ({blueprint.duration_minutes} دقیقه‌ای)
                </h3>
                <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-0.5 text-[11px] font-extrabold text-emerald-300">
                  ⭐ {blueprint.lesson_minutes_allocated || (blueprint.duration_minutes === 50 ? 18 : 8)} دقیقه تدریس عملی واقعی
                </span>
                <span
                  dir="ltr"
                  className="rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-[#d7b8ff]"
                >
                  {blueprint.model_used}
                </span>
              </div>

              <button
                type="button"
                onClick={copyFullBlueprint}
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-500/15 px-3.5 py-1.5 text-xs font-extrabold text-[#e2b6ff] hover:bg-purple-500/25"
              >
                {copiedKey === "full-blueprint" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === "full-blueprint" ? "کپی شد" : "کپی کل سناریو"}
              </button>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {blueprint.blocks.map((b, idx) => {
                const meta =
                  BLOCK_TYPE_STYLES[b.block_type || "discovery"] ||
                  BLOCK_TYPE_STYLES.discovery;
                return (
                  <div
                    key={`${b.minute_range}-${idx}`}
                    className={`rounded-2xl border p-4 ${meta.cardCls} ${
                      b.block_type === "actual_lesson" ? "md:col-span-2" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`tabular-nums rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${meta.pillCls}`}
                      >
                        {b.minute_range}
                        {b.duration_minutes ? ` (${b.duration_minutes} دقیقه)` : ""}
                      </span>
                      <span className="text-[10px] font-extrabold text-[#c7bdd2]">
                        {meta.badge}
                      </span>
                    </div>
                    <h4 className="mt-2.5 text-sm font-black text-white">
                      {b.title}
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-xs leading-6 text-[#e2d9ec]">
                      {b.script_prompts.map((p, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d7b8ff]" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                    {b.goal && (
                      <div className="mt-3 rounded-xl border border-white/[0.06] bg-black/25 px-3 py-2 text-[11px] font-bold text-[#b7aac6]">
                        هدف این بخش: {b.goal}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {blueprint.conversion_tip && (
              <div className="mt-4 rounded-2xl border border-purple-400/25 bg-purple-500/10 px-4 py-3 text-xs leading-6 text-[#e2d9ec]">
                <strong className="text-[#e2b6ff]">نکته طلایی تبدیل: </strong>
                {blueprint.conversion_tip}
              </div>
            )}

            {/* 24h Post-Trial Follow-up Builder */}
            <div className="mt-6 rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4">
              <div className="text-xs font-extrabold text-amber-200">
                تولید فوری برنامه مطالعاتی و پیام پیگیری ۲۴ ساعته بعد از کلاس
              </div>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={tutorNotes}
                  onChange={(e) => setTutorNotes(e.target.value)}
                  placeholder="یادداشت کوتاه از نقاط قوت و ضعف شاگرد در جلسه امروز..."
                  className="veloa-input h-10 flex-1 rounded-xl px-3 text-sm"
                />
                <button
                  type="button"
                  disabled={followupLoading}
                  onClick={handleGenerateFollowup}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-amber-500 px-5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  {followupLoading ? "در حال ساخت..." : "ساخت پیام پیگیری"}
                </button>
              </div>

              {followup && (
                <div className="mt-4 space-y-3 rounded-2xl border border-emerald-400/30 bg-[#0b0813] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-emerald-300">
                      ✔ پیام پیگیری ۲۴ ساعته تاییدشده (آماده ارسال در چت Preply)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyText("followup", followup.followup_message)
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white"
                    >
                      {copiedKey === "followup" ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedKey === "followup" ? "کپی شد" : "کپی پیام"}
                    </button>
                  </div>
                  <pre className="target-lang-block whitespace-pre-wrap text-xs leading-6 text-[#e2d9ec]">
                    {followup.followup_message}
                  </pre>
                  {followup.homework_plan && (
                    <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 text-xs text-[#d2cbd8]">
                      <strong className="text-amber-300">تکلیف پیشنهادی: </strong>
                      {followup.homework_plan}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
