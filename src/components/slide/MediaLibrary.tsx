"use client";

import { useState, useRef } from "react";
import { useEditorStore } from "@/store/editor";
import type { SlideData, MediaItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, Loader2, Trash2, Image, Video } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Props {
  slide: SlideData;
}

export function MediaLibrary({ slide }: Props) {
  const { updateSlide } = useEditorStore();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleUpload(file: File) {
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", "media");

    const res = await fetch(`/api/slides/${slide.id}/upload`, {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      const data = await res.json();
      updateSlide(slide.id, { media: data.slide.media });
      toast({ title: "Media uploaded" });
    } else {
      toast({ title: "Upload failed", variant: "destructive" });
    }
    setUploading(false);
  }

  async function updateCaption(idx: number, caption: string) {
    const newMedia = slide.media.map((m, i) => (i === idx ? { ...m, caption } : m));
    await fetch(`/api/slides/${slide.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ media: newMedia }),
    });
    updateSlide(slide.id, { media: newMedia });
  }

  async function removeMedia(idx: number) {
    const newMedia = slide.media.filter((_, i) => i !== idx);
    await fetch(`/api/slides/${slide.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ media: newMedia }),
    });
    updateSlide(slide.id, { media: newMedia });
  }

  return (
    <div className="p-4 space-y-4">
      <div>
        <h3 className="text-sm font-semibold">Media Library</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Images and videos for this slide</p>
      </div>

      <Button
        variant="outline"
        size="sm"
        className="w-full"
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
      >
        {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
        Upload Image / Video
      </Button>

      <input
        ref={fileRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }}
      />

      {slide.media.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <Image className="w-8 h-8 mx-auto opacity-30 mb-2" />
          <p className="text-xs">No media yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {slide.media.map((item: MediaItem, idx: number) => (
            <div key={idx} className="border rounded-lg overflow-hidden">
              {item.type === "image" ? (
                <img src={item.path} alt="" className="w-full h-32 object-cover" />
              ) : (
                <div className="w-full h-32 bg-stone-100 flex items-center justify-center">
                  <Video className="w-8 h-8 text-muted-foreground" />
                </div>
              )}
              <div className="p-2 flex gap-1.5">
                <Input
                  value={item.caption ?? ""}
                  onChange={(e) => updateCaption(idx, e.target.value)}
                  placeholder="Caption..."
                  className="text-xs h-7 flex-1"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => removeMedia(idx)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {slide.media.length > 0 && (
        <p className="text-[10px] text-muted-foreground text-center">
          First image is used in image-left and full-image layouts
        </p>
      )}
    </div>
  );
}
