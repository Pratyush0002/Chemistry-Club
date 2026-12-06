import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ChemistryBranch, StudyNote } from "@/lib/types";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Please log in to view notes." }, { status: 401 });
  }
  const notes = await db.getNotes();
  return NextResponse.json({ notes });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "teacher") {
    return NextResponse.json(
      { error: "Only teachers can upload study notes." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Note title is required." }, { status: 400 });
    }

    const now = new Date().toISOString();
    const note: StudyNote = {
      id: `note-${crypto.randomUUID()}`,
      title,
      branch: (body.branch as ChemistryBranch) || "General Chemistry",
      batch: String(body.batch || "All Batches").trim(),
      description: String(body.description || "").trim(),
      content: String(body.content || "").trim(),
      fileName: body.fileName ? String(body.fileName) : undefined,
      fileUrl: body.fileUrl ? String(body.fileUrl).trim() : undefined,
      createdBy: session.userId,
      createdByName: session.name,
      createdAt: now,
      updatedAt: now,
    };

    await db.upsertNote(note);
    return NextResponse.json({ note }, { status: 201 });
  } catch (err) {
    console.error("Create note error:", err);
    return NextResponse.json({ error: "Failed to save note." }, { status: 500 });
  }
}
