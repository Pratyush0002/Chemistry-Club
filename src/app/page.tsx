import Image from "next/image";
import Link from "next/link";
import {
  Atom,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  FlaskConical,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getCurrentSession();
  const [notes, quizzes, papers] = await Promise.all([
    db.getNotes(),
    db.getQuizzes(),
    db.getPapers(),
  ]);

  const dashboardLink =
    session?.role === "teacher"
      ? "/teacher"
      : session?.role === "student"
        ? "/student"
        : "/login";

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        initialUser={
          session
            ? {
                id: session.userId,
                name: session.name,
                email: session.email,
                role: session.role,
                batch: session.batch,
                createdAt: "",
              }
            : null
        }
      />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-amber-500/15 py-16 sm:py-24">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(229,184,75,0.14),transparent_45%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-amber-300 uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Explore • Experiment • Innovate
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.1]">
                <span className="gold-gradient-text">Chemistry Club</span>
                <span className="mt-2 block text-2xl font-semibold text-zinc-200 sm:text-3xl">
                  By Anuj Sir — Science for a Better Tomorrow
                </span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
                An integrated Chemistry learning hub connecting{" "}
                <strong className="text-amber-300">Anuj Sir&apos;s Teacher Portal</strong>{" "}
                and the{" "}
                <strong className="text-amber-300">Student Dashboard</strong>. Access
                curated Study Notes, attempt timed Chemistry Quizzes, download &amp;
                submit Question Papers, and receive verified right answers with
                detailed teacher feedback.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={session ? "/study-material" : "/login"}
                  className="gold-btn inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm shadow-[0_0_30px_rgba(229,184,75,0.3)]"
                >
                  <BookOpen className="h-4 w-4" />
                  {session ? "Open Study Material" : "Student & Teacher Login"}
                </Link>
                <Link
                  href={dashboardLink}
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-500/35 bg-zinc-900/90 px-6 py-3.5 text-sm font-semibold text-amber-200 hover:bg-amber-500/10 transition"
                >
                  {session?.role === "teacher" ? (
                    <>
                      <ShieldCheck className="h-4 w-4 text-amber-400" />
                      Go to Teacher Dashboard
                    </>
                  ) : session?.role === "student" ? (
                    <>
                      <GraduationCap className="h-4 w-4 text-amber-400" />
                      Go to Student Dashboard
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4 text-amber-400" />
                      Teacher Portal (Anuj Sir)
                    </>
                  )}
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 max-w-lg">
                <div className="rounded-xl border border-amber-500/20 bg-zinc-900/70 p-3.5 text-center">
                  <div className="text-2xl font-bold text-amber-300">{notes.length}</div>
                  <div className="text-xs text-zinc-400">Study Notes</div>
                </div>
                <div className="rounded-xl border border-amber-500/20 bg-zinc-900/70 p-3.5 text-center">
                  <div className="text-2xl font-bold text-amber-300">
                    {quizzes.filter((q) => q.published).length}
                  </div>
                  <div className="text-xs text-zinc-400">Active Quizzes</div>
                </div>
                <div className="rounded-xl border border-amber-500/20 bg-zinc-900/70 p-3.5 text-center">
                  <div className="text-2xl font-bold text-amber-300">{papers.length}</div>
                  <div className="text-xs text-zinc-400">Exam Papers</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="relative flex flex-col items-center">
                <div className="absolute -inset-6 rounded-full bg-amber-500/15 blur-3xl" />
                <div className="relative h-72 w-72 sm:h-96 sm:w-96 overflow-hidden rounded-full border-2 border-amber-400/60 shadow-[0_0_60px_rgba(229,184,75,0.28)] bg-black">
                  <Image
                    src="/logo.jpg"
                    alt="Chemistry Club By Anuj Sir Official Emblem"
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Study Material 3-Pillar Section */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                Study Material Section
              </div>
              <h2 className="font-display mt-1 text-3xl font-bold text-white">
                Notes, Quizzes &amp; Question Papers
              </h2>
            </div>
            <Link
              href={session ? "/study-material" : "/login"}
              className="text-sm font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              Login to access full materials &rarr;
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="gold-card rounded-2xl p-6 transition">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/30">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-amber-100">Notes</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Chapter-wise Organic, Inorganic, and Physical Chemistry notes
                uploaded by Anuj Sir. Read online with formatted formulas or download
                attached PDFs anytime.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-amber-300/90">
                <CheckCircle2 className="h-4 w-4" />
                <span>{notes.length} Notes Ready</span>
              </div>
            </div>

            <div className="gold-card rounded-2xl p-6 transition">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <FlaskConical className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-amber-100">Quizzes</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Interactive MCQ and short-answer Chemistry quizzes with timer
                tracking, instant submission, and teacher-verified right answers
                &amp; step-by-step explanations.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-emerald-300/90">
                <CheckCircle2 className="h-4 w-4" />
                <span>{quizzes.filter((q) => q.published).length} Interactive Quizzes</span>
              </div>
            </div>

            <div className="gold-card rounded-2xl p-6 transition">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300 border border-sky-500/30">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-amber-100">Papers</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                JEE, NEET &amp; Board previous-year and mock test papers. Download
                question papers, submit your written solutions, and unlock official
                answer keys.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-sky-300/90">
                <CheckCircle2 className="h-4 w-4" />
                <span>{papers.length} Papers Available</span>
              </div>
            </div>
          </div>
        </section>

        {/* Integrated Teacher & Student Dashboards */}
        <section className="border-t border-amber-500/15 bg-[#0b0c12]/80 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-10 text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-400">
                <Atom className="h-4 w-4" />
                Integrated Dual-Dashboard System
              </div>
              <h2 className="font-display mt-2 text-3xl font-bold text-white">
                Teacher Uploads &amp; Evaluates. Students Learn &amp; Grow.
              </h2>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              {/* Teacher Dashboard Card */}
              <div className="gold-card rounded-2xl p-7">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-amber-200">
                        Teacher Dashboard (Anuj Sir)
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Upload, Analyze, Check Results &amp; Publish Right Answers
                      </p>
                    </div>
                  </div>
                </div>
                <ul className="space-y-3 text-sm text-zinc-300 mt-5">
                  <li className="flex items-start gap-2.5">
                    <UploadCloud className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      Upload <strong>Notes</strong> (PDF/URL/Markdown), build{" "}
                      <strong>Quizzes</strong>, and publish{" "}
                      <strong>Question Papers &amp; Answer Keys</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <BarChart3 className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      Real-time <strong>Class Analytics</strong>: average score,
                      student-wise progress, and question-by-question accuracy rate.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <ClipboardCheck className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      Check every student&apos;s answers, adjust marks, enter the{" "}
                      <strong>Right Answer &amp; Explanation</strong>, and release
                      checked results directly to the Student Dashboard.
                    </span>
                  </li>
                </ul>
                <div className="mt-6">
                  <Link
                    href="/login?role=teacher"
                    className="gold-btn inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm"
                  >
                    Teacher Login &rarr;
                  </Link>
                </div>
              </div>

              {/* Student Dashboard Card */}
              <div className="gold-card rounded-2xl p-7">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      <GraduationCap className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-emerald-200">
                        Student Dashboard
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Access Everything After Login &amp; Track Results
                      </p>
                    </div>
                  </div>
                </div>
                <ul className="space-y-3 text-sm text-zinc-300 mt-5">
                  <li className="flex items-start gap-2.5">
                    <BookOpen className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      Browse &amp; search all <strong>Notes</strong>,{" "}
                      <strong>Quizzes</strong>, and <strong>Papers</strong> uploaded
                      by Anuj Sir in one place.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <FlaskConical className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      Attempt interactive timed quizzes and submit paper answer
                      sheets directly from your dashboard.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      View your scores, compare your answer against{" "}
                      <strong>Anuj Sir&apos;s Right Answer</strong>, and read
                      personalized teacher feedback.
                    </span>
                  </li>
                </ul>
                <div className="mt-6">
                  <Link
                    href="/login?role=student"
                    className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-5 py-2.5 text-sm font-semibold text-emerald-200 hover:bg-emerald-500/25 transition"
                  >
                    Student Login / Register &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-amber-500/15 bg-[#060608] py-6 text-center text-xs text-zinc-500">
        <p>
          &copy; {new Date().getFullYear()} <span className="text-amber-300">Chemistry Club</span>{" "}
          by Anuj Sir &bull; Explore • Experiment • Innovate
        </p>
      </footer>
    </div>
  );
}
