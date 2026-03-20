import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toSlideData } from "@/lib/utils";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const projects = await prisma.project.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    include: { slides: { orderBy: { order: "asc" } }, _count: { select: { slides: true, versions: true } } },
  });

  return NextResponse.json(projects.map((p) => ({
    id: p.id,
    title: p.title,
    outline: p.outline,
    theme: p.theme,
    status: p.status,
    slideCount: p._count.slides,
    versionCount: p._count.versions,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  })));
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { title, outline, theme } = await req.json();
  if (!title || !outline) {
    return NextResponse.json({ error: "Title and outline required" }, { status: 400 });
  }

  const project = await prisma.project.create({
    data: {
      userId: session.user.id,
      title,
      outline,
      theme: theme ?? "warm-gradient",
      status: "draft",
    },
    include: { slides: true },
  });

  return NextResponse.json({
    ...project,
    slides: project.slides.map(toSlideData),
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  });
}
