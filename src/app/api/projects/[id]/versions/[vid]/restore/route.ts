import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; vid: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id: projectId, vid } = await params;

  const project = await prisma.project.findFirst({ where: { id: projectId, userId: session.user.id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const version = await prisma.version.findFirst({ where: { id: vid, projectId } });
  if (!version) return NextResponse.json({ error: "Version not found" }, { status: 404 });

  const snapshot = JSON.parse(version.snapshot);

  // Restore project fields
  await prisma.project.update({
    where: { id: projectId },
    data: {
      title: snapshot.project.title,
      outline: snapshot.project.outline,
      theme: snapshot.project.theme,
      status: snapshot.project.status,
    },
  });

  // Replace slides
  await prisma.slide.deleteMany({ where: { projectId } });
  if (snapshot.slides?.length) {
    await prisma.$transaction(
      snapshot.slides.map((s: {
        title: string;
        subtitle?: string;
        layout: string;
        points: string[];
        notes?: string;
        order: number;
        sketchPath?: string;
        media?: unknown[];
        chatHistory?: unknown[];
      }) =>
        prisma.slide.create({
          data: {
            projectId,
            order: s.order,
            title: s.title,
            subtitle: s.subtitle ?? null,
            layout: s.layout,
            points: JSON.stringify(s.points ?? []),
            notes: s.notes ?? null,
            sketchPath: s.sketchPath ?? null,
            media: JSON.stringify(s.media ?? []),
            chatHistory: JSON.stringify(s.chatHistory ?? []),
          },
        })
      )
    );
  }

  return NextResponse.json({ success: true });
}
