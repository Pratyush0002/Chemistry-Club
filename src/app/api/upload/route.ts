import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";

const MAX_BYTES = 3.5 * 1024 * 1024; // 3.5 MB safe limit for Vercel Serverless

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        {
          error:
            "File exceeds 3.5 MB upload limit. For larger PDFs, paste a Google Drive or PDF URL instead.",
        },
        { status: 413 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const id = `file-${crypto.randomUUID()}`;
    const mimeType = file.type || "application/octet-stream";

    await db.saveFile({
      id,
      name: file.name,
      mimeType,
      size: file.size,
      dataBase64: base64,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      fileId: id,
      fileName: file.name,
      fileUrl: `/api/files/${id}`,
      size: file.size,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Failed to process file upload." },
      { status: 500 }
    );
  }
}
