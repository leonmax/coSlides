import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id: projectId } = await params;

  const project = await prisma.project.findFirst({ where: { id: projectId, userId: session.user.id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { orderedIds } = await req.json(); // string[]
  if (!Array.isArray(orderedIds)) return NextResponse.json({ error: "orderedIds array required" }, { status: 400 });

  await prisma.$transaction(
    orderedIds.map((slideId, idx) =>
      prisma.slide.update({ where: { id: slideId, projectId }, data: { order: idx + 1 } })
    )
  );

  return NextResponse.json({ success: true });
}
