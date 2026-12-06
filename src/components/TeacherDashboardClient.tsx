"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Eye,
  FileText,
  FlaskConical,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import type {
  ChemistryBranch,
  PaperSubmission,
  QuestionEvaluation,
  QuestionPaper,
  Quiz,
  QuizAttempt,
  QuizQuestion,
  SafeUser,
  StudyNote,
} from "@/lib/types";

interface AnalyticsData {
  storageMode: "postgres" | "file" | "memory";
  summary: {
    totalStudents: number;
    totalNotes: number;
    totalPapers: number;
    totalQuizzes: number;
    totalAttempts: number;
    totalPaperSubmissions: number;
    avgClassScore: number;
    pendingReviews: number;
  };
  students: Array<{
    id: string;
    name: string;
    email: string;
    batch: string;
    attemptsCount: number;
    avgPercentage: number;
  }>;
  quizBreakdown: Array<{
    quizId: string;
    title: string;
    branch: string;
    attemptsCount: number;
    avgPercentage: number;
    questionStats: Array<{
      questionId: string;
      prompt: string;
      correctRate: number;
      attempts: number;
    }>;
  }>;
}

interface TeacherAttempt extends QuizAttempt {
  quizQuestions?: QuizQuestion[];
}

const BRANCH_OPTIONS: ChemistryBranch[] = [
  "Organic Chemistry",
  "Inorganic Chemistry",
  "Physical Chemistry",
  "General Chemistry",
];

export function TeacherDashboardClient({ user }: { user: SafeUser }) {
  const [tab, setTab] = useState<"analytics" | "checking" | "upload">(
    "analytics"
  );
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [papers, setPapers] = useState<QuestionPaper[]>([]);
  const [attempts, setAttempts] = useState<TeacherAttempt[]>([]);
  const [paperSubmissions, setPaperSubmissions] = useState<PaperSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // Checking modal state (Quiz Attempt)
  const [reviewingAttempt, setReviewingAttempt] =
    useState<TeacherAttempt | null>(null);
  const [draftEvals, setDraftEvals] = useState<QuestionEvaluation[]>([]);
  const [draftFeedback, setDraftFeedback] = useState("");
  const [draftRelease, setDraftRelease] = useState(true);
  const [savingReview, setSavingReview] = useState(false);

  // Checking modal state (Paper Submission)
  const [reviewingPaperSub, setReviewingPaperSub] =
    useState<PaperSubmission | null>(null);
  const [paperMarks, setPaperMarks] = useState<number>(0);
  const [paperFeedback, setPaperFeedback] = useState("");
  const [paperAnswerKey, setPaperAnswerKey] = useState("");

  // Upload forms state
  const [uploadKind, setUploadKind] = useState<"note" | "quiz" | "paper">("note");
  const [uploadingFile, setUploadingFile] = useState(false);

  // Note form
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBranch, setNoteBranch] = useState<ChemistryBranch>("Organic Chemistry");
  const [noteBatch, setNoteBatch] = useState("Class 12 / JEE / NEET");
  const [noteDesc, setNoteDesc] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteFileUrl, setNoteFileUrl] = useState("");
  const [noteFileName, setNoteFileName] = useState("");

  // Paper form
  const [paperTitle, setPaperTitle] = useState("");
  const [paperBranch, setPaperBranch] = useState<ChemistryBranch>("Physical Chemistry");
  const [paperBatch, setPaperBatch] = useState("Class 12 / JEE");
  const [paperExamType, setPaperExamType] = useState("PYQ Practice Paper");
  const [paperMaxMarks, setPaperMaxMarks] = useState(50);
  const [paperDesc, setPaperDesc] = useState("");
  const [paperFileUrl, setPaperFileUrl] = useState("");
  const [paperFileName, setPaperFileName] = useState("");
  const [solFileUrl, setSolFileUrl] = useState("");
  const [solFileName, setSolFileName] = useState("");
  const [solPublished, setSolPublished] = useState(true);

  // Quiz form
  const [quizTitle, setQuizTitle] = useState("");
  const [quizBranch, setQuizBranch] = useState<ChemistryBranch>("Organic Chemistry");
  const [quizBatch, setQuizBatch] = useState("Class 12 / JEE / NEET");
  const [quizDesc, setQuizDesc] = useState("");
  const [quizDuration, setQuizDuration] = useState(15);
  const [quizShowImmediately, setQuizShowImmediately] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([
    {
      id: "q-new-1",
      type: "mcq",
      prompt: "",
      options: ["", "", "", ""],
      correctAnswer: "",
      explanation: "",
      marks: 4,
    },
  ]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4500);
  };

  const loadAll = useCallback(async () => {
    try {
      const [anRes, nRes, qRes, pRes, aRes, psRes] = await Promise.all([
        fetch("/api/analytics"),
        fetch("/api/notes"),
        fetch("/api/quizzes"),
        fetch("/api/papers"),
        fetch("/api/attempts"),
        fetch("/api/paper-submissions"),
      ]);
      const [anData, nData, qData, pData, aData, psData] = await Promise.all([
        anRes.json(),
        nRes.json(),
        qRes.json(),
        pRes.json(),
        aRes.json(),
        psRes.json(),
      ]);
      setAnalytics(anData);
      setNotes(nData.notes || []);
      setQuizzes(qData.quizzes || []);
      setPapers(pData.papers || []);
      setAttempts(aData.attempts || []);
      setPaperSubmissions(psData.submissions || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/analytics"),
      fetch("/api/notes"),
      fetch("/api/quizzes"),
      fetch("/api/papers"),
      fetch("/api/attempts"),
      fetch("/api/paper-submissions"),
    ])
      .then((resList) => Promise.all(resList.map((r) => r.json())))
      .then(([anData, nData, qData, pData, aData, psData]) => {
        if (!active) return;
        setAnalytics(anData);
        setNotes(nData.notes || []);
        setQuizzes(qData.quizzes || []);
        setPapers(pData.papers || []);
        setAttempts(aData.attempts || []);
        setPaperSubmissions(psData.submissions || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function uploadSingleFile(
    file: File,
    onSuccess: (url: string, name: string) => void
  ) {
    setUploadingFile(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "File upload failed");
        return;
      }
      onSuccess(data.fileUrl, data.fileName);
      showToast(`Uploaded ${data.fileName}`);
    } finally {
      setUploadingFile(false);
    }
  }

  async function handleCreateNote(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: noteTitle,
        branch: noteBranch,
        batch: noteBatch,
        description: noteDesc,
        content: noteContent,
        fileUrl: noteFileUrl || undefined,
        fileName: noteFileName || undefined,
      }),
    });
    if (res.ok) {
      setNoteTitle("");
      setNoteDesc("");
      setNoteContent("");
      setNoteFileUrl("");
      setNoteFileName("");
      showToast("Study Note published to Student Dashboard!");
      await loadAll();
    }
  }

  async function handleCreatePaper(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/papers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: paperTitle,
        branch: paperBranch,
        batch: paperBatch,
        examType: paperExamType,
        maxMarks: paperMaxMarks,
        description: paperDesc,
        fileUrl: paperFileUrl || undefined,
        fileName: paperFileName || undefined,
        solutionFileUrl: solFileUrl || undefined,
        solutionFileName: solFileName || undefined,
        solutionPublished: solPublished,
      }),
    });
    if (res.ok) {
      setPaperTitle("");
      setPaperDesc("");
      setPaperFileUrl("");
      setPaperFileName("");
      setSolFileUrl("");
      setSolFileName("");
      showToast("Question Paper published!");
      await loadAll();
    }
  }

  async function handleCreateQuiz(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = quizQuestions.filter((q) => q.prompt.trim().length > 0);
    if (cleaned.length === 0) {
      showToast("Please add at least one question.");
      return;
    }
    const res = await fetch("/api/quizzes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: quizTitle,
        branch: quizBranch,
        batch: quizBatch,
        description: quizDesc,
        durationMinutes: quizDuration,
        showAnswersImmediately: quizShowImmediately,
        published: true,
        questions: cleaned,
      }),
    });
    if (res.ok) {
      setQuizTitle("");
      setQuizDesc("");
      setQuizQuestions([
        {
          id: `q-new-${Date.now()}`,
          type: "mcq",
          prompt: "",
          options: ["", "", "", ""],
          correctAnswer: "",
          explanation: "",
          marks: 4,
        },
      ]);
      showToast("Quiz created & published to Students!");
      await loadAll();
    }
  }

  function openAttemptReview(attempt: TeacherAttempt) {
    setReviewingAttempt(attempt);
    const qMap = new Map(
      (attempt.quizQuestions || []).map((q) => [q.id, q])
    );
    setDraftEvals(
      attempt.evaluations.map((ev) => {
        const q = qMap.get(ev.questionId);
        return {
          ...ev,
          teacherRightAnswer: ev.teacherRightAnswer || q?.correctAnswer || "",
          teacherExplanation: ev.teacherExplanation || q?.explanation || "",
        };
      })
    );
    setDraftFeedback(attempt.teacherFeedback || "");
    setDraftRelease(true);
  }

  async function saveAttemptReview(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewingAttempt) return;
    setSavingReview(true);
    try {
      const res = await fetch(`/api/attempts/${reviewingAttempt.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          evaluations: draftEvals,
          teacherFeedback: draftFeedback,
          answersReleased: draftRelease,
        }),
      });
      if (res.ok) {
        setReviewingAttempt(null);
        showToast("Checked result & right answers published to Student!");
        await loadAll();
      }
    } finally {
      setSavingReview(false);
    }
  }

  async function savePaperReview(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewingPaperSub) return;
    const res = await fetch("/api/paper-submissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: reviewingPaperSub.id,
        marksAwarded: paperMarks,
        teacherFeedback: paperFeedback,
        officialAnswerNotes: paperAnswerKey,
      }),
    });
    if (res.ok) {
      setReviewingPaperSub(null);
      showToast("Paper graded & feedback sent to Student!");
      await loadAll();
    }
  }

  async function deleteItem(kind: "notes" | "quizzes" | "papers", id: string) {
    await fetch(`/api/${kind}/${id}`, { method: "DELETE" });
    showToast("Item deleted.");
    await loadAll();
  }

  async function togglePaperSolution(paper: QuestionPaper) {
    await fetch(`/api/papers/${paper.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ solutionPublished: !paper.solutionPublished }),
    });
    await loadAll();
  }

  return (
    <div className="space-y-7">
      {/* Header & Teacher Controls */}
      <div className="gold-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/50 bg-amber-500/20 text-amber-300">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                Teacher Control Center &bull; Chemistry Club
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold gold-gradient-text">
                {user.name}&apos;s Teacher Dashboard
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                Upload Notes, Quizzes &amp; Papers, analyze student accuracy,
                and release checked right answers.
              </p>
            </div>
          </div>

          {analytics && (
            <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-black/45 px-3.5 py-2 text-xs">
              <Database className="h-4 w-4 text-amber-400" />
              <span className="text-zinc-300">
                Storage:{" "}
                <strong
                  className={
                    analytics.storageMode === "postgres"
                      ? "text-emerald-300"
                      : analytics.storageMode === "file"
                        ? "text-amber-300"
                        : "text-red-300"
                  }
                >
                  {analytics.storageMode === "postgres"
                    ? "Cloud PostgreSQL (Vercel Ready)"
                    : analytics.storageMode === "file"
                      ? "Local Persistent JSON (.data)"
                      : "Demo Memory Mode (Connect Postgres on Vercel)"}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-zinc-800 pt-5">
          <button
            type="button"
            onClick={() => setTab("analytics")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
              tab === "analytics"
                ? "gold-btn"
                : "border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:text-white"
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            Analysis &amp; Students
          </button>
          <button
            type="button"
            onClick={() => setTab("checking")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
              tab === "checking"
                ? "gold-btn"
                : "border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:text-white"
            }`}
          >
            <ClipboardCheck className="h-4 w-4" />
            Check Results &amp; Give Right Answers
            {analytics && analytics.summary.pendingReviews > 0 && (
              <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                {analytics.summary.pendingReviews}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab("upload")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
              tab === "upload"
                ? "gold-btn"
                : "border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:text-white"
            }`}
          >
            <Upload className="h-4 w-4" />
            Upload Notes, Quizzes &amp; Papers
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-sm font-medium text-emerald-200">
          {toast}
        </div>
      )}

      {loading ? (
        <div className="gold-card rounded-2xl p-12 text-center text-sm text-zinc-400">
          Loading Teacher Dashboard &amp; analytics...
        </div>
      ) : (
        <>
          {/* TAB 1: ANALYTICS & STUDENT OVERVIEW */}
          {tab === "analytics" && analytics && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="gold-card rounded-2xl p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Enrolled Students</span>
                    <Users className="h-4 w-4 text-amber-400" />
                  </div>
                  <div className="mt-2 text-3xl font-bold text-white">
                    {analytics.summary.totalStudents}
                  </div>
                </div>
                <div className="gold-card rounded-2xl p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Class Average Score</span>
                    <BarChart3 className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div className="mt-2 text-3xl font-bold text-emerald-300">
                    {analytics.summary.avgClassScore}%
                  </div>
                </div>
                <div className="gold-card rounded-2xl p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Total Submissions</span>
                    <ClipboardCheck className="h-4 w-4 text-sky-400" />
                  </div>
                  <div className="mt-2 text-3xl font-bold text-sky-300">
                    {analytics.summary.totalAttempts +
                      analytics.summary.totalPaperSubmissions}
                  </div>
                </div>
                <div className="gold-card rounded-2xl p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Study Materials</span>
                    <BookOpen className="h-4 w-4 text-amber-400" />
                  </div>
                  <div className="mt-2 text-3xl font-bold text-amber-300">
                    {analytics.summary.totalNotes +
                      analytics.summary.totalQuizzes +
                      analytics.summary.totalPapers}
                  </div>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                {/* Student Performance Table */}
                <div className="lg:col-span-5 gold-card rounded-2xl p-6">
                  <h2 className="text-lg font-bold text-amber-100 mb-4">
                    Student Performance Summary
                  </h2>
                  <div className="space-y-3">
                    {analytics.students.map((st) => (
                      <div
                        key={st.id}
                        className="flex items-center justify-between rounded-xl border border-zinc-800 bg-black/35 p-3.5"
                      >
                        <div>
                          <div className="text-sm font-semibold text-white">
                            {st.name}
                          </div>
                          <div className="text-xs text-zinc-400">
                            {st.batch} &bull; {st.email}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-amber-300">
                            {st.avgPercentage}%
                          </div>
                          <div className="text-[11px] text-zinc-500">
                            {st.attemptsCount} quizzes
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Question-wise Accuracy Analysis */}
                <div className="lg:col-span-7 gold-card rounded-2xl p-6">
                  <h2 className="text-lg font-bold text-amber-100 mb-4">
                    Quiz &amp; Question-wise Accuracy Analysis
                  </h2>
                  <div className="space-y-5">
                    {analytics.quizBreakdown.map((qb) => (
                      <div
                        key={qb.quizId}
                        className="rounded-xl border border-zinc-800 bg-black/35 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-bold text-white">
                              {qb.title}
                            </div>
                            <div className="text-xs text-zinc-400">
                              {qb.branch} &bull; {qb.attemptsCount} attempts
                            </div>
                          </div>
                          <span className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-300">
                            Avg: {qb.avgPercentage}%
                          </span>
                        </div>

                        <div className="space-y-2">
                          {qb.questionStats.map((qs, idx) => (
                            <div key={qs.questionId} className="space-y-1">
                              <div className="flex justify-between text-xs text-zinc-300">
                                <span className="truncate pr-3">
                                  Q{idx + 1}: {qs.prompt}
                                </span>
                                <span className="shrink-0 font-semibold text-emerald-300">
                                  {qs.correctRate}% correct
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400"
                                  style={{ width: `${qs.correctRate}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CHECK RESULTS & GIVE RIGHT ANSWERS */}
          {tab === "checking" && (
            <div className="space-y-6">
              <div className="gold-card rounded-2xl p-6">
                <h2 className="text-lg font-bold text-amber-100 mb-4">
                  Student Quiz Attempts — Check Answers &amp; Publish Right Key
                </h2>
                {attempts.length === 0 ? (
                  <p className="text-sm text-zinc-400">
                    No student quiz attempts yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {attempts.map((att) => (
                      <div
                        key={att.id}
                        className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-black/40 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-white">
                              {att.studentName}
                            </span>
                            <span className="text-xs text-zinc-400">
                              ({att.studentBatch})
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                att.answersReleased
                                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                  : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              }`}
                            >
                              {att.answersReleased
                                ? "Checked & Released"
                                : "Needs Checking"}
                            </span>
                          </div>
                          <div className="mt-1 text-xs text-zinc-300">
                            Quiz: <strong>{att.quizTitle}</strong> &bull; Score:{" "}
                            <strong className="text-amber-300">
                              {att.score}/{att.totalMarks} ({att.percentage}%)
                            </strong>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => openAttemptReview(att)}
                          className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Check &amp; Give Right Answer
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="gold-card rounded-2xl p-6">
                <h2 className="text-lg font-bold text-amber-100 mb-4">
                  Question Paper Submissions — Grade &amp; Share Solution Key
                </h2>
                {paperSubmissions.length === 0 ? (
                  <p className="text-sm text-zinc-400">
                    No student paper submissions yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {paperSubmissions.map((sub) => (
                      <div
                        key={sub.id}
                        className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-black/40 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <div className="text-sm font-bold text-white">
                            {sub.studentName}{" "}
                            <span className="text-xs font-normal text-zinc-400">
                              ({sub.studentBatch})
                            </span>
                          </div>
                          <div className="text-xs text-zinc-300 mt-0.5">
                            Paper: <strong>{sub.paperTitle}</strong> &bull; Status:{" "}
                            <span className="text-amber-300">
                              {sub.status === "reviewed"
                                ? `Checked (${sub.marksAwarded ?? 0}/${sub.maxMarks})`
                                : "Pending Review"}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setReviewingPaperSub(sub);
                            setPaperMarks(sub.marksAwarded ?? 0);
                            setPaperFeedback(sub.teacherFeedback || "");
                            setPaperAnswerKey(sub.officialAnswerNotes || "");
                          }}
                          className="gold-btn rounded-xl px-4 py-2 text-xs cursor-pointer"
                        >
                          Grade Paper
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: UPLOAD & MANAGE MATERIALS */}
          {tab === "upload" && (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Upload Builder */}
              <div className="lg:col-span-7 gold-card rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setUploadKind("note")}
                    className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                      uploadKind === "note"
                        ? "gold-btn"
                        : "border border-zinc-800 bg-zinc-900 text-zinc-300"
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Upload Note
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadKind("quiz")}
                    className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                      uploadKind === "quiz"
                        ? "gold-btn"
                        : "border border-zinc-800 bg-zinc-900 text-zinc-300"
                    }`}
                  >
                    <FlaskConical className="h-3.5 w-3.5" />
                    Create Quiz
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadKind("paper")}
                    className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                      uploadKind === "paper"
                        ? "gold-btn"
                        : "border border-zinc-800 bg-zinc-900 text-zinc-300"
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Upload Paper
                  </button>
                </div>

                {/* NOTE FORM */}
                {uploadKind === "note" && (
                  <form onSubmit={handleCreateNote} className="space-y-4">
                    <h3 className="text-base font-bold text-amber-200">
                      Publish New Chemistry Note
                    </h3>
                    <input
                      required
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      placeholder="Note Title (e.g., Aldehydes & Ketones Name Reactions)"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <select
                        value={noteBranch}
                        onChange={(e) =>
                          setNoteBranch(e.target.value as ChemistryBranch)
                        }
                        className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-white"
                      >
                        {BRANCH_OPTIONS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                      <input
                        value={noteBatch}
                        onChange={(e) => setNoteBatch(e.target.value)}
                        placeholder="Target Batch (e.g., Class 12 / JEE)"
                        className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <input
                      value={noteDesc}
                      onChange={(e) => setNoteDesc(e.target.value)}
                      placeholder="Short summary for students"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
                    />
                    <textarea
                      rows={5}
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      placeholder="Write inline Study Notes / Equations / Key Points (optional if uploading PDF)..."
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-sm text-white"
                    />
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <label className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-200 cursor-pointer">
                        <Upload className="h-3.5 w-3.5" />
                        {uploadingFile ? "Uploading..." : "Upload PDF / File"}
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.txt"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              uploadSingleFile(f, (url, name) => {
                                setNoteFileUrl(url);
                                setNoteFileName(name);
                              });
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                      <input
                        value={noteFileUrl}
                        onChange={(e) => setNoteFileUrl(e.target.value)}
                        placeholder="Or paste PDF / Google Drive link"
                        className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white"
                      />
                    </div>
                    {noteFileName && (
                      <div className="text-xs text-emerald-300">
                        Attached: {noteFileName}
                      </div>
                    )}
                    <button
                      type="submit"
                      className="gold-btn rounded-xl px-6 py-2.5 text-sm cursor-pointer"
                    >
                      Publish Note
                    </button>
                  </form>
                )}

                {/* QUIZ FORM */}
                {uploadKind === "quiz" && (
                  <form onSubmit={handleCreateQuiz} className="space-y-4">
                    <h3 className="text-base font-bold text-amber-200">
                      Create Interactive Chemistry Quiz
                    </h3>
                    <input
                      required
                      value={quizTitle}
                      onChange={(e) => setQuizTitle(e.target.value)}
                      placeholder="Quiz Title (e.g., Chemical Kinetics Live Test)"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
                    />
                    <div className="grid gap-3 sm:grid-cols-3">
                      <select
                        value={quizBranch}
                        onChange={(e) =>
                          setQuizBranch(e.target.value as ChemistryBranch)
                        }
                        className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-white"
                      >
                        {BRANCH_OPTIONS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                      <input
                        value={quizBatch}
                        onChange={(e) => setQuizBatch(e.target.value)}
                        placeholder="Batch"
                        className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
                      />
                      <input
                        type="number"
                        min={1}
                        value={quizDuration}
                        onChange={(e) => setQuizDuration(Number(e.target.value))}
                        placeholder="Minutes"
                        className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <input
                      value={quizDesc}
                      onChange={(e) => setQuizDesc(e.target.value)}
                      placeholder="Quiz description or syllabus instructions"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
                    />

                    <label className="flex items-center gap-2 text-xs text-zinc-300">
                      <input
                        type="checkbox"
                        checked={quizShowImmediately}
                        onChange={(e) =>
                          setQuizShowImmediately(e.target.checked)
                        }
                      />
                      Show Right Answers immediately on submit (uncheck to
                      release manually after Teacher checking)
                    </label>

                    <div className="space-y-4">
                      {quizQuestions.map((q, qIdx) => (
                        <div
                          key={q.id}
                          className="rounded-xl border border-zinc-800 bg-black/40 p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-amber-300">
                              Question {qIdx + 1}
                            </span>
                            <div className="flex items-center gap-2">
                              <select
                                value={q.type}
                                onChange={(e) => {
                                  const next = [...quizQuestions];
                                  next[qIdx] = {
                                    ...q,
                                    type:
                                      e.target.value === "short" ? "short" : "mcq",
                                  };
                                  setQuizQuestions(next);
                                }}
                                className="rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs text-white"
                              >
                                <option value="mcq">MCQ</option>
                                <option value="short">Short Answer</option>
                              </select>
                              <input
                                type="number"
                                min={1}
                                value={q.marks}
                                onChange={(e) => {
                                  const next = [...quizQuestions];
                                  next[qIdx] = {
                                    ...q,
                                    marks: Number(e.target.value) || 4,
                                  };
                                  setQuizQuestions(next);
                                }}
                                className="w-16 rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs text-white"
                              />
                            </div>
                          </div>

                          <input
                            required
                            value={q.prompt}
                            onChange={(e) => {
                              const next = [...quizQuestions];
                              next[qIdx] = { ...q, prompt: e.target.value };
                              setQuizQuestions(next);
                            }}
                            placeholder="Question text"
                            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white"
                          />

                          {q.type === "mcq" && (
                            <div className="grid gap-2 sm:grid-cols-2">
                              {[0, 1, 2, 3].map((optIdx) => (
                                <input
                                  key={optIdx}
                                  value={q.options[optIdx] || ""}
                                  onChange={(e) => {
                                    const next = [...quizQuestions];
                                    const opts = [...(q.options || ["", "", "", ""])];
                                    opts[optIdx] = e.target.value;
                                    next[qIdx] = { ...q, options: opts };
                                    setQuizQuestions(next);
                                  }}
                                  placeholder={`Option ${optIdx + 1}`}
                                  className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-white"
                                />
                              ))}
                            </div>
                          )}

                          <input
                            required
                            value={q.correctAnswer}
                            onChange={(e) => {
                              const next = [...quizQuestions];
                              next[qIdx] = { ...q, correctAnswer: e.target.value };
                              setQuizQuestions(next);
                            }}
                            placeholder={
                              q.type === "mcq"
                                ? "Exact Right Answer (must match one option)"
                                : "Model Right Answer"
                            }
                            className="w-full rounded-lg border border-emerald-500/30 bg-zinc-950 px-3 py-2 text-xs text-emerald-200"
                          />

                          <input
                            value={q.explanation}
                            onChange={(e) => {
                              const next = [...quizQuestions];
                              next[qIdx] = { ...q, explanation: e.target.value };
                              setQuizQuestions(next);
                            }}
                            placeholder="Right Answer Explanation (shown to student)"
                            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setQuizQuestions((prev) => [
                            ...prev,
                            {
                              id: `q-new-${Date.now()}`,
                              type: "mcq",
                              prompt: "",
                              options: ["", "", "", ""],
                              correctAnswer: "",
                              explanation: "",
                              marks: 4,
                            },
                          ])
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-200 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Question
                      </button>
                      <button
                        type="submit"
                        className="gold-btn rounded-xl px-6 py-2.5 text-sm cursor-pointer"
                      >
                        Publish Quiz
                      </button>
                    </div>
                  </form>
                )}

                {/* PAPER FORM */}
                {uploadKind === "paper" && (
                  <form onSubmit={handleCreatePaper} className="space-y-4">
                    <h3 className="text-base font-bold text-amber-200">
                      Upload Question Paper &amp; Solution Key
                    </h3>
                    <input
                      required
                      value={paperTitle}
                      onChange={(e) => setPaperTitle(e.target.value)}
                      placeholder="Paper Title (e.g., NEET 2025 Organic Chemistry Mock)"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
                    />
                    <div className="grid gap-3 sm:grid-cols-3">
                      <select
                        value={paperBranch}
                        onChange={(e) =>
                          setPaperBranch(e.target.value as ChemistryBranch)
                        }
                        className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-white"
                      >
                        {BRANCH_OPTIONS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                      <input
                        value={paperExamType}
                        onChange={(e) => setPaperExamType(e.target.value)}
                        placeholder="Exam Type (PYQ / Mock)"
                        className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-white"
                      />
                      <input
                        type="number"
                        min={1}
                        value={paperMaxMarks}
                        onChange={(e) =>
                          setPaperMaxMarks(Number(e.target.value) || 50)
                        }
                        placeholder="Max Marks"
                        className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-white"
                      />
                    </div>
                    <input
                      value={paperBatch}
                      onChange={(e) => setPaperBatch(e.target.value)}
                      placeholder="Target Batch"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
                    />
                    <textarea
                      rows={2}
                      value={paperDesc}
                      onChange={(e) => setPaperDesc(e.target.value)}
                      placeholder="Instructions for students..."
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-sm text-white"
                    />

                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-zinc-300">
                        Question Paper PDF / Link
                      </div>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <label className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-200 cursor-pointer">
                          <Upload className="h-3.5 w-3.5" />
                          Upload Paper
                          <input
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.txt"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                uploadSingleFile(f, (url, name) => {
                                  setPaperFileUrl(url);
                                  setPaperFileName(name);
                                });
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                        <input
                          value={paperFileUrl}
                          onChange={(e) => setPaperFileUrl(e.target.value)}
                          placeholder="Or paste Question Paper URL"
                          className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-emerald-300">
                        Official Solution / Answer Key PDF (Optional)
                      </div>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <label className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-200 cursor-pointer">
                          <Upload className="h-3.5 w-3.5" />
                          Upload Solution
                          <input
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.txt"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                uploadSingleFile(f, (url, name) => {
                                  setSolFileUrl(url);
                                  setSolFileName(name);
                                });
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                        <input
                          value={solFileUrl}
                          onChange={(e) => setSolFileUrl(e.target.value)}
                          placeholder="Or paste Solution URL"
                          className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <label className="flex items-center gap-2 text-xs text-zinc-300 pt-1">
                        <input
                          type="checkbox"
                          checked={solPublished}
                          onChange={(e) => setSolPublished(e.target.checked)}
                        />
                        Make Official Solution visible to Students immediately
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="gold-btn rounded-xl px-6 py-2.5 text-sm cursor-pointer"
                    >
                      Publish Question Paper
                    </button>
                  </form>
                )}
              </div>

              {/* Manage Uploaded Library */}
              <div className="lg:col-span-5 gold-card rounded-2xl p-6 space-y-5">
                <h3 className="text-base font-bold text-amber-100">
                  Uploaded Library (Visible to Students)
                </h3>

                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase text-amber-400">
                    Notes ({notes.length})
                  </div>
                  {notes.map((n) => (
                    <div
                      key={n.id}
                      className="flex items-center justify-between rounded-xl border border-zinc-800 bg-black/40 px-3 py-2.5 text-xs"
                    >
                      <span className="truncate pr-2 text-zinc-200">
                        {n.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteItem("notes", n.id)}
                        className="text-zinc-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase text-emerald-400">
                    Quizzes ({quizzes.length})
                  </div>
                  {quizzes.map((q) => (
                    <div
                      key={q.id}
                      className="flex items-center justify-between rounded-xl border border-zinc-800 bg-black/40 px-3 py-2.5 text-xs"
                    >
                      <span className="truncate pr-2 text-zinc-200">
                        {q.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteItem("quizzes", q.id)}
                        className="text-zinc-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase text-sky-400">
                    Papers ({papers.length})
                  </div>
                  {papers.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-black/40 px-3 py-2.5 text-xs"
                    >
                      <span className="truncate text-zinc-200">{p.title}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => togglePaperSolution(p)}
                          className={`rounded px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                            p.solutionPublished
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-zinc-800 text-zinc-400"
                          }`}
                        >
                          {p.solutionPublished ? "Sol: Public" : "Sol: Hidden"}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteItem("papers", p.id)}
                          className="text-zinc-500 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* QUIZ ATTEMPT CHECKING MODAL */}
      {reviewingAttempt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
          <form
            onSubmit={saveAttemptReview}
            className="gold-card max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-start justify-between border-b border-amber-500/20 pb-4">
              <div>
                <div className="text-xs font-semibold uppercase text-amber-400">
                  Check Student Result &amp; Give Right Answer
                </div>
                <h3 className="text-xl font-bold text-white">
                  {reviewingAttempt.studentName} &mdash; {reviewingAttempt.quizTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReviewingAttempt(null)}
                className="rounded-lg border border-zinc-700 p-2 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              {draftEvals.map((ev, idx) => {
                const qObj = reviewingAttempt.quizQuestions?.find(
                  (q) => q.id === ev.questionId
                );
                return (
                  <div
                    key={ev.questionId}
                    className="rounded-xl border border-zinc-800 bg-black/45 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-sm font-semibold text-white">
                        <span className="text-amber-400 mr-2">Q{idx + 1}.</span>
                        {qObj?.prompt || `Question ${idx + 1}`}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <label className="text-xs text-zinc-400">Marks:</label>
                        <input
                          type="number"
                          min={0}
                          max={ev.maxMarks}
                          value={ev.marksAwarded}
                          onChange={(e) => {
                            const val = Math.max(
                              0,
                              Math.min(ev.maxMarks, Number(e.target.value) || 0)
                            );
                            const next = [...draftEvals];
                            next[idx] = {
                              ...ev,
                              marksAwarded: val,
                              isCorrect: val > 0,
                            };
                            setDraftEvals(next);
                          }}
                          className="w-16 rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs text-amber-300 font-bold"
                        />
                        <span className="text-xs text-zinc-500">
                          / {ev.maxMarks}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-lg bg-zinc-900/70 px-3 py-2 text-xs text-zinc-300">
                      <strong className="text-zinc-400">
                        Student&apos;s Answer:{" "}
                      </strong>
                      <span className="text-white">
                        {ev.studentAnswer || "(No answer)"}
                      </span>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-emerald-300">
                          Right Answer (Teacher Verified)
                        </label>
                        <input
                          value={ev.teacherRightAnswer || ""}
                          onChange={(e) => {
                            const next = [...draftEvals];
                            next[idx] = {
                              ...ev,
                              teacherRightAnswer: e.target.value,
                            };
                            setDraftEvals(next);
                          }}
                          className="w-full rounded-lg border border-emerald-500/30 bg-zinc-950 px-3 py-1.5 text-xs text-emerald-100"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-amber-300">
                          Explanation / Solution Tip
                        </label>
                        <input
                          value={ev.teacherExplanation || ""}
                          onChange={(e) => {
                            const next = [...draftEvals];
                            next[idx] = {
                              ...ev,
                              teacherExplanation: e.target.value,
                            };
                            setDraftEvals(next);
                          }}
                          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-200"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-amber-300">
                Overall Teacher Feedback for {reviewingAttempt.studentName}
              </label>
              <textarea
                rows={3}
                value={draftFeedback}
                onChange={(e) => setDraftFeedback(e.target.value)}
                placeholder="Write constructive feedback or topics to revise..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-sm text-white"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-emerald-200">
              <input
                type="checkbox"
                checked={draftRelease}
                onChange={(e) => setDraftRelease(e.target.checked)}
              />
              Publish Checked Score, Right Answers &amp; Explanations to Student
              Dashboard
            </label>

            <div className="flex justify-end gap-3 border-t border-zinc-800 pt-4">
              <button
                type="button"
                onClick={() => setReviewingAttempt(null)}
                className="rounded-xl border border-zinc-700 px-4 py-2 text-xs text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingReview}
                className="gold-btn inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                {savingReview
                  ? "Publishing..."
                  : "Save & Publish Checked Result"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PAPER SUBMISSION GRADING MODAL */}
      {reviewingPaperSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
          <form
            onSubmit={savePaperReview}
            className="gold-card w-full max-w-xl rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold uppercase text-sky-400">
                  Grade Paper Submission
                </div>
                <h3 className="text-lg font-bold text-white">
                  {reviewingPaperSub.studentName} &mdash;{" "}
                  {reviewingPaperSub.paperTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReviewingPaperSub(null)}
                className="rounded-lg border border-zinc-700 p-1.5 text-zinc-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {reviewingPaperSub.answerText && (
              <div className="rounded-xl border border-zinc-800 bg-black/45 p-3 text-xs text-zinc-200 max-h-40 overflow-y-auto whitespace-pre-wrap">
                {reviewingPaperSub.answerText}
              </div>
            )}
            {reviewingPaperSub.fileUrl && (
              <a
                href={reviewingPaperSub.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-block text-xs font-semibold text-amber-300 underline"
              >
                Open Student Answer Sheet File (
                {reviewingPaperSub.fileName || "Attachment"})
              </a>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-300">
                Marks Awarded (Max {reviewingPaperSub.maxMarks})
              </label>
              <input
                type="number"
                min={0}
                max={reviewingPaperSub.maxMarks}
                value={paperMarks}
                onChange={(e) => setPaperMarks(Number(e.target.value) || 0)}
                className="w-32 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-amber-300 font-bold"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-300">
                Teacher Feedback
              </label>
              <textarea
                rows={2}
                value={paperFeedback}
                onChange={(e) => setPaperFeedback(e.target.value)}
                placeholder="Comments on student's paper..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-300">
                Right Answers / Official Key Notes
              </label>
              <textarea
                rows={3}
                value={paperAnswerKey}
                onChange={(e) => setPaperAnswerKey(e.target.value)}
                placeholder="Provide key right answers or corrections..."
                className="w-full rounded-xl border border-emerald-500/30 bg-zinc-950 p-3 text-xs text-emerald-100"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setReviewingPaperSub(null)}
                className="rounded-xl border border-zinc-700 px-4 py-2 text-xs text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="gold-btn rounded-xl px-5 py-2 text-xs cursor-pointer"
              >
                Publish Checked Paper
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
