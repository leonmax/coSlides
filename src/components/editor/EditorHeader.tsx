"use client";

import { useState } from "react";
import Link from "next/link";
import { useEditorStore } from "@/store/editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, ArrowLeft, Download, Save, Loader2, GitBranch } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { VersionDialog } from "./VersionDialog";

export function EditorHeader() {
  const { project, setProjectTitle, isSaving, setIsSaving } = useEditorStore();
  const { toast } = useToast();
  const [editingTitle, setEditingTitle] = useState(false);
  const [title, setTitle] = useState(project?.title ?? "");
  const [versionDialogOpen, setVersionDialogOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  async function saveTitle() {
    if (!project || title === project.title) { setEditingTitle(false); return; }
    setIsSaving(true);
    await fetch(`/api/projects/${project.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    setProjectTitle(title);
    setIsSaving(false);
    setEditingTitle(false);
  }

  async function handleExport() {
    if (!project) return;
    setExporting(true);
    const res = await fetch(`/api/projects/${project.id}/export`, { method: "POST" });
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${project.title.replace(/[^a-z0-9]/gi, "_")}.pptx`;
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: "Exported!", description: "Your .pptx file is downloading." });
    } else {
      toast({ title: "Export failed", variant: "destructive" });
    }
    setExporting(false);
  }

  async function handleSaveVersion() {
    if (!project) return;
    const label = prompt("Version label:", `v${new Date().toLocaleString()}`);
    if (!label) return;
    const res = await fetch(`/api/projects/${project.id}/versions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label }),
    });
    if (res.ok) {
      toast({ title: "Version saved", description: label });
    }
  }

  if (!project) return null;

  return (
    <>
      <header className="border-b bg-white/90 backdrop-blur-sm h-14 flex items-center px-4 gap-3 shrink-0">
        <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center">
            <Sparkles className="w-3 h-3 text-white" />
          </div>
          <span className="font-bold text-sm bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-transparent">
            coSlides
          </span>
        </div>

        <span className="text-muted-foreground text-sm">/</span>

        {editingTitle ? (
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={(e) => e.key === "Enter" && saveTitle()}
            className="h-8 text-sm w-64"
            autoFocus
          />
        ) : (
          <button
            onClick={() => setEditingTitle(true)}
            className="text-sm font-medium hover:text-orange-600 transition-colors truncate max-w-xs"
          >
            {project.title}
          </button>
        )}

        {isSaving && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}

        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleSaveVersion}>
            <Save className="w-4 h-4" />
            Save Version
          </Button>
          <Button variant="outline" size="sm" onClick={() => setVersionDialogOpen(true)}>
            <GitBranch className="w-4 h-4" />
            History
          </Button>
          <Button variant="gradient" size="sm" onClick={handleExport} disabled={exporting}>
            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Export .pptx
          </Button>
        </div>
      </header>

      <VersionDialog open={versionDialogOpen} onClose={() => setVersionDialogOpen(false)} />
    </>
  );
}
