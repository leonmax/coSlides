import PptxGenJS from "pptxgenjs";
import type { ProjectData, SlideData, SlideLayout } from "@/types";
import path from "path";
import fs from "fs";

const THEME_COLORS = {
  "warm-gradient": {
    bg: "FFF7ED",
    title: "1C1917",
    accent: "F97316",
    bullet: "78716C",
    headerBg: "F97316",
    headerText: "FFFFFF",
  },
  "cool-blue": {
    bg: "EFF6FF",
    title: "1E1B4B",
    accent: "6366F1",
    bullet: "374151",
    headerBg: "6366F1",
    headerText: "FFFFFF",
  },
  forest: {
    bg: "F0FDF4",
    title: "14532D",
    accent: "10B981",
    bullet: "374151",
    headerBg: "10B981",
    headerText: "FFFFFF",
  },
};

function getTheme(themeId: string) {
  return THEME_COLORS[themeId as keyof typeof THEME_COLORS] ?? THEME_COLORS["warm-gradient"];
}

function addTitleSlide(pptx: PptxGenJS, slide: SlideData, theme: ReturnType<typeof getTheme>) {
  const pSlide = pptx.addSlide();

  // Gradient background via rectangle
  pSlide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: "100%", h: "100%",
    fill: { color: theme.headerBg },
  });

  pSlide.addText(slide.title, {
    x: 0.5, y: 2.0, w: 9.0, h: 1.5,
    fontSize: 40,
    bold: true,
    color: "FFFFFF",
    align: "center",
    fontFace: "Calibri",
  });

  if (slide.subtitle) {
    pSlide.addText(slide.subtitle, {
      x: 0.5, y: 3.7, w: 9.0, h: 0.8,
      fontSize: 20,
      color: "FFE4C4",
      align: "center",
      fontFace: "Calibri",
    });
  }
}

function addBulletSlide(pptx: PptxGenJS, slide: SlideData, theme: ReturnType<typeof getTheme>) {
  const pSlide = pptx.addSlide();
  pSlide.background = { color: theme.bg };

  // Header bar
  pSlide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: "100%", h: 1.1,
    fill: { color: theme.headerBg },
  });

  pSlide.addText(slide.title, {
    x: 0.4, y: 0.12, w: 9.2, h: 0.85,
    fontSize: 24,
    bold: true,
    color: theme.headerText,
    fontFace: "Calibri",
  });

  // Numbered points
  slide.points.forEach((point, idx) => {
    const y = 1.4 + idx * 1.0;
    pSlide.addShape(pptx.ShapeType.ellipse, {
      x: 0.4, y: y + 0.05, w: 0.45, h: 0.45,
      fill: { color: theme.accent },
      line: { color: theme.accent },
    });
    pSlide.addText(String(idx + 1), {
      x: 0.4, y: y + 0.05, w: 0.45, h: 0.45,
      fontSize: 14,
      bold: true,
      color: "FFFFFF",
      align: "center",
      valign: "middle",
      fontFace: "Calibri",
    });
    pSlide.addText(point, {
      x: 1.05, y: y, w: 8.5, h: 0.6,
      fontSize: 16,
      color: theme.title,
      fontFace: "Calibri",
      valign: "middle",
    });
  });
}

function addTwoColSlide(pptx: PptxGenJS, slide: SlideData, theme: ReturnType<typeof getTheme>) {
  const pSlide = pptx.addSlide();
  pSlide.background = { color: theme.bg };

  pSlide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: "100%", h: 1.1,
    fill: { color: theme.headerBg },
  });
  pSlide.addText(slide.title, {
    x: 0.4, y: 0.12, w: 9.2, h: 0.85,
    fontSize: 24,
    bold: true,
    color: theme.headerText,
    fontFace: "Calibri",
  });

  const mid = Math.ceil(slide.points.length / 2);
  const left = slide.points.slice(0, mid);
  const right = slide.points.slice(mid);

  const colW = 4.3;

  left.forEach((pt, i) => {
    pSlide.addText(`• ${pt}`, {
      x: 0.4, y: 1.4 + i * 0.9, w: colW, h: 0.75,
      fontSize: 15,
      color: theme.title,
      fontFace: "Calibri",
      bullet: false,
    });
  });

  right.forEach((pt, i) => {
    pSlide.addText(`• ${pt}`, {
      x: 5.1, y: 1.4 + i * 0.9, w: colW, h: 0.75,
      fontSize: 15,
      color: theme.title,
      fontFace: "Calibri",
    });
  });

  // Divider line
  pSlide.addShape(pptx.ShapeType.line, {
    x: 4.85, y: 1.2, w: 0, h: 5.0,
    line: { color: theme.accent, width: 1.5 },
  });
}

function addImageLeftSlide(pptx: PptxGenJS, slide: SlideData, theme: ReturnType<typeof getTheme>) {
  const pSlide = pptx.addSlide();
  pSlide.background = { color: theme.bg };

  pSlide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: "100%", h: 1.1,
    fill: { color: theme.headerBg },
  });
  pSlide.addText(slide.title, {
    x: 0.4, y: 0.12, w: 9.2, h: 0.85,
    fontSize: 24,
    bold: true,
    color: theme.headerText,
    fontFace: "Calibri",
  });

  // Image placeholder or actual image on left
  const imgMedia = slide.media.find((m) => m.type === "image");
  if (imgMedia) {
    const imgPath = path.join(process.cwd(), "public", imgMedia.path);
    if (fs.existsSync(imgPath)) {
      pSlide.addImage({ path: imgPath, x: 0.3, y: 1.3, w: 4.0, h: 4.0 });
    } else {
      pSlide.addShape(pptx.ShapeType.rect, {
        x: 0.3, y: 1.3, w: 4.0, h: 4.0,
        fill: { color: "E5E7EB" },
      });
    }
  } else {
    pSlide.addShape(pptx.ShapeType.rect, {
      x: 0.3, y: 1.3, w: 4.0, h: 4.0,
      fill: { color: "FED7AA" },
    });
    pSlide.addText("[Image]", {
      x: 0.3, y: 2.8, w: 4.0, h: 0.6,
      fontSize: 14,
      color: theme.accent,
      align: "center",
    });
  }

  slide.points.forEach((pt, i) => {
    pSlide.addText(`${i + 1}. ${pt}`, {
      x: 4.7, y: 1.4 + i * 1.0, w: 5.0, h: 0.75,
      fontSize: 15,
      color: theme.title,
      fontFace: "Calibri",
    });
  });
}

function addFullImageSlide(pptx: PptxGenJS, slide: SlideData, theme: ReturnType<typeof getTheme>) {
  const pSlide = pptx.addSlide();

  const imgMedia = slide.media.find((m) => m.type === "image");
  if (imgMedia) {
    const imgPath = path.join(process.cwd(), "public", imgMedia.path);
    if (fs.existsSync(imgPath)) {
      pSlide.background = { path: imgPath };
    } else {
      pSlide.background = { color: theme.headerBg };
    }
  } else {
    pSlide.background = { color: theme.headerBg };
  }

  // Dark overlay for readability
  pSlide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: "100%", h: "100%",
    fill: { color: "000000", transparency: 40 },
  });

  pSlide.addText(slide.title, {
    x: 0.5, y: 2.0, w: 9.0, h: 1.5,
    fontSize: 36,
    bold: true,
    color: "FFFFFF",
    align: "center",
    shadow: { type: "outer", blur: 10, offset: 3, angle: 45, color: "000000" },
  });

  if (slide.subtitle) {
    pSlide.addText(slide.subtitle, {
      x: 0.5, y: 3.7, w: 9.0, h: 0.8,
      fontSize: 18,
      color: "FFE4C4",
      align: "center",
    });
  }
}

export async function generatePptx(project: ProjectData): Promise<Buffer> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.title = project.title;
  pptx.author = "coSlides";

  const theme = getTheme(project.theme);

  const sorted = [...project.slides].sort((a, b) => a.order - b.order);

  for (const slide of sorted) {
    const layout: SlideLayout = slide.layout as SlideLayout;
    switch (layout) {
      case "title":
        addTitleSlide(pptx, slide, theme);
        break;
      case "two-col":
        addTwoColSlide(pptx, slide, theme);
        break;
      case "image-left":
        addImageLeftSlide(pptx, slide, theme);
        break;
      case "full-image":
        addFullImageSlide(pptx, slide, theme);
        break;
      default:
        addBulletSlide(pptx, slide, theme);
    }
  }

  // pptxgenjs returns ArrayBuffer/Buffer in Node
  const buf = (await pptx.write({ outputType: "nodebuffer" })) as Buffer;
  return buf;
}
