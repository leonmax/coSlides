import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toSlideData } from "@/lib/utils";
import path from "path";
import fs from "fs/promises";
import { existsSync } from "fs";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id: slideId } = await params;

  const slide = await prisma.slide.findFirst({
    where: { id: slideId, project: { userId: session.user.id } },
  });
  if (!slide) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const formData = await req.formData();
  const file = formData.get("file") as File;
  const uploadType = (formData.get("type") as string) || "media"; // "sketch" or "media"

  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  const ext = path.extname(file.name) || ".bin";
  const fileName = `${slideId}-${uploadType}-${Date.now()}${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads", slide.projectId);

  if (!existsSync(uploadDir)) {
    await fs.mkdir(uploadDir, { recursive: true });
  }

  const filePath = path.join(uploadDir, fileName);
  const arrayBuffer = await file.arrayBuffer();
  await fs.writeFile(filePath, Buffer.from(arrayBuffer));

  const publicPath = `/uploads/${slide.projectId}/${fileName}`;

  let updated;
  if (uploadType === "sketch") {
    updated = await prisma.slide.update({
      where: { id: slideId },
      data: { sketchPath: publicPath },
    });
  } else {
    const currentMedia = JSON.parse(slide.media || "[]");
    const fileType = file.type.startsWith("video") ? "video" : "image";
    currentMedia.push({ type: fileType, path: publicPath, caption: "" });
    updated = await prisma.slide.update({
      where: { id: slideId },
      data: { media: JSON.stringify(currentMedia) },
    });
  }

  return NextResponse.json({ path: publicPath, slide: toSlideData(updated) });
}
