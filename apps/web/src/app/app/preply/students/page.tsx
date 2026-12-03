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
  const [studentNameChat, setStudentNameChat] = useState("Lukas");
  const [incomingMsg, setIncomingMsg] = useState("");
  const [chatRes, setChatRes] = useState<ChatDraftResponse | null>(null);
  const [chatLoading, setChatLoading] = useState(false);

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
    listPreplyStudents().then(setStudents).catch(() => {});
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
    <div className="min-h-screen bg-[#08060c] pb-28 text-[#f9f7fa]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <PreplyAppNav active="students" />

        {error && (
          <div className="mb-5 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Module 2: Safe Chat Drafter */}
          <section className="veloa-card rounded-[26px] p-5 sm:p-6">
            <div className="flex items-center justify-between">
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
                placeholder="نام شاگرد (اختیاری)"
                className="veloa-input h-10 w-full rounded-xl px-3 text-sm"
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
                {chatLoading ? "در حال ساخت ۳ پاسخ ایمن..." : "تولید ۳ گزینه پاسخ ایمن"}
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
                  <div key={opt.label} className="rounded-2xl border border-emerald-400/20 bg-[#0b0813]/90 p-3.5">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-emerald-300">{opt.label}</span>
                      <button
                        type="button"
                        onClick={() => copyText(`reply-${i}`, opt.text)}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                      >
                        {copiedKey === `reply-${i}` ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        {copiedKey === `reply-${i}` ? "کپی شد" : "کپی ۱ کلیک"}
                      </button>
                    </div>
                    <p className="target-lang-block text-xs leading-6 text-[#e2d9ec]">{opt.text}</p>
                  </div>
                ))}
                <div className="text-center text-[11px] font-bold text-[#aea4b4]">
                  سهمیه پاسخ باقی‌مانده: <span className="tabular-nums text-emerald-300">{chatRes.quota_remaining}</span>
                </div>
              </div>
            )}
          </section>

          {/* Module 3: Student CRM */}
          <section className="veloa-card rounded-[26px] p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-amber-400" />
              <h2 className="text-base font-extrabold text-white">
                مدیریت شاگردان و سناریوی Trial (ماژول ۳)
              </h2>
            </div>

            <form onSubmit={handleAddStudent} className="mt-4 grid gap-2.5 sm:grid-cols-3">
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
                placeholder="هدف (IELTS / مصاحبه)"
                className="veloa-input h-10 rounded-xl px-3 text-sm"
              />
              <div className="flex gap-2">
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value)}
                  className="veloa-input h-10 w-20 rounded-xl px-2 text-xs font-bold"
                >
                  {["A1", "A2", "B1", "B2", "C1"].map((lvl) => (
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
                  هنوز شاگردی ثبت نشده است؛ اولین شاگرد را اضافه کنید تا نقشه جلسه Trial برایش ساخته شود.
                </div>
              ) : (
                students.map((st) => (
                  <div
                    key={st.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-purple-300/15 bg-[#0b0813]/85 p-3.5"
                  >
                    <div>
                      <div className="text-sm font-extrabold text-white">
                        {st.display_name}{" "}
                        <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                          {st.cefr_level}
                        </span>
                      </div>
                      <div className="text-xs text-[#aea4b4]">{st.goal_summary || "هدف عمومی"}</div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleBuildBlueprint(st.id, 25)}
                        className="veloa-btn-glow rounded-full px-3 py-1.5 text-[11px] font-bold text-white"
                      >
                        سناریو ۲۵ دقیقه
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBuildBlueprint(st.id, 50)}
                        className="rounded-full border border-purple-400/35 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-[#e2b6ff] hover:bg-purple-500/20"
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

        {/* Trial Blueprint & 24h Follow-up */}
        {blueprint && (
          <section className="veloa-beam-border veloa-card mt-6 rounded-[26px] p-5 sm:p-6">
            <div className="flex items-center gap-2 text-base font-extrabold text-white">
              <BookOpen className="h-5 w-5 text-[#d7b8ff]" />
              نقشه جلسه Trial ({blueprint.duration_minutes} دقیقه‌ای)
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {blueprint.blocks.map((b) => (
                <div key={b.minute_range} className="rounded-2xl border border-purple-300/15 bg-[#0b0813]/90 p-4">
                  <span className="tabular-nums rounded-full border border-purple-400/30 bg-purple-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-[#e2b6ff]">
                    {b.minute_range}
                  </span>
                  <h4 className="mt-2.5 text-sm font-extrabold text-white">{b.title}</h4>
                  <ul className="mt-2 space-y-1 text-xs leading-5 text-[#d2cbd8]">
                    {b.script_prompts.map((p) => (
                      <li key={p}>• {p}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4">
              <div className="text-xs font-extrabold text-amber-200">
                تولید فوری برنامه مطالعاتی و پیام پیگیری ۲۴ ساعته بعد از کلاس
              </div>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={tutorNotes}
                  onChange={(e) => setTutorNotes(e.target.value)}
                  placeholder="یادداشت کوتاه بعد از کلاس..."
                  className="veloa-input h-10 flex-1 rounded-xl px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={handleGenerateFollowup}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-amber-500 px-5 text-xs font-extrabold text-slate-950 hover:bg-amber-400"
                >
                  <Send className="h-3.5 w-3.5" />
                  ساخت پیام پیگیری
                </button>
              </div>

              {followup && (
                <div className="mt-4 rounded-2xl border border-emerald-400/30 bg-[#0b0813] p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-extrabold text-emerald-300">
                      ✔ پیام پیگیری ۲۴ ساعته تاییدشده (آماده ارسال در چت Preply)
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText("followup", followup.followup_message)}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white"
                    >
                      {copiedKey === "followup" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedKey === "followup" ? "کپی شد" : "کپی پیام"}
                    </button>
                  </div>
                  <pre className="target-lang-block whitespace-pre-wrap text-xs leading-6 text-[#e2d9ec]">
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
