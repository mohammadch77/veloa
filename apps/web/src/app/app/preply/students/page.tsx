"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  MessageSquare,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { PreplyAppNav } from "@/components/preply/PreplyAppNav";
import {
  createPreplyStudent,
  draftPreplyChat,
  generatePostTrialFollowup,
  generateTrialBlueprint,
  listPreplyStudents,
  type ChatDraftResponse,
  type PostTrialFollowupOut,
  type StudentOut,
  type TrialBlueprintOut,
} from "@/lib/api";

export default function PreplyStudentsPage() {
  // Chat Drafter State (Module 2)
  const [studentNameChat, setStudentNameChat] = useState("Lukas");
  const [incomingMsg, setIncomingMsg] = useState("");
  const [chatRes, setChatRes] = useState<ChatDraftResponse | null>(null);
  const [chatLoading, setChatLoading] = useState(false);

  // CRM & Trial Studio State (Module 3)
  const [students, setStudents] = useState<StudentOut[]>([]);
  const [newName, setNewName] = useState("");
  const [newGoal, setNewGoal] = useState("");
  const [newLevel, setNewLevel] = useState("B1");
  const [blueprint, setBlueprint] = useState<TrialBlueprintOut | null>(null);
  const [tutorNotes, setTutorNotes] = useState("");
  const [followup, setFollowup] = useState<PostTrialFollowupOut | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listPreplyStudents()
      .then(setStudents)
      .catch(() => {
        // User may not be logged in yet
      });
  }, []);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignore clipboard error
    }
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
      setError(err instanceof Error ? err.message : "ابتدا از بخش پروفایل وارد حساب شوید.");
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
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ثبت شاگرد");
    }
  };

  const handleBuildBlueprint = async (studentId: string, duration: number) => {
    setError(null);
    try {
      const bp = await generateTrialBlueprint(studentId, duration);
      setBlueprint(bp);
      setFollowup(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در تولید سناریوی Trial");
    }
  };

  const handleGenerateFollowup = async () => {
    if (!blueprint || !tutorNotes.trim()) return;
    setError(null);
    try {
      const res = await generatePostTrialFollowup(blueprint.lesson_id, tutorNotes);
      setFollowup(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ساخت برنامه مطالعاتی");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <PreplyAppNav active="students" />

        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Module 2: Policy-Safe Chat Reply Drafter */}
          <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-emerald-600" />
                <h2 className="text-base font-extrabold text-slate-900">
                  پاسخ‌ساز ایمن چت Preply (ماژول ۲)
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                سپر قوانین فعال
              </span>
            </div>

            <form onSubmit={handleDraftChat} className="mt-4 space-y-3">
              <input
                type="text"
                value={studentNameChat}
                onChange={(e) => setStudentNameChat(e.target.value)}
                placeholder="نام شاگرد (اختیاری)"
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
              <textarea
                rows={3}
                dir="auto"
                value={incomingMsg}
                onChange={(e) => setIncomingMsg(e.target.value)}
                placeholder="پیام شاگرد در چت Preply را اینجا پیست کنید..."
                className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={chatLoading}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-extrabold text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {chatLoading ? "در حال ساخت ۳ پاسخ ایمن..." : "تولید ۳ گزینه پاسخ ایمن"}
              </button>
            </form>

            {chatRes && (
              <div className="mt-5 space-y-3">
                {chatRes.policy_warnings.map((w) => (
                  <div
                    key={w}
                    className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-800"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{w}</span>
                  </div>
                ))}
                {chatRes.replies.map((opt, i) => (
                  <div key={opt.label} className="rounded-xl border border-emerald-100 bg-slate-50 p-3.5">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-emerald-900">{opt.label}</span>
                      <button
                        type="button"
                        onClick={() => copyText(`reply-${i}`, opt.text)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                      >
                        {copiedKey === `reply-${i}` ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        {copiedKey === `reply-${i}` ? "کپی شد" : "کپی ۱ کلیک"}
                      </button>
                    </div>
                    <p className="target-lang-block text-xs leading-6 text-slate-700">{opt.text}</p>
                  </div>
                ))}
                <div className="text-center text-[11px] font-bold text-slate-500">
                  سهمیه پاسخ باقی‌مانده: <span className="tabular-nums text-emerald-700">{chatRes.quota_remaining}</span>
                </div>
              </div>
            )}
          </section>

          {/* Module 3: Student CRM & Trial Blueprint */}
          <section className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-amber-600" />
              <h2 className="text-base font-extrabold text-slate-900">
                مدیریت شاگردان و سناریوی Trial (ماژول ۳)
              </h2>
            </div>

            <form onSubmit={handleAddStudent} className="mt-4 grid gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="نام شاگرد"
                className="h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
              <input
                type="text"
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                placeholder="هدف (مثلاً IELTS / مصاحبه)"
                className="h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
              <div className="flex gap-2">
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value)}
                  className="h-10 w-20 rounded-xl border border-slate-300 bg-white px-2 text-xs font-bold"
                >
                  {["A1", "A2", "B1", "B2", "C1"].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-xl bg-amber-600 px-3 text-xs font-extrabold text-white hover:bg-amber-700"
                >
                  <Plus className="h-4 w-4" />
                  ثبت
                </button>
              </div>
            </form>

            <div className="mt-4 space-y-2.5">
              {students.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
                  هنوز شاگردی ثبت نشده است؛ اولین شاگرد را اضافه کنید تا نقشه جلسه Trial برایش ساخته شود.
                </div>
              ) : (
                students.map((st) => (
                  <div
                    key={st.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
                  >
                    <div>
                      <div className="text-sm font-extrabold text-slate-900">
                        {st.display_name}{" "}
                        <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
                          {st.cefr_level}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">{st.goal_summary || "هدف عمومی"}</div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleBuildBlueprint(st.id, 25)}
                        className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700"
                      >
                        سناریو ۲۵ دقیقه
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBuildBlueprint(st.id, 50)}
                        className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-50"
                      >
                        ۵۰ دقیقه
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Trial Blueprint + 24h Post-Trial Follow-up Output */}
        {blueprint && (
          <section className="mt-6 rounded-2xl border-2 border-indigo-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2 text-base font-extrabold text-indigo-950">
              <BookOpen className="h-5 w-5 text-indigo-600" />
              نقشه جلسه Trial ({blueprint.duration_minutes} دقیقه‌ای)
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {blueprint.blocks.map((b) => (
                <div key={b.minute_range} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <span className="tabular-nums rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-extrabold text-indigo-800">
                    {b.minute_range}
                  </span>
                  <h4 className="mt-2 text-sm font-extrabold text-slate-900">{b.title}</h4>
                  <ul className="mt-2 space-y-1 text-xs leading-5 text-slate-600">
                    {b.script_prompts.map((p) => (
                      <li key={p}>• {p}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* 24h Follow-up Generator */}
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
              <div className="text-xs font-extrabold text-amber-950">
                تولید فوری برنامه مطالعاتی و پیام پیگیری ۲۴ ساعته بعد از کلاس
              </div>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={tutorNotes}
                  onChange={(e) => setTutorNotes(e.target.value)}
                  placeholder="یادداشت کوتاه بعد از کلاس (مثلاً: دایره لغت خوب بود، روی زمان گذشته و اعتمادبه‌نفس کار کنیم)"
                  className="h-10 flex-1 rounded-xl border border-amber-300 bg-white px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={handleGenerateFollowup}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-5 text-xs font-extrabold text-white hover:bg-amber-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  ساخت پیام پیگیری
                </button>
              </div>

              {followup && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-white p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-extrabold text-emerald-800">
                      ✔ پیام پیگیری ۲۴ ساعته تاییدشده (آماده ارسال در چت Preply)
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText("followup", followup.followup_message)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white"
                    >
                      {copiedKey === "followup" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedKey === "followup" ? "کپی شد" : "کپی پیام"}
                    </button>
                  </div>
                  <pre className="target-lang-block whitespace-pre-wrap text-xs leading-6 text-slate-700">
                    {followup.followup_message}
                  </pre>
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
