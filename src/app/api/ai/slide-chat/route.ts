import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import Anthropic from "@anthropic-ai/sdk";
import { buildSlideChatSystemPrompt } from "@/lib/ai/prompts";
import type { SlideData, ChatMessage } from "@/types";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  const {
    slide,
    chatHistory,
    userMessage,
    sketchBase64,
    sketchMimeType,
  }: {
    slide: SlideData;
    chatHistory: ChatMessage[];
    userMessage: string;
    sketchBase64?: string;
    sketchMimeType?: string;
  } = await req.json();

  if (!slide || !userMessage) {
    return new Response(JSON.stringify({ error: "slide and userMessage required" }), { status: 400 });
  }

  // Build message history for Claude
  const messages: Anthropic.MessageParam[] = chatHistory
    .slice(-10) // last 10 messages for context
    .map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: msg.content,
    }));

  // Add current user message, optionally with sketch image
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
      { type: "text", text: userMessage },
    ];
  } else {
    userContent = userMessage;
  }

  messages.push({ role: "user", content: userContent });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const response = await anthropic.messages.create({
          model: "claude-sonnet-4-6",
          max_tokens: 2048,
          stream: true,
          system: buildSlideChatSystemPrompt(slide),
          messages,
        });

        for await (const event of response) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
    },
  });
}
