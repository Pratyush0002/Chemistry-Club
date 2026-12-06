import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ChemistryBranch, QuestionPaper } from "@/lib/types";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Please log in to view papers." }, { status: 401 });
  }
  const papers = await db.getPapers();
  const safePapers =
    session.role === "teacher"
      ? papers
      : papers.map((p) =>
          p.solutionPublished
            ? p
            : { ...p, solutionFileName: undefined, solutionFileUrl: undefined }
        );
  return NextResponse.json({ papers: safePapers });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "teacher") {
    return NextResponse.json(
      { error: "Only teachers can upload question papers." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Paper title is required." }, { status: 400 });
    }

    const paper: QuestionPaper = {
      id: `paper-${crypto.randomUUID()}`,
      title,
      branch: (body.branch as ChemistryBranch) || "General Chemistry",
      batch: String(body.batch || "All Batches").trim(),
      examType: String(body.examType || "Practice Paper").trim(),
      maxMarks: Math.max(1, Number(body.maxMarks) || 50),
      description: String(body.description || "").trim(),
      fileName: body.fileName ? String(body.fileName) : undefined,
      fileUrl: body.fileUrl ? String(body.fileUrl).trim() : undefined,
      solutionFileName: body.solutionFileName ? String(body.solutionFileName) : undefined,
      solutionFileUrl: body.solutionFileUrl ? String(body.solutionFileUrl).trim() : undefined,
      solutionPublished: Boolean(body.solutionPublished),
      createdBy: session.userId,
      createdByName: session.name,
      createdAt: new Date().toISOString(),
    };

    await db.upsertPaper(paper);
    return NextResponse.json({ paper }, { status: 201 });
  } catch (err) {
    console.error("Create paper error:", err);
    return NextResponse.json({ error: "Failed to save question paper." }, { status: 500 });
  }
}
