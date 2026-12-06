import { NextResponse } from "next/server";
import { getCurrentSession, toSafeUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  const user = await db.findUserById(session.userId);
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  return NextResponse.json({ user: toSafeUser(user) });
}
