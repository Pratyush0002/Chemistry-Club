import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session || session.role !== "teacher") {
    return NextResponse.json({ error: "Teacher access required." }, { status: 403 });
  }
  const { id } = await context.params;
  await db.deleteNote(id);
  return NextResponse.json({ ok: true });
}
