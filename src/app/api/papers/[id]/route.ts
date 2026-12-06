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
  const papers = await db.getPapers();
  const existing = papers.find((p) => p.id === id);
  if (!existing) {
    return NextResponse.json({ error: "Paper not found." }, { status: 404 });
  }

  const body = await request.json();
  const updated = {
    ...existing,
    solutionPublished:
      typeof body.solutionPublished === "boolean"
        ? body.solutionPublished
        : existing.solutionPublished,
    solutionFileName:
      body.solutionFileName !== undefined
        ? body.solutionFileName
        : existing.solutionFileName,
    solutionFileUrl:
      body.solutionFileUrl !== undefined
        ? body.solutionFileUrl
        : existing.solutionFileUrl,
  };
  await db.upsertPaper(updated);
  return NextResponse.json({ paper: updated });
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
  await db.deletePaper(id);
  return NextResponse.json({ ok: true });
}
