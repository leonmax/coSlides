import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toSlideData } from "@/lib/utils";

async function getSlideForUser(slideId: string, userId: string) {
  return prisma.slide.findFirst({
    where: { id: slideId, project: { userId } },
  });
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const slide = await getSlideForUser(id, session.user.id);
  if (!slide) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(toSlideData(slide));
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const slide = await getSlideForUser(id, session.user.id);
  if (!slide) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const updated = await prisma.slide.update({
    where: { id },
    data: {
      ...(body.title !== undefined && { title: body.title }),
      ...(body.subtitle !== undefined && { subtitle: body.subtitle }),
      ...(body.layout !== undefined && { layout: body.layout }),
      ...(body.points !== undefined && { points: JSON.stringify(body.points) }),
      ...(body.notes !== undefined && { notes: body.notes }),
      ...(body.sketchPath !== undefined && { sketchPath: body.sketchPath }),
      ...(body.media !== undefined && { media: JSON.stringify(body.media) }),
      ...(body.chatHistory !== undefined && { chatHistory: JSON.stringify(body.chatHistory) }),
    },
  });
  return NextResponse.json(toSlideData(updated));
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const slide = await getSlideForUser(id, session.user.id);
  if (!slide) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.slide.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
