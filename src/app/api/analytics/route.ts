import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { db, getStorageMode } from "@/lib/db";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || session.role !== "teacher") {
    return NextResponse.json({ error: "Teacher access required." }, { status: 403 });
  }

  const [users, notes, papers, quizzes, attempts, paperSubmissions] =
    await Promise.all([
      db.getUsers(),
      db.getNotes(),
      db.getPapers(),
      db.getQuizzes(),
      db.getAttempts(),
      db.getPaperSubmissions(),
    ]);

  const students = users
    .filter((u) => u.role === "student")
    .map((u) => {
      const studentAttempts = attempts.filter((a) => a.studentId === u.id);
      const avgPct =
        studentAttempts.length > 0
          ? Math.round(
              studentAttempts.reduce((sum, a) => sum + a.percentage, 0) /
                studentAttempts.length
            )
          : 0;
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        batch: u.batch || "Student",
        attemptsCount: studentAttempts.length,
        avgPercentage: avgPct,
      };
    });

  const avgClassScore =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length
        )
      : 0;

  const pendingReviews =
    attempts.filter((a) => a.status === "submitted" || !a.answersReleased).length +
    paperSubmissions.filter((s) => s.status === "submitted").length;

  const quizBreakdown = quizzes.map((q) => {
    const qAttempts = attempts.filter((a) => a.quizId === q.id);
    const avgPct =
      qAttempts.length > 0
        ? Math.round(
            qAttempts.reduce((sum, a) => sum + a.percentage, 0) / qAttempts.length
          )
        : 0;

    const questionStats = q.questions.map((question) => {
      let correctCount = 0;
      let totalCount = 0;
      for (const att of qAttempts) {
        const ev = att.evaluations.find((e) => e.questionId === question.id);
        if (ev) {
          totalCount += 1;
          if (ev.isCorrect) correctCount += 1;
        }
      }
      return {
        questionId: question.id,
        prompt: question.prompt,
        correctRate:
          totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0,
        attempts: totalCount,
      };
    });

    return {
      quizId: q.id,
      title: q.title,
      branch: q.branch,
      attemptsCount: qAttempts.length,
      avgPercentage: avgPct,
      questionStats,
    };
  });

  return NextResponse.json({
    storageMode: getStorageMode(),
    summary: {
      totalStudents: students.length,
      totalNotes: notes.length,
      totalPapers: papers.length,
      totalQuizzes: quizzes.length,
      totalAttempts: attempts.length,
      totalPaperSubmissions: paperSubmissions.length,
      avgClassScore,
      pendingReviews,
    },
    students,
    quizBreakdown,
  });
}
