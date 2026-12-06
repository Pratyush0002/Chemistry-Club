import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import type { PaperSubmission } from "@/lib/types";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const submissions = await db.getPaperSubmissions();
  if (session.role === "teacher") {
    return NextResponse.json({ submissions });
  }
  return NextResponse.json({
    submissions: submissions.filter((s) => s.studentId === session.userId),
  });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const paperId = String(body.paperId || "");
    const papers = await db.getPapers();
    const paper = papers.find((p) => p.id === paperId);
    if (!paper) {
      return NextResponse.json({ error: "Question paper not found." }, { status: 404 });
    }

    const answerText = String(body.answerText || "").trim();
    const fileUrl = body.fileUrl ? String(body.fileUrl).trim() : undefined;
    const fileName = body.fileName ? String(body.fileName).trim() : undefined;

    if (!answerText && !fileUrl) {
      return NextResponse.json(
        { error: "Please write your answers or attach an answer sheet file/link." },
        { status: 400 }
      );
    }

    const submission: PaperSubmission = {
      id: `psub-${crypto.randomUUID()}`,
      paperId: paper.id,
      paperTitle: paper.title,
      studentId: session.userId,
      studentName: session.name,
      studentEmail: session.email,
      studentBatch: session.batch || "Student",
      answerText,
      fileName,
      fileUrl,
      maxMarks: paper.maxMarks,
      status: "submitted",
      teacherFeedback: "",
      officialAnswerNotes: "",
      submittedAt: new Date().toISOString(),
    };

    await db.upsertPaperSubmission(submission);
    return NextResponse.json({ submission }, { status: 201 });
  } catch (err) {
    console.error("Paper submission error:", err);
    return NextResponse.json({ error: "Failed to submit paper." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "teacher") {
    return NextResponse.json({ error: "Teacher access required." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const id = String(body.id || "");
    const submissions = await db.getPaperSubmissions();
    const existing = submissions.find((s) => s.id === id);
    if (!existing) {
      return NextResponse.json({ error: "Submission not found." }, { status: 404 });
    }

    const marksAwarded =
      body.marksAwarded !== undefined
        ? Math.max(0, Math.min(existing.maxMarks, Number(body.marksAwarded) || 0))
        : existing.marksAwarded;

    const updated: PaperSubmission = {
      ...existing,
      marksAwarded,
      teacherFeedback:
        body.teacherFeedback !== undefined
          ? String(body.teacherFeedback)
          : existing.teacherFeedback,
      officialAnswerNotes:
        body.officialAnswerNotes !== undefined
          ? String(body.officialAnswerNotes)
          : existing.officialAnswerNotes,
      status: "reviewed",
      reviewedAt: new Date().toISOString(),
    };

    await db.upsertPaperSubmission(updated);
    return NextResponse.json({ submission: updated });
  } catch (err) {
    console.error("Grade paper error:", err);
    return NextResponse.json({ error: "Failed to grade paper." }, { status: 500 });
  }
}
