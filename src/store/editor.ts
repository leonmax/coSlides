import { create } from "zustand";
import type { ProjectData, SlideData, VersionData } from "@/types";

interface EditorStore {
  project: ProjectData | null;
  slides: SlideData[];
  selectedSlideId: string | null;
  versions: VersionData[];
  rightPanel: "preview" | "chat" | "media" | "sketch";
  isSaving: boolean;

  // Init
  init: (project: ProjectData, versions: VersionData[]) => void;

  // Project
  setProjectTitle: (title: string) => void;

  // Slides
  selectSlide: (id: string | null) => void;
  selectedSlide: () => SlideData | null;
  updateSlide: (id: string, updates: Partial<SlideData>) => void;
  addSlide: (slide: SlideData) => void;
  removeSlide: (id: string) => void;
  reorderSlides: (orderedIds: string[]) => void;

  // Versions
  setVersions: (versions: VersionData[]) => void;
  restoreFromVersion: (snapshot: { project: Partial<ProjectData>; slides: SlideData[] }) => void;

  // UI
  setRightPanel: (panel: EditorStore["rightPanel"]) => void;
  setIsSaving: (v: boolean) => void;
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  project: null,
  slides: [],
  selectedSlideId: null,
  versions: [],
  rightPanel: "preview",
  isSaving: false,

  init: (project, versions) => {
    set({
      project,
      slides: project.slides,
      selectedSlideId: project.slides[0]?.id ?? null,
      versions,
    });
  },

  setProjectTitle: (title) =>
    set((s) => ({ project: s.project ? { ...s.project, title } : s.project })),

  selectSlide: (id) => set({ selectedSlideId: id }),

  selectedSlide: () => {
    const { slides, selectedSlideId } = get();
    return slides.find((s) => s.id === selectedSlideId) ?? null;
  },

  updateSlide: (id, updates) =>
    set((s) => ({
      slides: s.slides.map((sl) => (sl.id === id ? { ...sl, ...updates } : sl)),
    })),

  addSlide: (slide) => set((s) => ({ slides: [...s.slides, slide] })),

  removeSlide: (id) =>
    set((s) => ({
      slides: s.slides.filter((sl) => sl.id !== id),
      selectedSlideId: s.selectedSlideId === id ? (s.slides[0]?.id ?? null) : s.selectedSlideId,
    })),

  reorderSlides: (orderedIds) =>
    set((s) => ({
      slides: orderedIds
        .map((id, idx) => {
          const sl = s.slides.find((sl) => sl.id === id);
          return sl ? { ...sl, order: idx + 1 } : null;
        })
        .filter(Boolean) as SlideData[],
    })),

  setVersions: (versions) => set({ versions }),

  restoreFromVersion: (snapshot) =>
    set((s) => ({
      project: s.project ? { ...s.project, ...snapshot.project } : s.project,
      slides: snapshot.slides,
      selectedSlideId: snapshot.slides[0]?.id ?? null,
    })),

  setRightPanel: (panel) => set({ rightPanel: panel }),
  setIsSaving: (v) => set({ isSaving: v }),
}));
