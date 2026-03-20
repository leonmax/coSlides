import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toSlideData } from "@/lib/utils";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id: projectId } = await params;

  const project = await prisma.project.findFirst({ where: { id: projectId, userId: session.user.id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  // Support bulk creation (array) or single slide
  if (Array.isArray(body)) {
    // Delete existing slides and replace with new batch
    await prisma.slide.deleteMany({ where: { projectId } });
    const slides = await prisma.$transaction(
      body.map((s, idx) =>
        prisma.slide.create({
          data: {
            projectId,
            order: s.order ?? idx + 1,
            title: s.title,
            subtitle: s.subtitle ?? null,
            layout: s.layout ?? "bullet",
            points: JSON.stringify(s.points ?? []),
            notes: s.notes ?? null,
          },
        })
      )
    );
    await prisma.project.update({ where: { id: projectId }, data: { status: "ready" } });
    return NextResponse.json(slides.map(toSlideData));
  }

  // Single slide creation
  const maxOrder = await prisma.slide.aggregate({ where: { projectId }, _max: { order: true } });
  const slide = await prisma.slide.create({
    data: {
      projectId,
      order: (maxOrder._max.order ?? 0) + 1,
      title: body.title ?? "New Slide",
      subtitle: body.subtitle ?? null,
      layout: body.layout ?? "bullet",
      points: JSON.stringify(body.points ?? []),
      notes: body.notes ?? null,
    },
  });
  return NextResponse.json(toSlideData(slide));
}
