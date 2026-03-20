import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toSlideData } from "@/lib/utils";
import { EditorLayout } from "@/components/editor/EditorLayout";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/login");
  const { id } = await params;

  const project = await prisma.project.findFirst({
    where: { id, userId: session.user.id },
    include: { slides: { orderBy: { order: "asc" } } },
  });

  if (!project) notFound();

  const versions = await prisma.version.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: { id: true, label: true, createdAt: true, projectId: true },
  });

  return (
    <EditorLayout
      project={{
        id: project.id,
        userId: project.userId,
        title: project.title,
        outline: project.outline,
        theme: project.theme,
        status: project.status,
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
        slides: project.slides.map(toSlideData),
      }}
      initialVersions={versions.map((v) => ({
        id: v.id,
        projectId: v.projectId,
        label: v.label,
        snapshot: "",
        createdAt: v.createdAt.toISOString(),
      }))}
    />
  );
}
