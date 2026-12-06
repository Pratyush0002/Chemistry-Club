import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const file = await db.getFileById(id);
  if (!file) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  const url = new URL(request.url);
  const download = url.searchParams.get("download") === "1";
  const buffer = Buffer.from(file.dataBase64, "base64");
  const safeName = file.name.replace(/["\r\n]/g, "_");

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": file.mimeType || "application/octet-stream",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${safeName}"`,
      "Content-Length": String(buffer.length),
    },
  });
}
