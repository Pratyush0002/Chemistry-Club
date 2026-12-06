"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  Search,
  Send,
  Upload,
  X,
} from "lucide-react";
import type {
  ChemistryBranch,
  PaperSubmission,
  QuestionPaper,
  Quiz,
  QuizAttempt,
  SafeUser,
  StudyNote,
} from "@/lib/types";

const BRANCHES: Array<"All" | ChemistryBranch> = [
  "All",
  "Organic Chemistry",
  "Inorganic Chemistry",
  "Physical Chemistry",
  "General Chemistry",
];

interface StudyMaterialHubProps {
  user: SafeUser;
  initialTab?: "notes" | "quizzes" | "papers";
  onQuizSubmitted?: () => void;
}

export function StudyMaterialHub({
  user,
  initialTab = "notes",
  onQuizSubmitted,
}: StudyMaterialHubProps) {
  const [tab, setTab] = useState<"notes" | "quizzes" | "papers">(initialTab);
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState<"All" | ChemistryBranch>("All");

  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [papers, setPapers] = useState<QuestionPaper[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [paperSubmissions, setPaperSubmissions] = useState<PaperSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  // Active modals
  const [readingNote, setReadingNote] = useState<StudyNote | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [justSubmittedAttempt, setJustSubmittedAttempt] =
    useState<QuizAttempt | null>(null);

  // Paper answer submission modal
  const [submittingPaper, setSubmittingPaper] = useState<QuestionPaper | null>(null);
  const [paperAnswerText, setPaperAnswerText] = useState("");
  const [paperFileUrl, setPaperFileUrl] = useState("");
  const [paperFileName, setPaperFileName] = useState("");
  const [uploadingAnswerFile, setUploadingAnswerFile] = useState(false);
  const [paperNotice, setPaperNotice] = useState("");

  const loadMaterials = useCallback(async () => {
    try {
      const [nRes, qRes, pRes, aRes, psRes] = await Promise.all([
        fetch("/api/notes"),
        fetch("/api/quizzes"),
        fetch("/api/papers"),
        fetch("/api/attempts"),
        fetch("/api/paper-submissions"),
      ]);
      const [nData, qData, pData, aData, psData] = await Promise.all([
        nRes.json(),
        qRes.json(),
        pRes.json(),
        aRes.json(),
        psRes.json(),
      ]);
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
      fetch("/api/notes"),
      fetch("/api/quizzes"),
      fetch("/api/papers"),
      fetch("/api/attempts"),
      fetch("/api/paper-submissions"),
    ])
      .then((resList) => Promise.all(resList.map((r) => r.json())))
      .then(([nData, qData, pData, aData, psData]) => {
        if (!active) return;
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

  // Quiz countdown timer
  useEffect(() => {
    if (!activeQuiz || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeQuiz, secondsLeft]);

  function startQuiz(quiz: Quiz) {
    setActiveQuiz(quiz);
    setQuizAnswers({});
    setSecondsLeft(quiz.durationMinutes * 60);
    setJustSubmittedAttempt(null);
  }

  async function handleSubmitQuiz() {
    if (!activeQuiz) return;
    setSubmittingQuiz(true);
    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId: activeQuiz.id,
          answers: quizAnswers,
        }),
      });
      const data = await res.json();
      if (res.ok && data.attempt) {
        setJustSubmittedAttempt(data.attempt);
        setActiveQuiz(null);
        await loadMaterials();
        onQuizSubmitted?.();
      }
    } finally {
      setSubmittingQuiz(false);
    }
  }

  async function handleAnswerFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAnswerFile(true);
    setPaperNotice("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setPaperNotice(data.error || "Upload failed");
        return;
      }
      setPaperFileUrl(data.fileUrl);
      setPaperFileName(data.fileName);
    } finally {
      setUploadingAnswerFile(false);
    }
  }

  async function handleSubmitPaper(e: React.FormEvent) {
    e.preventDefault();
    if (!submittingPaper) return;
    setPaperNotice("");
    const res = await fetch("/api/paper-submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        paperId: submittingPaper.id,
        answerText: paperAnswerText,
        fileUrl: paperFileUrl || undefined,
        fileName: paperFileName || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPaperNotice(data.error || "Could not submit paper.");
      return;
    }
    setSubmittingPaper(null);
    setPaperAnswerText("");
    setPaperFileUrl("");
    setPaperFileName("");
    await loadMaterials();
    onQuizSubmitted?.();
  }

  const filteredNotes = useMemo(
    () =>
      notes.filter(
        (n) =>
          (branch === "All" || n.branch === branch) &&
          (n.title.toLowerCase().includes(search.toLowerCase()) ||
            n.description.toLowerCase().includes(search.toLowerCase()))
      ),
    [notes, branch, search]
  );

  const filteredQuizzes = useMemo(
    () =>
      quizzes.filter(
        (q) =>
          (branch === "All" || q.branch === branch) &&
          (q.title.toLowerCase().includes(search.toLowerCase()) ||
            q.description.toLowerCase().includes(search.toLowerCase()))
      ),
    [quizzes, branch, search]
  );

  const filteredPapers = useMemo(
    () =>
      papers.filter(
        (p) =>
          (branch === "All" || p.branch === branch) &&
          (p.title.toLowerCase().includes(search.toLowerCase()) ||
            p.description.toLowerCase().includes(search.toLowerCase()))
      ),
    [papers, branch, search]
  );

  function formatTime(totalSec: number) {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  return (
    <div className="space-y-6">
      {/* Sub-navigation & Filters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("notes")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
              tab === "notes"
                ? "gold-btn shadow-md"
                : "border border-amber-500/25 bg-zinc-900/70 text-zinc-300 hover:text-amber-200"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Notes ({notes.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("quizzes")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
              tab === "quizzes"
                ? "gold-btn shadow-md"
                : "border border-amber-500/25 bg-zinc-900/70 text-zinc-300 hover:text-amber-200"
            }`}
          >
            <FlaskConical className="h-4 w-4" />
            Quizzes ({quizzes.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("papers")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
              tab === "papers"
                ? "gold-btn shadow-md"
                : "border border-amber-500/25 bg-zinc-900/70 text-zinc-300 hover:text-amber-200"
            }`}
          >
            <FileText className="h-4 w-4" />
            Papers ({papers.length})
          </button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search topic or title..."
              className="w-full sm:w-56 rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
            />
          </div>
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value as "All" | ChemistryBranch)}
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 focus:border-amber-400/60 focus:outline-none"
          >
            {BRANCHES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      </div>

      {justSubmittedAttempt && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-300 font-semibold">
              <CheckCircle2 className="h-5 w-5" />
              Quiz Submitted: {justSubmittedAttempt.quizTitle}
            </div>
            <p className="text-sm text-zinc-300">
              Auto-score:{" "}
              <strong className="text-white">
                {justSubmittedAttempt.score} / {justSubmittedAttempt.totalMarks} (
                {justSubmittedAttempt.percentage}%)
              </strong>
              .{" "}
              {justSubmittedAttempt.answersReleased
                ? "Right answers & explanations are ready in your Results tab."
                : "Anuj Sir will review your answers and release the official Right Answers & feedback."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setJustSubmittedAttempt(null)}
            className="text-xs text-zinc-400 hover:text-white self-start sm:self-center"
          >
            Dismiss
          </button>
        </div>
      )}

      {loading ? (
        <div className="gold-card rounded-2xl p-12 text-center text-sm text-zinc-400">
          Loading Chemistry Club study materials...
        </div>
      ) : (
        <>
          {/* NOTES TAB */}
          {tab === "notes" && (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredNotes.length === 0 ? (
                <div className="col-span-full gold-card rounded-2xl p-10 text-center text-sm text-zinc-400">
                  No notes found matching your filter.
                </div>
              ) : (
                filteredNotes.map((note) => (
                  <div
                    key={note.id}
                    className="gold-card flex flex-col justify-between rounded-2xl p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider">
                        <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-amber-300 border border-amber-500/25">
                          {note.branch}
                        </span>
                        <span className="text-zinc-400">{note.batch}</span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold text-amber-100">
                        {note.title}
                      </h3>
                      <p className="mt-2 text-sm text-zinc-400 line-clamp-3">
                        {note.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-zinc-500">
                        By {note.createdByName}
                      </span>
                      <div className="flex items-center gap-2">
                        {note.content && (
                          <button
                            type="button"
                            onClick={() => setReadingNote(note)}
                            className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 cursor-pointer"
                          >
                            Read Notes
                          </button>
                        )}
                        {note.fileUrl && (
                          <a
                            href={
                              note.fileUrl.startsWith("/api/files/")
                                ? `${note.fileUrl}?download=1`
                                : note.fileUrl
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="gold-btn inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs"
                          >
                            <Download className="h-3.5 w-3.5" />
                            PDF / File
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* QUIZZES TAB */}
          {tab === "quizzes" && (
            <div className="grid gap-5 md:grid-cols-2">
              {filteredQuizzes.length === 0 ? (
                <div className="col-span-full gold-card rounded-2xl p-10 text-center text-sm text-zinc-400">
                  No quizzes available right now.
                </div>
              ) : (
                filteredQuizzes.map((quiz) => {
                  const totalMarks = quiz.questions.reduce(
                    (s, q) => s + (q.marks || 4),
                    0
                  );
                  const myAttempt = attempts.find((a) => a.quizId === quiz.id);
                  return (
                    <div
                      key={quiz.id}
                      className="gold-card flex flex-col justify-between rounded-2xl p-6"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider">
                          <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-emerald-300 border border-emerald-500/25">
                            {quiz.branch}
                          </span>
                          <span className="flex items-center gap-1 text-zinc-400">
                            <Clock className="h-3.5 w-3.5 text-amber-400" />
                            {quiz.durationMinutes} min &bull; {quiz.questions.length} Qs
                            &bull; {totalMarks} Marks
                          </span>
                        </div>

                        <h3 className="mt-3 text-xl font-bold text-amber-100">
                          {quiz.title}
                        </h3>
                        <p className="mt-2 text-sm text-zinc-400">
                          {quiz.description}
                        </p>

                        {myAttempt && user.role === "student" && (
                          <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 flex items-center justify-between">
                            <span>
                              Last attempt:{" "}
                              <strong>
                                {myAttempt.score}/{myAttempt.totalMarks} (
                                {myAttempt.percentage}%)
                              </strong>
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                                myAttempt.answersReleased
                                  ? "bg-emerald-500/25 text-emerald-300"
                                  : "bg-zinc-800 text-zinc-300"
                              }`}
                            >
                              {myAttempt.answersReleased
                                ? "Right Answers Released"
                                : "Pending Teacher Review"}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-5 pt-4 border-t border-zinc-800/80 flex items-center justify-between">
                        <span className="text-xs text-zinc-500">
                          Batch: {quiz.batch}
                        </span>
                        <button
                          type="button"
                          onClick={() => startQuiz(quiz)}
                          className="gold-btn rounded-xl px-4 py-2 text-xs cursor-pointer"
                        >
                          {myAttempt ? "Re-Attempt Quiz" : "Start Quiz"}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* PAPERS TAB */}
          {tab === "papers" && (
            <div className="grid gap-5 md:grid-cols-2">
              {filteredPapers.length === 0 ? (
                <div className="col-span-full gold-card rounded-2xl p-10 text-center text-sm text-zinc-400">
                  No question papers found.
                </div>
              ) : (
                filteredPapers.map((paper) => {
                  const mySub = paperSubmissions.find((s) => s.paperId === paper.id);
                  return (
                    <div
                      key={paper.id}
                      className="gold-card flex flex-col justify-between rounded-2xl p-6"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider">
                          <span className="rounded-full bg-sky-500/15 px-2.5 py-1 text-sky-300 border border-sky-500/25">
                            {paper.examType} &bull; {paper.branch}
                          </span>
                          <span className="text-amber-300">
                            Max {paper.maxMarks} Marks
                          </span>
                        </div>

                        <h3 className="mt-3 text-xl font-bold text-amber-100">
                          {paper.title}
                        </h3>
                        <p className="mt-2 text-sm text-zinc-400">
                          {paper.description}
                        </p>

                        {mySub && user.role === "student" && (
                          <div className="mt-4 rounded-xl border border-sky-500/25 bg-sky-500/10 px-3.5 py-2.5 text-xs text-sky-200">
                            {mySub.status === "reviewed" ? (
                              <span>
                                Checked by Anuj Sir:{" "}
                                <strong>
                                  {mySub.marksAwarded ?? 0}/{mySub.maxMarks}
                                </strong>
                                {mySub.teacherFeedback
                                  ? ` — "${mySub.teacherFeedback}"`
                                  : ""}
                              </span>
                            ) : (
                              <span>
                                Answer sheet submitted — awaiting Anuj Sir&apos;s
                                checking.
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="mt-5 pt-4 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-2">
                          {paper.fileUrl && (
                            <a
                              href={
                                paper.fileUrl.startsWith("/api/files/")
                                  ? `${paper.fileUrl}?download=1`
                                  : paper.fileUrl
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Question Paper
                            </a>
                          )}
                          {paper.solutionPublished && paper.solutionFileUrl && (
                            <a
                              href={
                                paper.solutionFileUrl.startsWith("/api/files/")
                                  ? `${paper.solutionFileUrl}?download=1`
                                  : paper.solutionFileUrl
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Official Solution
                            </a>
                          )}
                        </div>

                        {user.role === "student" && (
                          <button
                            type="button"
                            onClick={() => {
                              setSubmittingPaper(paper);
                              setPaperNotice("");
                            }}
                            className="gold-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs cursor-pointer"
                          >
                            <Send className="h-3.5 w-3.5" />
                            {mySub ? "Resubmit Answers" : "Submit Answers"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </>
      )}

      {/* NOTE READER MODAL */}
      {readingNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="gold-card max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-amber-500/20 pb-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  {readingNote.branch} &bull; {readingNote.batch}
                </div>
                <h2 className="mt-1 text-2xl font-bold text-amber-100">
                  {readingNote.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReadingNote(null)}
                className="rounded-lg border border-zinc-700 p-2 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 whitespace-pre-wrap text-sm leading-7 text-zinc-200 font-sans">
              {readingNote.content}
            </div>

            {readingNote.fileUrl && (
              <div className="mt-6 border-t border-zinc-800 pt-4 flex justify-end">
                <a
                  href={
                    readingNote.fileUrl.startsWith("/api/files/")
                      ? `${readingNote.fileUrl}?download=1`
                      : readingNote.fileUrl
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs"
                >
                  <Download className="h-4 w-4" />
                  Download Attached File ({readingNote.fileName || "PDF"})
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ACTIVE QUIZ RUNNER MODAL */}
      {activeQuiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
          <div className="gold-card max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-6 sm:p-8">
            <div className="sticky top-0 z-10 -mx-6 -mt-6 mb-6 flex items-center justify-between border-b border-amber-500/20 bg-[#12141c] px-6 py-4 sm:-mx-8 sm:-mt-8 sm:px-8">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  {activeQuiz.branch}
                </div>
                <h2 className="text-lg font-bold text-white">{activeQuiz.title}</h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-200">
                  <Clock className="h-3.5 w-3.5" />
                  {formatTime(secondsLeft)}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveQuiz(null)}
                  className="rounded-lg border border-zinc-700 p-2 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {activeQuiz.questions.map((q, index) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-zinc-800 bg-black/40 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-sm font-semibold text-zinc-100">
                      <span className="mr-2 text-amber-400">Q{index + 1}.</span>
                      {q.prompt}
                    </div>
                    <span className="shrink-0 rounded bg-zinc-800 px-2 py-0.5 text-[11px] text-amber-300">
                      {q.marks} Marks
                    </span>
                  </div>

                  {q.type === "mcq" ? (
                    <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                      {q.options.map((opt) => {
                        const selected = quizAnswers[q.id] === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: opt }))
                            }
                            className={`rounded-xl border px-4 py-3 text-left text-sm transition cursor-pointer ${
                              selected
                                ? "border-amber-400 bg-amber-500/20 text-amber-100 font-semibold"
                                : "border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-zinc-700"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <textarea
                      rows={3}
                      value={quizAnswers[q.id] || ""}
                      onChange={(e) =>
                        setQuizAnswers((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      placeholder="Write your clear step-by-step Chemistry answer..."
                      className="mt-4 w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-zinc-800 pt-5">
              <span className="text-xs text-zinc-400">
                Answered {Object.keys(quizAnswers).length} of{" "}
                {activeQuiz.questions.length} questions
              </span>
              <button
                type="button"
                disabled={submittingQuiz}
                onClick={handleSubmitQuiz}
                className="gold-btn rounded-xl px-6 py-2.5 text-sm cursor-pointer disabled:opacity-60"
              >
                {submittingQuiz ? "Submitting..." : "Submit Quiz for Evaluation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAPER ANSWER SUBMISSION MODAL */}
      {submittingPaper && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmitPaper}
            className="gold-card w-full max-w-xl rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold uppercase text-sky-400">
                  Submit Paper Answers
                </div>
                <h3 className="text-lg font-bold text-white">
                  {submittingPaper.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSubmittingPaper(null)}
                className="rounded-lg border border-zinc-700 p-1.5 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {paperNotice && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                {paperNotice}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Written Answers / Equations / Summary
              </label>
              <textarea
                rows={5}
                value={paperAnswerText}
                onChange={(e) => setPaperAnswerText(e.target.value)}
                placeholder="Type your question-wise solutions or notes for Anuj Sir..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Attach Answer Sheet PDF / Photo (Max 3.5 MB) or Paste Link
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <label className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingAnswerFile ? "Uploading..." : "Upload File"}
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.txt"
                    onChange={handleAnswerFileUpload}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={paperFileUrl}
                  onChange={(e) => setPaperFileUrl(e.target.value)}
                  placeholder="Or paste Google Drive / PDF URL"
                  className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none"
                />
              </div>
              {paperFileName && (
                <div className="mt-1.5 text-xs text-emerald-300">
                  Attached: {paperFileName}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSubmittingPaper(null)}
                className="rounded-xl border border-zinc-700 px-4 py-2 text-xs text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="gold-btn rounded-xl px-5 py-2 text-xs cursor-pointer"
              >
                Submit to Teacher
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
