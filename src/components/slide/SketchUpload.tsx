"use client";

import { useState, useRef } from "react";
import { useEditorStore } from "@/store/editor";
import type { SlideData } from "@/types";
import { Button } from "@/components/ui/button";
import { Upload, Loader2, Sparkles, Trash2, Image } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Props {
  slide: SlideData;
}

export function SketchUpload({ slide }: Props) {
  const { updateSlide } = useEditorStore();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  async function handleUpload(file: File) {
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", "sketch");

    const res = await fetch(`/api/slides/${slide.id}/upload`, {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      const data = await res.json();
      updateSlide(slide.id, { sketchPath: data.path });
      toast({ title: "Sketch uploaded" });
    } else {
      toast({ title: "Upload failed", variant: "destructive" });
    }
    setUploading(false);
  }

  async function analyzeSketch() {
    if (!slide.sketchPath) return;
    setAnalyzing(true);

    try {
      // Fetch sketch as base64
      const imgRes = await fetch(slide.sketchPath);
      const blob = await imgRes.blob();
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.readAsDataURL(blob);
      });

      const res = await fetch("/api/ai/suggest-layout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: slide.title,
          points: slide.points,
          sketchBase64: base64,
          sketchMimeType: blob.type,
        }),
      });

      if (res.ok) {
        const { layout, reason } = await res.json();
        await fetch(`/api/slides/${slide.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ layout }),
        });
        updateSlide(slide.id, { layout });
        toast({ title: `Layout → ${layout}`, description: reason });
      }
    } catch {
      toast({ title: "Analysis failed", variant: "destructive" });
    }

    setAnalyzing(false);
  }

  async function removeSketch() {
    await fetch(`/api/slides/${slide.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sketchPath: null }),
    });
    updateSlide(slide.id, { sketchPath: undefined });
  }

  return (
    <div className="p-4 space-y-4">
      <div>
        <h3 className="text-sm font-semibold">Sketch Upload</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          Upload a hand-drawn sketch. AI will analyze it and suggest the best layout.
        </p>
      </div>

      {slide.sketchPath ? (
        <div className="space-y-3">
          <div className="rounded-lg overflow-hidden border border-orange-100 shadow-sm">
            <img src={slide.sketchPath} alt="Sketch" className="w-full object-contain max-h-56" />
          </div>
          <div className="flex gap-2">
            <Button
              variant="gradient"
              size="sm"
              className="flex-1"
              onClick={analyzeSketch}
              disabled={analyzing}
            >
              {analyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              AI Suggest Layout
            </Button>
            <Button variant="outline" size="icon" className="h-9 w-9" onClick={removeSketch}>
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
          <Button variant="outline" size="sm" className="w-full" onClick={() => fileRef.current?.click()}>
            <Upload className="w-3.5 h-3.5" />
            Replace Sketch
          </Button>
        </div>
      ) : (
        <div
          className={cn(
            "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors",
            "border-orange-200 hover:border-orange-400 hover:bg-orange-50/50"
          )}
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files[0];
            if (file) handleUpload(file);
          }}
        >
          {uploading ? (
            <Loader2 className="w-8 h-8 mx-auto text-orange-400 animate-spin" />
          ) : (
            <>
              <Image className="w-8 h-8 mx-auto text-orange-300 mb-2" />
              <p className="text-sm font-medium text-stone-700">Drop your sketch here</p>
              <p className="text-xs text-muted-foreground mt-1">or click to browse</p>
              <p className="text-[10px] text-muted-foreground mt-2">PNG, JPG, WEBP, GIF supported</p>
            </>
          )}
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }}
      />
    </div>
  );
}
