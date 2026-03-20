import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { SlideData } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function parseSlidePoints(pointsJson: string): string[] {
  try {
    return JSON.parse(pointsJson);
  } catch {
    return [];
  }
}

export function parseSlideMedia(mediaJson: string) {
  try {
    return JSON.parse(mediaJson);
  } catch {
    return [];
  }
}

export function parseChatHistory(chatJson: string) {
  try {
    return JSON.parse(chatJson);
  } catch {
    return [];
  }
}

// Convert raw Prisma slide to SlideData
export function toSlideData(slide: {
  id: string;
  projectId: string;
  order: number;
  title: string;
  subtitle: string | null;
  layout: string;
  points: string;
  notes: string | null;
  sketchPath: string | null;
  media: string;
  chatHistory: string;
  createdAt: Date;
  updatedAt: Date;
}): SlideData {
  return {
    ...slide,
    subtitle: slide.subtitle ?? undefined,
    notes: slide.notes ?? undefined,
    sketchPath: slide.sketchPath ?? undefined,
    layout: slide.layout as SlideData["layout"],
    points: parseSlidePoints(slide.points),
    media: parseSlideMedia(slide.media),
    chatHistory: parseChatHistory(slide.chatHistory),
    createdAt: slide.createdAt.toISOString(),
    updatedAt: slide.updatedAt.toISOString(),
  };
}
