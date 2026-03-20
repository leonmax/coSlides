"use client";

import { useEditorStore } from "@/store/editor";
import { SlidePreview } from "@/components/slide/SlidePreview";
import { SlideEditor } from "@/components/slide/SlideEditor";
import { SlideChat } from "@/components/slide/SlideChat";
import { SketchUpload } from "@/components/slide/SketchUpload";
import { MediaLibrary } from "@/components/slide/MediaLibrary";
import { Button } from "@/components/ui/button";
import { MessageSquare, Pencil, Image, Palette } from "lucide-react";
import { cn } from "@/lib/utils";

const PANELS = [
  { id: "preview", icon: Pencil, label: "Edit" },
  { id: "chat", icon: MessageSquare, label: "AI Chat" },
  { id: "sketch", icon: Palette, label: "Sketch" },
  { id: "media", icon: Image, label: "Media" },
] as const;

export function SlidePreviewPanel() {
  const { selectedSlide, rightPanel, setRightPanel, project } = useEditorStore();
  const slide = selectedSlide();

  if (!slide) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        Select a slide from the left panel
      </div>
    );
  }

  const theme = project?.theme ?? "warm-gradient";

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Tab bar */}
      <div className="border-b bg-white flex items-center px-4 h-10 gap-1 shrink-0">
        {PANELS.map((panel) => (
          <button
            key={panel.id}
            onClick={() => setRightPanel(panel.id)}
            className={cn(
              "flex items-center gap-1.5 px-3 h-8 rounded text-xs font-medium transition-colors",
              rightPanel === panel.id
                ? "bg-orange-50 text-orange-700"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <panel.icon className="w-3.5 h-3.5" />
            {panel.label}
          </button>
        ))}
      </div>

      {/* Main content: split view with slide preview on left */}
      <div className="flex-1 flex overflow-hidden">
        {/* Slide preview - always visible */}
        <div className="flex-1 bg-stone-100 flex flex-col items-center justify-start p-6 overflow-auto">
          <div className="w-full max-w-3xl">
            {/* Preview container */}
            <div
              className="w-full shadow-xl rounded-xl overflow-hidden border border-stone-200"
              style={{ aspectRatio: "16/9" }}
            >
              <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
                <div className="absolute inset-0">
                  <div
                    style={{
                      width: 960,
                      height: 540,
                      transform: "scale(var(--slide-scale, 1))",
                      transformOrigin: "top left",
                    }}
                    ref={(el) => {
                      if (!el) return;
                      const parent = el.parentElement;
                      if (!parent) return;
                      const scale = parent.clientWidth / 960;
                      el.style.setProperty("--slide-scale", String(scale));
                    }}
                  >
                    <SlidePreview slide={slide} theme={theme} />
                  </div>
                </div>
              </div>
            </div>

            {/* Slide info */}
            <div className="mt-3 text-center">
              <p className="text-xs text-muted-foreground">
                Slide {slide.order} · <span className="font-medium capitalize">{slide.layout}</span> layout
                {slide.sketchPath && " · Has sketch"}
                {slide.media.length > 0 && ` · ${slide.media.length} media`}
              </p>
            </div>
          </div>
        </div>

        {/* Right panel: Edit / Chat / Sketch / Media */}
        <div className="w-96 border-l bg-white overflow-y-auto shrink-0">
          {rightPanel === "preview" && <SlideEditor slide={slide} />}
          {rightPanel === "chat" && <SlideChat slide={slide} />}
          {rightPanel === "sketch" && <SketchUpload slide={slide} />}
          {rightPanel === "media" && <MediaLibrary slide={slide} />}
        </div>
      </div>
    </div>
  );
}
