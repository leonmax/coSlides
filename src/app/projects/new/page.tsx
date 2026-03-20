import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { NewProjectForm } from "@/components/projects/NewProjectForm";
import { Sparkles, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default async function NewProjectPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/login");

  return (
    <div className="min-h-screen bg-warm-gradient-light">
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center gap-3">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-base bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-transparent">
              coSlides
            </span>
          </div>
          <span className="text-muted-foreground">/ New Presentation</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-stone-800">Create New Presentation</h1>
          <p className="text-muted-foreground mt-2">
            Enter your presentation title and outline. AI will break it down into a story-driven slide deck with MECE structure.
          </p>
        </div>
        <NewProjectForm />
      </main>
    </div>
  );
}
