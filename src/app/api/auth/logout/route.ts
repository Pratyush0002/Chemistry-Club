import { NextResponse } from "next/server";
import { getClearCookieConfig } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(getClearCookieConfig());
  return response;
}
