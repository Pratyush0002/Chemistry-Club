import { NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieConfig,
  hashPassword,
  toSafeUser,
} from "@/lib/auth";
import { db } from "@/lib/db";
import type { User, UserRole } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const batch = String(body.batch || "Class 12").trim();
    const requestedRole: UserRole =
      body.role === "teacher" ? "teacher" : "student";
    const teacherCode = String(body.teacherCode || "").trim();

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        { error: "Name, valid email, and password (min 6 chars) are required." },
        { status: 400 }
      );
    }

    if (requestedRole === "teacher") {
      const expectedCode = process.env.TEACHER_ACCESS_CODE || "ANUJ-SIR-CLUB";
      if (teacherCode !== expectedCode) {
        return NextResponse.json(
          { error: "Invalid Teacher Access Code." },
          { status: 403 }
        );
      }
    }

    const existing = await db.findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const user: User = {
      id: `user-${crypto.randomUUID()}`,
      name,
      email,
      role: requestedRole,
      batch: requestedRole === "teacher" ? "Faculty" : batch,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    await db.createUser(user);

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      batch: user.batch,
    });

    const response = NextResponse.json({ user: toSafeUser(user) }, { status: 201 });
    response.cookies.set(getSessionCookieConfig(token));
    return response;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
