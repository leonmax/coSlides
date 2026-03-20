import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toSlideData } from "@/lib/utils";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id: projectId } = await params;

  const project = await prisma.project.findFirst({ where: { id: projectId, userId: session.user.id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const versions = await prisma.version.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(versions.map((v) => ({
    id: v.id,
    projectId: v.projectId,
    label: v.label,
    createdAt: v.createdAt.toISOString(),
  })));
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id: projectId } = await params;

  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: session.user.id },
    include: { slides: { orderBy: { order: "asc" } } },
  });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { label } = await req.json();
  const snapshot = JSON.stringify({
    project: {
      id: project.id,
      title: project.title,
      outline: project.outline,
      theme: project.theme,
      status: project.status,
    },
    slides: project.slides.map(toSlideData),
  });

  const version = await prisma.version.create({
    data: { projectId, label: label ?? `Snapshot ${new Date().toLocaleString()}`, snapshot },
  });

  // Keep only last 50
  const oldVersions = await prisma.version.findMany({
    where: { projectId },
    orderBy: { createdAt: "asc" },
  });
  if (oldVersions.length > 50) {
    const toDelete = oldVersions.slice(0, oldVersions.length - 50);
    await prisma.version.deleteMany({ where: { id: { in: toDelete.map((v) => v.id) } } });
  }

  return NextResponse.json({ id: version.id, label: version.label, createdAt: version.createdAt.toISOString() });
}
