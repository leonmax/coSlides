export type SlideLayout =
  | "title"
  | "bullet"
  | "two-col"
  | "image-left"
  | "full-image";

export interface SlidePoint {
  text: string;
  sub?: string; // optional sub-detail
}

export interface MediaItem {
  type: "image" | "video";
  path: string;
  caption?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface SlideData {
  id: string;
  projectId: string;
  order: number;
  title: string;
  subtitle?: string | null;
  layout: SlideLayout;
  points: string[]; // parsed from JSON
  notes?: string | null;
  sketchPath?: string | null;
  media: MediaItem[]; // parsed from JSON
  chatHistory: ChatMessage[]; // parsed from JSON
  createdAt: string;
  updatedAt: string;
}

export interface ProjectData {
  id: string;
  userId: string;
  title: string;
  outline: string;
  theme: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  slides: SlideData[];
}

export interface VersionData {
  id: string;
  projectId: string;
  label: string;
  snapshot: string;
  createdAt: string;
}

export interface AISlideBreakdown {
  order: number;
  title: string;
  subtitle?: string;
  layout: SlideLayout;
  points: string[];
  notes?: string;
}

export type ProjectTheme = {
  id: string;
  name: string;
  gradient: string;
  titleColor: string;
  textColor: string;
  accentColor: string;
  fontFamily: string;
};

export const THEMES: ProjectTheme[] = [
  {
    id: "warm-gradient",
    name: "Warm Gradient",
    gradient: "from-orange-400 via-rose-400 to-pink-500",
    titleColor: "#fff7ed",
    textColor: "#1c1917",
    accentColor: "#f97316",
    fontFamily: "Inter",
  },
  {
    id: "cool-blue",
    name: "Cool Blue",
    gradient: "from-blue-600 via-indigo-500 to-purple-600",
    titleColor: "#eff6ff",
    textColor: "#1e1b4b",
    accentColor: "#6366f1",
    fontFamily: "Inter",
  },
  {
    id: "forest",
    name: "Forest",
    gradient: "from-emerald-500 via-teal-500 to-cyan-600",
    titleColor: "#f0fdf4",
    textColor: "#14532d",
    accentColor: "#10b981",
    fontFamily: "Inter",
  },
];
