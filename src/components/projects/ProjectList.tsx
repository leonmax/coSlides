"use client";

import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Layers, Clock, GitBranch, ArrowRight, Trash2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

interface ProjectSummary {
  id: string;
  title: string;
  theme: string;
  status: string;
  slideCount: number;
  versionCount: number;
  updatedAt: string;
  createdAt: string;
}

export function ProjectList({ projects }: { projects: ProjectSummary[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [deleting, setDeleting] = useState<string | null>(null);

  async function handleDelete(id: string, e: React.MouseEvent) {
    e.preventDefault();
    if (!confirm("Delete this presentation? This cannot be undone.")) return;
    setDeleting(id);
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast({ title: "Deleted", description: "Presentation removed." });
      router.refresh();
    } else {
      toast({ title: "Error", description: "Failed to delete.", variant: "destructive" });
    }
    setDeleting(null);
  }

  if (projects.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <Layers className="w-12 h-12 mx-auto mb-4 opacity-30" />
        <p className="text-lg">No presentations yet.</p>
        <p className="text-sm">Create your first one above!</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 text-stone-800">Your Presentations</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((p) => (
          <Card key={p.id} className="group hover:shadow-md transition-shadow border-orange-100 hover:border-orange-200">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base line-clamp-2">{p.title}</CardTitle>
                <Badge variant={p.status === "ready" ? "warm" : "secondary"} className="shrink-0">
                  {p.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pb-2">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Layers className="w-3.5 h-3.5" />{p.slideCount} slides</span>
                <span className="flex items-center gap-1"><GitBranch className="w-3.5 h-3.5" />{p.versionCount} versions</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                <Clock className="w-3 h-3" />
                {new Date(p.updatedAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
              </div>
            </CardContent>
            <CardFooter className="pt-0 flex gap-2">
              <Button variant="gradient" size="sm" className="flex-1" asChild>
                <Link href={`/projects/${p.id}`}>
                  Open <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 h-9 w-9 text-muted-foreground hover:text-destructive"
                onClick={(e) => handleDelete(p.id, e)}
                disabled={deleting === p.id}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
