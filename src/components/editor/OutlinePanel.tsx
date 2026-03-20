"use client";

import { useState } from "react";
import { useEditorStore } from "@/store/editor";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, GripVertical, Trash2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { SlideData } from "@/types";
import { useToast } from "@/hooks/use-toast";

function SortableSlideItem({ slide }: { slide: SlideData }) {
  const { selectedSlideId, selectSlide, removeSlide, project } = useEditorStore();
  const { toast } = useToast();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: slide.id });
  const [deleting, setDeleting] = useState(false);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm("Delete this slide?")) return;
    setDeleting(true);
    const res = await fetch(`/api/slides/${slide.id}`, { method: "DELETE" });
    if (res.ok) {
      removeSlide(slide.id);
    } else {
      toast({ title: "Failed to delete slide", variant: "destructive" });
    }
    setDeleting(false);
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => selectSlide(slide.id)}
      className={cn(
        "flex items-start gap-1.5 px-2 py-2 rounded-lg cursor-pointer group transition-colors",
        selectedSlideId === slide.id
          ? "bg-orange-50 border border-orange-200"
          : "hover:bg-stone-50 border border-transparent"
      )}
    >
      <button
        {...attributes}
        {...listeners}
        className="text-muted-foreground/40 hover:text-muted-foreground mt-0.5 touch-none"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="w-3.5 h-3.5" />
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          <span className="text-xs text-orange-400 font-mono font-bold shrink-0">{slide.order}.</span>
          <p className="text-xs font-medium text-stone-700 line-clamp-2 leading-snug">{slide.title}</p>
        </div>
        {slide.points.length > 0 && (
          <ul className="mt-0.5 space-y-0.5">
            {slide.points.slice(0, 2).map((pt, i) => (
              <li key={i} className="text-[10px] text-muted-foreground truncate pl-3">• {pt}</li>
            ))}
            {slide.points.length > 2 && (
              <li className="text-[10px] text-muted-foreground pl-3">+{slide.points.length - 2} more</li>
            )}
          </ul>
        )}
      </div>

      <button
        onClick={handleDelete}
        disabled={deleting}
        className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
      >
        {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}

export function OutlinePanel() {
  const { slides, project, reorderSlides, addSlide } = useEditorStore();
  const { toast } = useToast();
  const [addingSlide, setAddingSlide] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIdx = slides.findIndex((s) => s.id === active.id);
    const newIdx = slides.findIndex((s) => s.id === over.id);
    if (oldIdx === -1 || newIdx === -1) return;

    const newOrder = [...slides];
    const [moved] = newOrder.splice(oldIdx, 1);
    newOrder.splice(newIdx, 0, moved);
    const orderedIds = newOrder.map((s) => s.id);

    reorderSlides(orderedIds);

    await fetch(`/api/projects/${project?.id}/slides/reorder`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds }),
    });
  }

  async function handleAddSlide() {
    if (!project) return;
    setAddingSlide(true);
    const res = await fetch(`/api/projects/${project.id}/slides`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "New Slide", layout: "bullet", points: [] }),
    });
    if (res.ok) {
      const slide = await res.json();
      addSlide(slide);
    } else {
      toast({ title: "Failed to add slide", variant: "destructive" });
    }
    setAddingSlide(false);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2.5 border-b">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Slides</h3>
        <p className="text-xs text-muted-foreground mt-0.5">{slides.length} slides · drag to reorder</p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-0.5">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={slides.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              {slides.map((slide) => (
                <SortableSlideItem key={slide.id} slide={slide} />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      </ScrollArea>

      <div className="p-2 border-t">
        <Button
          variant="outline"
          size="sm"
          className="w-full text-xs"
          onClick={handleAddSlide}
          disabled={addingSlide}
        >
          {addingSlide ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
          Add Slide
        </Button>
      </div>
    </div>
  );
}
