"use client";

import type { SlideData } from "@/types";
import { cn } from "@/lib/utils";

interface Props {
  slide: SlideData;
  scale?: number;
  theme?: string;
}

const THEME_STYLES = {
  "warm-gradient": {
    bg: "#fff7ed",
    header: "from-orange-500 via-rose-500 to-pink-500",
    headerText: "#ffffff",
    titleText: "#1c1917",
    pointText: "#44403c",
    accent: "#f97316",
    numBg: "from-orange-400 to-rose-400",
  },
  "cool-blue": {
    bg: "#eff6ff",
    header: "from-blue-600 via-indigo-500 to-purple-600",
    headerText: "#ffffff",
    titleText: "#1e1b4b",
    pointText: "#374151",
    accent: "#6366f1",
    numBg: "from-blue-500 to-indigo-500",
  },
  forest: {
    bg: "#f0fdf4",
    header: "from-emerald-500 via-teal-500 to-cyan-600",
    headerText: "#ffffff",
    titleText: "#14532d",
    pointText: "#374151",
    accent: "#10b981",
    numBg: "from-emerald-400 to-teal-500",
  },
};

function getTheme(themeId: string) {
  return THEME_STYLES[themeId as keyof typeof THEME_STYLES] ?? THEME_STYLES["warm-gradient"];
}

export function SlidePreview({ slide, scale = 1, theme = "warm-gradient" }: Props) {
  const t = getTheme(theme);

  const baseStyle = {
    width: 960,
    height: 540,
    transform: `scale(${scale})`,
    transformOrigin: "top left",
    backgroundColor: t.bg,
    fontFamily: "'Inter', 'Calibri', sans-serif",
    position: "relative" as const,
    overflow: "hidden",
    borderRadius: 8,
  };

  if (slide.layout === "title") {
    return (
      <div style={baseStyle}>
        <div className={`absolute inset-0 bg-gradient-to-br ${t.header}`} />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-16 text-center">
          <h1 className="text-6xl font-bold leading-tight" style={{ color: t.headerText }}>
            {slide.title}
          </h1>
          {slide.subtitle && (
            <p className="mt-5 text-2xl opacity-80" style={{ color: t.headerText }}>
              {slide.subtitle}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (slide.layout === "full-image") {
    const imgMedia = slide.media.find((m) => m.type === "image");
    return (
      <div style={{ ...baseStyle, backgroundColor: "#000" }}>
        {imgMedia ? (
          <img src={imgMedia.path} alt="" className="absolute inset-0 w-full h-full object-cover opacity-70" />
        ) : (
          <div className={`absolute inset-0 bg-gradient-to-br ${t.header} opacity-80`} />
        )}
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-16 text-center">
          <h1 className="text-6xl font-bold leading-tight text-white drop-shadow-lg">{slide.title}</h1>
          {slide.subtitle && <p className="mt-5 text-2xl text-white/80">{slide.subtitle}</p>}
        </div>
      </div>
    );
  }

  if (slide.layout === "two-col") {
    const mid = Math.ceil(slide.points.length / 2);
    const left = slide.points.slice(0, mid);
    const right = slide.points.slice(mid);

    return (
      <div style={baseStyle}>
        {/* Header */}
        <div className={`h-20 bg-gradient-to-r ${t.header} flex items-center px-10`}>
          <h2 className="text-3xl font-bold leading-tight" style={{ color: t.headerText }}>{slide.title}</h2>
        </div>
        <div className="flex h-[460px]">
          {/* Left column */}
          <div className="flex-1 px-10 py-6 space-y-4">
            {left.map((pt, i) => (
              <div key={i} className="flex gap-3 items-start">
                <span className="text-xl font-bold shrink-0 mt-0.5" style={{ color: t.accent }}>①②③④[i]</span>
                <p className="text-xl leading-snug" style={{ color: t.pointText }}>{pt}</p>
              </div>
            ))}
          </div>
          {/* Divider */}
          <div className="w-0.5 my-6 rounded-full" style={{ backgroundColor: t.accent + "40" }} />
          {/* Right column */}
          <div className="flex-1 px-10 py-6 space-y-4">
            {right.map((pt, i) => (
              <div key={i} className="flex gap-3 items-start">
                <p className="text-xl leading-snug" style={{ color: t.pointText }}>{pt}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (slide.layout === "image-left") {
    const imgMedia = slide.media.find((m) => m.type === "image");
    return (
      <div style={baseStyle}>
        <div className={`h-20 bg-gradient-to-r ${t.header} flex items-center px-10`}>
          <h2 className="text-3xl font-bold leading-tight" style={{ color: t.headerText }}>{slide.title}</h2>
        </div>
        <div className="flex h-[460px]">
          <div className="w-96 flex items-center justify-center p-6">
            {imgMedia ? (
              <img src={imgMedia.path} alt="" className="w-full h-72 object-cover rounded-xl shadow-md" />
            ) : slide.sketchPath ? (
              <img src={slide.sketchPath} alt="sketch" className="w-full h-72 object-contain rounded-xl shadow-md" />
            ) : (
              <div className={cn("w-full h-72 rounded-xl flex items-center justify-center text-white/60 text-lg bg-gradient-to-br", t.header)}>
                Image
              </div>
            )}
          </div>
          <div className="flex-1 px-8 py-6 space-y-4">
            {slide.points.map((pt, i) => (
              <div key={i} className="flex gap-3 items-start">
                <div className={cn("w-8 h-8 rounded-full bg-gradient-to-br shrink-0 flex items-center justify-center text-white text-sm font-bold", t.numBg)}>
                  {i + 1}
                </div>
                <p className="text-xl leading-snug pt-0.5" style={{ color: t.pointText }}>{pt}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Default: bullet
  return (
    <div style={baseStyle}>
      <div className={`h-20 bg-gradient-to-r ${t.header} flex items-center px-10`}>
        <h2 className="text-3xl font-bold leading-tight" style={{ color: t.headerText }}>{slide.title}</h2>
      </div>
      <div className="px-10 py-8 space-y-5">
        {slide.points.map((pt, i) => (
          <div key={i} className="flex gap-4 items-start">
            <div className={cn("w-9 h-9 rounded-full bg-gradient-to-br shrink-0 flex items-center justify-center text-white text-base font-bold", t.numBg)}>
              {i + 1}
            </div>
            <p className="text-2xl leading-snug pt-0.5" style={{ color: t.pointText }}>{pt}</p>
          </div>
        ))}
        {slide.notes && (
          <p className="text-base mt-4 pt-4 border-t border-stone-200 text-muted-foreground italic">{slide.notes}</p>
        )}
      </div>
    </div>
  );
}
