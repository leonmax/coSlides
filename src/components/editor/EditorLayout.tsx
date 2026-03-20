"use client";

import { useEffect, useState } from "react";
import { useEditorStore } from "@/store/editor";
import type { ProjectData, VersionData } from "@/types";
import { OutlinePanel } from "./OutlinePanel";
import { SlidePreviewPanel } from "./SlidePreviewPanel";
import { EditorHeader } from "./EditorHeader";

interface Props {
  project: ProjectData;
  initialVersions: VersionData[];
}

export function EditorLayout({ project, initialVersions }: Props) {
  const init = useEditorStore((s) => s.init);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    init(project, initialVersions);
    setMounted(true);
  }, [project.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!mounted) return null;

  return (
    <div className="h-screen flex flex-col bg-stone-50 overflow-hidden">
      <EditorHeader />
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Outline + Slide List */}
        <div className="w-72 border-r bg-white flex flex-col shrink-0 overflow-hidden">
          <OutlinePanel />
        </div>

        {/* Right: Main editor area */}
        <div className="flex-1 overflow-hidden">
          <SlidePreviewPanel />
        </div>
      </div>
    </div>
  );
}
