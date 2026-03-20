"use client";

import { useState, useEffect } from "react";
import { useEditorStore } from "@/store/editor";
import type { VersionData } from "@/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, RotateCcw, Clock, GitBranch } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function VersionDialog({ open, onClose }: Props) {
  const { project, versions, setVersions, restoreFromVersion } = useEditorStore();
  const { toast } = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !project) return;
    setLoading(true);
    fetch(`/api/projects/${project.id}/versions`)
      .then((r) => r.json())
      .then((data: VersionData[]) => setVersions(data))
      .finally(() => setLoading(false));
  }, [open, project?.id]);

  async function handleRestore(versionId: string) {
    if (!project) return;
    if (!confirm("Restore to this version? Current unsaved changes will be lost.")) return;
    setRestoring(versionId);
    const res = await fetch(`/api/projects/${project.id}/versions/${versionId}/restore`, {
      method: "POST",
    });
    if (res.ok) {
      // Reload project
      const projectRes = await fetch(`/api/projects/${project.id}`);
      if (projectRes.ok) {
        const updated = await projectRes.json();
        restoreFromVersion({ project: updated, slides: updated.slides });
        toast({ title: "Restored!", description: "Project restored to selected version." });
        onClose();
        router.refresh();
      }
    } else {
      toast({ title: "Restore failed", variant: "destructive" });
    }
    setRestoring(null);
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-orange-500" />
            Version History
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-orange-400" />
          </div>
        ) : versions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="w-8 h-8 mx-auto opacity-30 mb-2" />
            <p className="text-sm">No versions saved yet.</p>
            <p className="text-xs mt-1">Use &ldquo;Save Version&rdquo; in the header to create a snapshot.</p>
          </div>
        ) : (
          <ScrollArea className="max-h-80">
            <div className="space-y-2">
              {versions.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center gap-3 p-3 rounded-lg border border-stone-100 hover:border-orange-100 hover:bg-orange-50/30 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-800 truncate">{v.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(v.createdAt).toLocaleString("en", {
                        month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
                      })}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRestore(v.id)}
                    disabled={restoring === v.id}
                  >
                    {restoring === v.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                    Restore
                  </Button>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
