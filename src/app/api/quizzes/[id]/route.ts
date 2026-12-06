import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session || session.role !== "teacher") {
    return NextResponse.json({ error: "Teacher access required." }, { status: 403 });
  }
  const { id } = await context.params;
  const quiz = await db.getQuizById(id);
  if (!quiz) {
    return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
  }
  const body = await request.json();
  const updated = {
    ...quiz,
    published: typeof body.published === "boolean" ? body.published : quiz.published,
    showAnswersImmediately:
      typeof body.showAnswersImmediately === "boolean"
        ? body.showAnswersImmediately
        : quiz.showAnswersImmediately,
  };
  await db.upsertQuiz(updated);
  return NextResponse.json({ quiz: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session || session.role !== "teacher") {
    return NextResponse.json({ error: "Teacher access required." }, { status: 403 });
  }
  const { id } = await context.params;
  await db.deleteQuiz(id);
  return NextResponse.json({ ok: true });
}
