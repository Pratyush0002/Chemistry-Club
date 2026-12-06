import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import type { QuestionEvaluation, QuizAttempt } from "@/lib/types";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const [attempts, quizzes] = await Promise.all([db.getAttempts(), db.getQuizzes()]);
  const quizMap = new Map(quizzes.map((q) => [q.id, q]));

  if (session.role === "teacher") {
    const enriched = attempts.map((a) => {
      const quiz = quizMap.get(a.quizId);
      return {
        ...a,
        quizQuestions: quiz?.questions || [],
      };
    });
    return NextResponse.json({ attempts: enriched });
  }

  const studentAttempts = attempts
    .filter((a) => a.studentId === session.userId)
    .map((a) => {
      const quiz = quizMap.get(a.quizId);
      const qMap = new Map((quiz?.questions || []).map((q) => [q.id, q]));
      return {
        ...a,
        evaluations: a.evaluations.map((ev) => {
          const q = qMap.get(ev.questionId);
          return {
            ...ev,
            questionPrompt: q?.prompt || "",
            questionType: q?.type || "mcq",
            options: q?.options || [],
            teacherRightAnswer: a.answersReleased
              ? ev.teacherRightAnswer || q?.correctAnswer || ""
              : undefined,
            teacherExplanation: a.answersReleased
              ? ev.teacherExplanation || q?.explanation || ""
              : undefined,
          };
        }),
      };
    });

  return NextResponse.json({ attempts: studentAttempts });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const quizId = String(body.quizId || "");
    const answers = (body.answers || {}) as Record<string, string>;

    const quiz = await db.getQuizById(quizId);
    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
    }

    let score = 0;
    let totalMarks = 0;

    const evaluations: QuestionEvaluation[] = quiz.questions.map((q) => {
      totalMarks += q.marks;
      const rawStudentAns = String(answers[q.id] || "").trim();
      const isExactMatch =
        rawStudentAns.length > 0 &&
        rawStudentAns.toLowerCase() === q.correctAnswer.trim().toLowerCase();

      const isCorrect = q.type === "mcq" ? isExactMatch : isExactMatch;
      const marksAwarded = isCorrect ? q.marks : 0;
      score += marksAwarded;

      return {
        questionId: q.id,
        studentAnswer: rawStudentAns,
        isCorrect,
        marksAwarded,
        maxMarks: q.marks,
        teacherRightAnswer: quiz.showAnswersImmediately ? q.correctAnswer : undefined,
        teacherExplanation: quiz.showAnswersImmediately ? q.explanation : undefined,
      };
    });

    const hasShortQuestions = quiz.questions.some((q) => q.type === "short");
    const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;

    const attempt: QuizAttempt = {
      id: `attempt-${crypto.randomUUID()}`,
      quizId: quiz.id,
      quizTitle: quiz.title,
      studentId: session.userId,
      studentName: session.name,
      studentEmail: session.email,
      studentBatch: session.batch || "Student",
      answers,
      evaluations,
      score,
      totalMarks,
      percentage,
      status: quiz.showAnswersImmediately && !hasShortQuestions ? "reviewed" : "submitted",
      answersReleased: quiz.showAnswersImmediately,
      teacherFeedback: "",
      submittedAt: new Date().toISOString(),
      reviewedAt:
        quiz.showAnswersImmediately && !hasShortQuestions
          ? new Date().toISOString()
          : undefined,
    };

    await db.upsertAttempt(attempt);

    return NextResponse.json({ attempt }, { status: 201 });
  } catch (err) {
    console.error("Submit attempt error:", err);
    return NextResponse.json({ error: "Failed to submit quiz." }, { status: 500 });
  }
}
