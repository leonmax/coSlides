"use client";

import { useState, useRef, useEffect } from "react";
import { useEditorStore } from "@/store/editor";
import type { SlideData, ChatMessage } from "@/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Loader2, Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  slide: SlideData;
}

export function SlideChat({ slide }: Props) {
  const { updateSlide } = useEditorStore();
  const [messages, setMessages] = useState<ChatMessage[]>(slide.chatHistory);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setMessages(slide.chatHistory);
  }, [slide.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  async function sendMessage() {
    if (!input.trim() || streaming) return;
    const userMsg: ChatMessage = {
      role: "user",
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput("");
    setStreaming(true);

    abortRef.current = new AbortController();

    let assistantText = "";
    const assistantMsg: ChatMessage = {
      role: "assistant",
      content: "",
      timestamp: new Date().toISOString(),
    };

    setMessages([...newHistory, assistantMsg]);

    try {
      const res = await fetch("/api/ai/slide-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slide,
          chatHistory: messages,
          userMessage: userMsg.content,
        }),
        signal: abortRef.current.signal,
      });

      if (!res.ok || !res.body) throw new Error("Stream failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantText += decoder.decode(value, { stream: true });
        setMessages((prev) => [
          ...prev.slice(0, -1),
          { ...assistantMsg, content: assistantText },
        ]);
      }

      // Parse any commands from the AI response
      const finalHistory = [...newHistory, { ...assistantMsg, content: assistantText }];

      // Check if AI returned JSON updates
      const pointsMatch = assistantText.match(/"points"\s*:\s*(\[[\s\S]*?\])/);
      const layoutMatch = assistantText.match(/"layout"\s*:\s*"([^"]+)"/);

      const slideUpdates: Partial<SlideData> = {};
      if (pointsMatch) {
        try {
          slideUpdates.points = JSON.parse(pointsMatch[1]);
        } catch { /* ignore */ }
      }
      if (layoutMatch) {
        slideUpdates.layout = layoutMatch[1] as SlideData["layout"];
      }

      // Save chat history to DB
      await fetch(`/api/slides/${slide.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatHistory: finalHistory, ...slideUpdates }),
      });

      updateSlide(slide.id, { chatHistory: finalHistory, ...slideUpdates });
      setMessages(finalHistory);
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setMessages(newHistory);
      }
    } finally {
      setStreaming(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-2.5 border-b shrink-0">
        <h3 className="text-sm font-semibold">AI Chat</h3>
        <p className="text-xs text-muted-foreground">Discuss and refine this slide</p>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-8 text-muted-foreground text-xs space-y-1">
            <Bot className="w-8 h-8 mx-auto opacity-30 mb-2" />
            <p>Ask AI to improve this slide.</p>
            <p className="text-[11px]">Try: &ldquo;Rewrite the bullet points more concisely&rdquo;</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={cn("flex gap-2", msg.role === "user" ? "flex-row-reverse" : "flex-row")}>
            <div className={cn(
              "w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5",
              msg.role === "user" ? "bg-orange-100" : "bg-stone-100"
            )}>
              {msg.role === "user" ? <User className="w-3.5 h-3.5 text-orange-600" /> : <Bot className="w-3.5 h-3.5 text-stone-600" />}
            </div>
            <div className={cn(
              "rounded-xl px-3 py-2 text-xs leading-relaxed max-w-[85%] whitespace-pre-wrap",
              msg.role === "user" ? "bg-orange-500 text-white" : "bg-stone-100 text-stone-800"
            )}>
              {msg.content}
              {streaming && i === messages.length - 1 && msg.role === "assistant" && (
                <span className="cursor-blink" />
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t shrink-0">
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            placeholder="Ask AI to improve this slide..."
            className="text-xs min-h-[60px] resize-none"
            disabled={streaming}
          />
          <Button
            variant="gradient"
            size="icon"
            onClick={sendMessage}
            disabled={streaming || !input.trim()}
            className="shrink-0 self-end"
          >
            {streaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground mt-1">Shift+Enter for newline · Enter to send</p>
      </div>
    </div>
  );
}
