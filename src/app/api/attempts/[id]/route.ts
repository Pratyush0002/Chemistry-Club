import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import type { QuestionEvaluation } from "@/lib/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session || session.role !== "teacher") {
    return NextResponse.json(
      { error: "Only teachers can review and publish results." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const attempt = await db.getAttemptById(id);
  if (!attempt) {
    return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const quiz = await db.getQuizById(attempt.quizId);
    const qMap = new Map((quiz?.questions || []).map((q) => [q.id, q]));

    const incomingEvals = Array.isArray(body.evaluations)
      ? (body.evaluations as Partial<QuestionEvaluation>[])
      : null;

    const updatedEvaluations: QuestionEvaluation[] = attempt.evaluations.map((ev) => {
      const patch = incomingEvals?.find((p) => p.questionId === ev.questionId);
      const q = qMap.get(ev.questionId);
      const maxMarks = ev.maxMarks || q?.marks || 4;
      const marksAwarded =
        patch && typeof patch.marksAwarded === "number"
          ? Math.max(0, Math.min(maxMarks, patch.marksAwarded))
          : ev.marksAwarded;
      const isCorrect =
        patch && typeof patch.isCorrect === "boolean"
          ? patch.isCorrect
          : marksAwarded > 0;

      return {
        ...ev,
        marksAwarded,
        isCorrect,
        teacherRightAnswer:
          patch?.teacherRightAnswer !== undefined
            ? String(patch.teacherRightAnswer)
            : ev.teacherRightAnswer || q?.correctAnswer || "",
        teacherExplanation:
          patch?.teacherExplanation !== undefined
            ? String(patch.teacherExplanation)
            : ev.teacherExplanation || q?.explanation || "",
      };
    });

    const score = updatedEvaluations.reduce((sum, e) => sum + e.marksAwarded, 0);
    const totalMarks = updatedEvaluations.reduce((sum, e) => sum + e.maxMarks, 0);
    const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;

    const updated = {
      ...attempt,
      evaluations: updatedEvaluations,
      score,
      totalMarks,
      percentage,
      teacherFeedback:
        body.teacherFeedback !== undefined
          ? String(body.teacherFeedback)
          : attempt.teacherFeedback,
      answersReleased:
        typeof body.answersReleased === "boolean"
          ? body.answersReleased
          : true,
      status: "reviewed" as const,
      reviewedAt: new Date().toISOString(),
    };

    await db.upsertAttempt(updated);
    return NextResponse.json({ attempt: updated });
  } catch (err) {
    console.error("Review attempt error:", err);
    return NextResponse.json({ error: "Failed to save review." }, { status: 500 });
  }
}
