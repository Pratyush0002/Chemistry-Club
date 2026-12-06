import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ChemistryBranch, Quiz, QuizQuestion } from "@/lib/types";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Please log in to view quizzes." }, { status: 401 });
  }

  const quizzes = await db.getQuizzes();
  if (session.role === "teacher") {
    return NextResponse.json({ quizzes });
  }

  const publishedQuizzes = quizzes
    .filter((q) => q.published)
    .map((q) => ({
      ...q,
      questions: q.questions.map((question) => ({
        id: question.id,
        type: question.type,
        prompt: question.prompt,
        options: question.options,
        marks: question.marks,
        correctAnswer: "",
        explanation: "",
      })),
    }));

  return NextResponse.json({ quizzes: publishedQuizzes });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "teacher") {
    return NextResponse.json(
      { error: "Only teachers can create quizzes." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const rawQuestions = Array.isArray(body.questions) ? body.questions : [];

    if (!title || rawQuestions.length === 0) {
      return NextResponse.json(
        { error: "Quiz title and at least one question are required." },
        { status: 400 }
      );
    }

    const questions: QuizQuestion[] = rawQuestions.map(
      (q: Partial<QuizQuestion>, idx: number) => ({
        id: q.id || `q-${Date.now()}-${idx + 1}`,
        type: q.type === "short" ? "short" : "mcq",
        prompt: String(q.prompt || "").trim(),
        options: Array.isArray(q.options)
          ? q.options.map((o) => String(o).trim()).filter(Boolean)
          : [],
        correctAnswer: String(q.correctAnswer || "").trim(),
        explanation: String(q.explanation || "").trim(),
        marks: Math.max(1, Number(q.marks) || 4),
      })
    );

    const quiz: Quiz = {
      id: `quiz-${crypto.randomUUID()}`,
      title,
      branch: (body.branch as ChemistryBranch) || "General Chemistry",
      batch: String(body.batch || "All Batches").trim(),
      description: String(body.description || "").trim(),
      durationMinutes: Math.max(1, Number(body.durationMinutes) || 15),
      showAnswersImmediately: Boolean(body.showAnswersImmediately),
      published: body.published !== false,
      questions,
      createdBy: session.userId,
      createdByName: session.name,
      createdAt: new Date().toISOString(),
    };

    await db.upsertQuiz(quiz);
    return NextResponse.json({ quiz }, { status: 201 });
  } catch (err) {
    console.error("Create quiz error:", err);
    return NextResponse.json({ error: "Failed to create quiz." }, { status: 500 });
  }
}
