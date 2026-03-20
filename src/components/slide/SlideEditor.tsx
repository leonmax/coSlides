"use client";

import { useState, useEffect } from "react";
import { useEditorStore } from "@/store/editor";
import type { SlideData, SlideLayout } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus, Trash2, GripVertical } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const LAYOUTS: { value: SlideLayout; label: string; desc: string }[] = [
  { value: "title", label: "Title", desc: "Big title + subtitle" },
  { value: "bullet", label: "Bullet", desc: "Title + 3-4 points" },
  { value: "two-col", label: "Two-Col", desc: "Split columns" },
  { value: "image-left", label: "Image Left", desc: "Image + points" },
  { value: "full-image", label: "Full Image", desc: "Background image" },
];

interface Props {
  slide: SlideData;
}

export function SlideEditor({ slide }: Props) {
  const { updateSlide, setIsSaving } = useEditorStore();
  const { toast } = useToast();
  const [title, setTitle] = useState(slide.title);
  const [subtitle, setSubtitle] = useState(slide.subtitle ?? "");
  const [points, setPoints] = useState<string[]>(slide.points);
  const [notes, setNotes] = useState(slide.notes ?? "");
  const [layout, setLayout] = useState<SlideLayout>(slide.layout);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  // Reset when slide changes
  useEffect(() => {
    setTitle(slide.title);
    setSubtitle(slide.subtitle ?? "");
    setPoints(slide.points);
    setNotes(slide.notes ?? "");
    setLayout(slide.layout);
    setDirty(false);
  }, [slide.id]);

  function markDirty() { setDirty(true); }

  async function handleSave() {
    setSaving(true);
    setIsSaving(true);
    const res = await fetch(`/api/slides/${slide.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, subtitle: subtitle || null, points, notes: notes || null, layout }),
    });
    if (res.ok) {
      const updated = await res.json();
      updateSlide(slide.id, updated);
      setDirty(false);
      toast({ title: "Slide saved" });
    } else {
      toast({ title: "Save failed", variant: "destructive" });
    }
    setSaving(false);
    setIsSaving(false);
  }

  function addPoint() {
    setPoints([...points, ""]);
    markDirty();
  }

  function removePoint(i: number) {
    setPoints(points.filter((_, idx) => idx !== i));
    markDirty();
  }

  function updatePoint(i: number, val: string) {
    const next = [...points];
    next[i] = val;
    setPoints(next);
    markDirty();
  }

  return (
    <div className="p-4 space-y-5">
      {/* Layout selector */}
      <div>
        <Label className="text-xs mb-1.5 block">Layout</Label>
        <div className="grid grid-cols-5 gap-1">
          {LAYOUTS.map((l) => (
            <button
              key={l.value}
              onClick={() => { setLayout(l.value); markDirty(); }}
              className={`text-[10px] rounded p-1 text-center border transition-colors ${
                layout === l.value
                  ? "border-orange-400 bg-orange-50 text-orange-700 font-medium"
                  : "border-stone-200 text-muted-foreground hover:border-stone-300"
              }`}
              title={l.desc}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Title */}
      <div className="space-y-1">
        <Label className="text-xs">Slide Title</Label>
        <Input
          value={title}
          onChange={(e) => { setTitle(e.target.value); markDirty(); }}
          className="text-sm"
          placeholder="Enter slide title..."
        />
      </div>

      {/* Subtitle (for title/full-image layouts) */}
      {(layout === "title" || layout === "full-image") && (
        <div className="space-y-1">
          <Label className="text-xs">Subtitle</Label>
          <Input
            value={subtitle}
            onChange={(e) => { setSubtitle(e.target.value); markDirty(); }}
            className="text-sm"
            placeholder="Optional subtitle..."
          />
        </div>
      )}

      {/* Bullet points (not for title/full-image) */}
      {layout !== "title" && layout !== "full-image" && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label className="text-xs">Points ({points.length})</Label>
            {points.length < 4 && (
              <button onClick={addPoint} className="text-xs text-orange-600 hover:underline flex items-center gap-0.5">
                <Plus className="w-3 h-3" /> Add
              </button>
            )}
          </div>
          <div className="space-y-1.5">
            {points.map((pt, i) => (
              <div key={i} className="flex gap-1.5 items-start">
                <GripVertical className="w-3.5 h-3.5 text-muted-foreground/40 mt-2 shrink-0" />
                <div className="flex-1 flex gap-1">
                  <span className="text-xs text-orange-400 font-bold mt-2 w-4 shrink-0">{i + 1}.</span>
                  <Textarea
                    value={pt}
                    onChange={(e) => updatePoint(i, e.target.value)}
                    className="text-xs min-h-[60px] resize-none flex-1"
                    placeholder={`Point ${i + 1}...`}
                  />
                </div>
                {points.length > 1 && (
                  <button onClick={() => removePoint(i)} className="text-muted-foreground hover:text-destructive mt-2">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Speaker notes */}
      <div className="space-y-1">
        <Label className="text-xs">Speaker Notes</Label>
        <Textarea
          value={notes}
          onChange={(e) => { setNotes(e.target.value); markDirty(); }}
          className="text-xs min-h-[60px] resize-none"
          placeholder="Notes for the presenter..."
        />
      </div>

      {/* Save button */}
      {dirty && (
        <Button variant="gradient" size="sm" className="w-full" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
        </Button>
      )}
    </div>
  );
}
