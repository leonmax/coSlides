import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProjectList } from "@/components/projects/ProjectList";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Sparkles, Plus, LogOut } from "lucide-react";

export default async function HomePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/login");

  const projects = await prisma.project.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { slides: true, versions: true } },
    },
  });

  return (
    <div className="min-h-screen bg-warm-gradient-light">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-transparent">
              coSlides
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{session.user.email}</span>
            <form action="/api/auth/signout" method="POST">
              <Button variant="ghost" size="sm" type="submit">
                <LogOut className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Hero */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-orange-600 via-rose-500 to-pink-600 bg-clip-text text-transparent">
            Your Presentations, Powered by AI
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Input your outline, get a story-driven slide deck with MECE structure, sketch-guided layouts, and one-click export.
          </p>
          <div className="mt-6">
            <Button variant="gradient" size="lg" asChild>
              <Link href="/projects/new">
                <Plus className="w-5 h-5" />
                New Presentation
              </Link>
            </Button>
          </div>
        </div>

        {/* Projects */}
        <ProjectList projects={projects.map((p) => ({
          id: p.id,
          title: p.title,
          theme: p.theme,
          status: p.status,
          slideCount: p._count.slides,
          versionCount: p._count.versions,
          updatedAt: p.updatedAt.toISOString(),
          createdAt: p.createdAt.toISOString(),
        }))} />
      </main>
    </div>
  );
}
