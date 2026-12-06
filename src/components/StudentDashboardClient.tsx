"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileCheck2,
  GraduationCap,
  MessageSquareText,
  XCircle,
} from "lucide-react";
import { StudyMaterialHub } from "./StudyMaterialHub";
import type { PaperSubmission, QuizAttempt, SafeUser } from "@/lib/types";

interface EnrichedEvaluation {
  questionId: string;
  studentAnswer: string;
  isCorrect: boolean;
  marksAwarded: number;
  maxMarks: number;
  questionPrompt?: string;
  questionType?: string;
  teacherRightAnswer?: string;
  teacherExplanation?: string;
}

interface StudentAttemptView extends Omit<QuizAttempt, "evaluations"> {
  evaluations: EnrichedEvaluation[];
}

export function StudentDashboardClient({ user }: { user: SafeUser }) {
  const [activeTab, setActiveTab] = useState<
    "materials" | "results" | "papers"
  >("materials");
  const [attempts, setAttempts] = useState<StudentAttemptView[]>([]);
  const [paperSubmissions, setPaperSubmissions] = useState<PaperSubmission[]>([]);
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(null);
  const [loadingResults, setLoadingResults] = useState(true);

  const loadStudentProgress = useCallback(async () => {
    try {
      const [aRes, pRes] = await Promise.all([
        fetch("/api/attempts"),
        fetch("/api/paper-submissions"),
      ]);
      const [aData, pData] = await Promise.all([aRes.json(), pRes.json()]);
      const list = (aData.attempts || []) as StudentAttemptView[];
      setAttempts(list);
      setPaperSubmissions(pData.submissions || []);
      setExpandedAttemptId((prev) => prev ?? (list[0]?.id || null));
    } finally {
      setLoadingResults(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/attempts"), fetch("/api/paper-submissions")])
      .then(([aRes, pRes]) => Promise.all([aRes.json(), pRes.json()]))
      .then(([aData, pData]) => {
        if (!active) return;
        const list = (aData.attempts || []) as StudentAttemptView[];
        setAttempts(list);
        setPaperSubmissions(pData.submissions || []);
        setExpandedAttemptId((prev) => prev ?? (list[0]?.id || null));
        setLoadingResults(false);
      })
      .catch(() => {
        if (active) setLoadingResults(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const avgScore =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length
        )
      : 0;
  const releasedCount = attempts.filter((a) => a.answersReleased).length;

  return (
    <div className="space-y-8">
      {/* Header & Student Stats */}
      <div className="gold-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
              <GraduationCap className="h-7 w-7" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                Student Dashboard &bull; {user.batch || "Chemistry Club"}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Welcome, {user.name}
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                Access all Notes, Quizzes &amp; Papers uploaded by Anuj Sir, and
                review your checked answers.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-xl border border-amber-500/20 bg-black/40 px-4 py-3 text-center">
              <div className="text-xl font-bold text-amber-300">
                {attempts.length}
              </div>
              <div className="text-[11px] text-zinc-400">Quizzes Taken</div>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-black/40 px-4 py-3 text-center">
              <div className="text-xl font-bold text-emerald-300">
                {avgScore}%
              </div>
              <div className="text-[11px] text-zinc-400">Avg. Score</div>
            </div>
            <div className="rounded-xl border border-sky-500/20 bg-black/40 px-4 py-3 text-center">
              <div className="text-xl font-bold text-sky-300">
                {releasedCount}
              </div>
              <div className="text-[11px] text-zinc-400">Checked Keys</div>
            </div>
          </div>
        </div>

        {/* Dashboard Section Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-zinc-800 pt-5">
          <button
            type="button"
            onClick={() => setActiveTab("materials")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
              activeTab === "materials"
                ? "gold-btn"
                : "border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:text-white"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Study Material (Notes • Quizzes • Papers)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("results")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
              activeTab === "results"
                ? "gold-btn"
                : "border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:text-white"
            }`}
          >
            <Award className="h-4 w-4" />
            My Quiz Results &amp; Right Answers ({attempts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("papers")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
              activeTab === "papers"
                ? "gold-btn"
                : "border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:text-white"
            }`}
          >
            <FileCheck2 className="h-4 w-4" />
            Paper Submissions ({paperSubmissions.length})
          </button>
        </div>
      </div>

      {/* TAB 1: Study Material Hub */}
      {activeTab === "materials" && (
        <StudyMaterialHub user={user} onQuizSubmitted={loadStudentProgress} />
      )}

      {/* TAB 2: Quiz Results & Teacher Right Answers */}
      {activeTab === "results" && (
        <div className="space-y-4">
          {loadingResults ? (
            <div className="gold-card rounded-2xl p-10 text-center text-sm text-zinc-400">
              Loading your quiz evaluations...
            </div>
          ) : attempts.length === 0 ? (
            <div className="gold-card rounded-2xl p-10 text-center space-y-3">
              <p className="text-sm text-zinc-300">
                You haven&apos;t attempted any quiz yet.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("materials")}
                className="gold-btn rounded-xl px-5 py-2.5 text-xs cursor-pointer"
              >
                Go to Quizzes
              </button>
            </div>
          ) : (
            attempts.map((attempt) => {
              const isOpen = expandedAttemptId === attempt.id;
              return (
                <div
                  key={attempt.id}
                  className="gold-card rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedAttemptId(isOpen ? null : attempt.id)
                    }
                    className="flex w-full flex-col gap-3 p-5 text-left sm:flex-row sm:items-center sm:justify-between cursor-pointer hover:bg-white/[0.02]"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-amber-100">
                          {attempt.quizTitle}
                        </h3>
                        {attempt.answersReleased ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 border border-emerald-500/30">
                            <CheckCircle2 className="h-3 w-3" />
                            Checked &amp; Right Answers Released
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 border border-amber-500/30">
                            <Clock className="h-3 w-3" />
                            Pending Teacher Checking
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">
                        Submitted on{" "}
                        {new Date(attempt.submittedAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-xl font-bold text-amber-300">
                          {attempt.score} / {attempt.totalMarks}
                        </div>
                        <div className="text-xs text-zinc-400">
                          {attempt.percentage}% Score
                        </div>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="h-5 w-5 text-zinc-400" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-zinc-400" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-zinc-800 bg-black/35 p-5 space-y-5">
                      {attempt.teacherFeedback && (
                        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                            <MessageSquareText className="h-4 w-4" />
                            Anuj Sir&apos;s Overall Feedback
                          </div>
                          <p className="mt-1.5 text-sm text-amber-50">
                            {attempt.teacherFeedback}
                          </p>
                        </div>
                      )}

                      <div className="space-y-3">
                        {attempt.evaluations.map((ev, idx) => (
                          <div
                            key={ev.questionId}
                            className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-2.5"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="text-sm font-semibold text-zinc-100">
                                <span className="text-amber-400 mr-2">
                                  Q{idx + 1}.
                                </span>
                                {ev.questionPrompt || `Question ${idx + 1}`}
                              </div>
                              <span
                                className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                                  ev.isCorrect
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : "bg-red-500/20 text-red-300"
                                }`}
                              >
                                {ev.isCorrect ? (
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                ) : (
                                  <XCircle className="h-3.5 w-3.5" />
                                )}
                                {ev.marksAwarded} / {ev.maxMarks}
                              </span>
                            </div>

                            <div className="text-xs text-zinc-300">
                              <span className="text-zinc-500 font-semibold">
                                Your Answer:{" "}
                              </span>
                              <span className="text-white">
                                {ev.studentAnswer || "(No answer submitted)"}
                              </span>
                            </div>

                            {attempt.answersReleased ? (
                              <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-3 space-y-1 text-xs">
                                <div className="text-emerald-300 font-semibold">
                                  Right Answer:{" "}
                                  <span className="text-emerald-100 font-normal">
                                    {ev.teacherRightAnswer || "Verified"}
                                  </span>
                                </div>
                                {ev.teacherExplanation && (
                                  <div className="text-zinc-300">
                                    <strong className="text-amber-300">
                                      Explanation:{" "}
                                    </strong>
                                    {ev.teacherExplanation}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="text-xs text-amber-300/80 italic">
                                Official right answer &amp; explanation will appear
                                once Anuj Sir finishes checking.
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3: Paper Submissions */}
      {activeTab === "papers" && (
        <div className="space-y-4">
          {paperSubmissions.length === 0 ? (
            <div className="gold-card rounded-2xl p-10 text-center text-sm text-zinc-400">
              You haven&apos;t submitted any question paper answer sheets yet. Open
              the Study Material &rarr; Papers tab to submit your answers.
            </div>
          ) : (
            paperSubmissions.map((sub) => (
              <div key={sub.id} className="gold-card rounded-2xl p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-amber-100">
                      {sub.paperTitle}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Submitted {new Date(sub.submittedAt).toLocaleString()}
                    </p>
                  </div>
                  {sub.status === "reviewed" ? (
                    <span className="rounded-xl bg-emerald-500/20 border border-emerald-500/35 px-3 py-1.5 text-xs font-bold text-emerald-300">
                      Checked Score: {sub.marksAwarded ?? 0} / {sub.maxMarks}
                    </span>
                  ) : (
                    <span className="rounded-xl bg-amber-500/15 border border-amber-500/30 px-3 py-1.5 text-xs font-semibold text-amber-300">
                      Awaiting Teacher Checking
                    </span>
                  )}
                </div>

                {sub.answerText && (
                  <div className="rounded-xl bg-black/40 border border-zinc-800 p-3 text-xs text-zinc-300 whitespace-pre-wrap">
                    {sub.answerText}
                  </div>
                )}

                {sub.status === "reviewed" && (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-1.5 text-xs">
                    {sub.teacherFeedback && (
                      <div className="text-emerald-200">
                        <strong>Anuj Sir&apos;s Feedback:</strong>{" "}
                        {sub.teacherFeedback}
                      </div>
                    )}
                    {sub.officialAnswerNotes && (
                      <div className="text-zinc-200">
                        <strong className="text-amber-300">
                          Right Answer Key / Notes:
                        </strong>{" "}
                        {sub.officialAnswerNotes}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
