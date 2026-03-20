import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import Anthropic from "@anthropic-ai/sdk";
import { buildLayoutSuggestionPrompt } from "@/lib/ai/prompts";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { title, points, sketchBase64, sketchMimeType } = await req.json();
  if (!title) return NextResponse.json({ error: "title required" }, { status: 400 });

  let userContent: Anthropic.MessageParam["content"];
  if (sketchBase64 && sketchMimeType) {
    userContent = [
      {
        type: "image",
        source: {
          type: "base64",
          media_type: sketchMimeType as "image/jpeg" | "image/png" | "image/gif" | "image/webp",
          data: sketchBase64,
        },
      },
      {
        type: "text",
        text: `Here is the user's hand-drawn sketch for this slide.\n\n${buildLayoutSuggestionPrompt(title, points ?? [])}`,
      },
    ];
  } else {
    userContent = buildLayoutSuggestionPrompt(title, points ?? []);
  }

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 256,
    messages: [{ role: "user", content: userContent }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0]);
      return NextResponse.json(result);
    }
  } catch {
    // fallback
  }
  return NextResponse.json({ layout: "bullet", reason: "Default layout suggestion" });
}
