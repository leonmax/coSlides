"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Sparkles, Loader2, ChevronRight } from "lucide-react";
import type { AISlideBreakdown } from "@/types";

const EXAMPLE_OUTLINE = `1. 市场背景：AI 行业爆发式增长
2. 核心问题：传统企业 AI 转型三大痛点
3. 我们的解决方案：智能中台架构
4. 产品演示：三步完成 AI 接入
5. 商业模式：SaaS + 定制化服务
6. 市场机会：3000 亿规模蓝海
7. 团队优势：顶尖 AI 工程师 + 行业老兵
8. 融资计划：A 轮 3000 万，18 个月目标`;

export function NewProjectForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [outline, setOutline] = useState("");
  const [step, setStep] = useState<"input" | "generating" | "preview">("input");
  const [streamedText, setStreamedText] = useState("");
  const [slides, setSlides] = useState<AISlideBreakdown[]>([]);
  const [saving, setSaving] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !outline.trim()) return;

    setStep("generating");
    setStreamedText("");

    abortRef.current = new AbortController();

    const res = await fetch("/api/ai/outline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, outline }),
      signal: abortRef.current.signal,
    });

    if (!res.ok || !res.body) {
      setStep("input");
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let full = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      full += decoder.decode(value, { stream: true });
      setStreamedText(full);
    }

    // Parse JSON from streamed text
    try {
      const jsonMatch = full.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed: AISlideBreakdown[] = JSON.parse(jsonMatch[0]);
        setSlides(parsed);
        setStep("preview");
      } else {
        setStep("input");
      }
    } catch {
      setStep("input");
    }
  }

  async function handleSave() {
    setSaving(true);
    // Create project
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, outline }),
    });
    if (!res.ok) { setSaving(false); return; }
    const project = await res.json();

    // Create slides
    await fetch(`/api/projects/${project.id}/slides`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(slides),
    });

    router.push(`/projects/${project.id}`);
  }

  if (step === "generating") {
    return (
      <Card className="border-orange-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-orange-500 animate-pulse" />
            AI is breaking down your outline...
          </CardTitle>
          <CardDescription>Generating MECE slide structure with story flow</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-stone-50 rounded-lg p-4 font-mono text-sm text-stone-700 min-h-40 max-h-80 overflow-y-auto whitespace-pre-wrap">
            {streamedText}
            <span className="cursor-blink" />
          </div>
          <Button variant="outline" className="mt-4" onClick={() => { abortRef.current?.abort(); setStep("input"); }}>
            Cancel
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (step === "preview") {
    return (
      <div className="space-y-4">
        <Card className="border-orange-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-orange-500" />
              {slides.length} slides generated — Review & Save
            </CardTitle>
            <CardDescription>Each title tells one story. Check the flow before saving.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            {slides.map((slide, i) => (
              <div key={i} className="flex gap-3 items-start p-3 rounded-lg border border-orange-100 bg-orange-50/50">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-rose-400 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {slide.order}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm text-stone-800">{slide.title}</p>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-orange-100 text-orange-700">{slide.layout}</span>
                  </div>
                  {slide.subtitle && <p className="text-xs text-muted-foreground mt-0.5">{slide.subtitle}</p>}
                  <ul className="mt-1.5 space-y-0.5">
                    {slide.points.map((pt, j) => (
                      <li key={j} className="text-xs text-stone-600 flex gap-1.5">
                        <ChevronRight className="w-3 h-3 shrink-0 mt-0.5 text-orange-400" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setStep("input")}>
            Back & Re-generate
          </Button>
          <Button variant="gradient" onClick={handleSave} disabled={saving} className="flex-1">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save & Open Editor"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Card className="border-orange-100 shadow-sm">
      <CardHeader>
        <CardTitle>Presentation Details</CardTitle>
        <CardDescription>
          Write a rough outline — one topic per line. AI will structure it into a narrative.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleGenerate}>
        <CardContent className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="title">Presentation Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. AI 赋能企业转型 — 投资人路演"
              required
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="outline">Your Outline</Label>
              <button
                type="button"
                className="text-xs text-orange-600 hover:underline"
                onClick={() => setOutline(EXAMPLE_OUTLINE)}
              >
                Load example
              </button>
            </div>
            <Textarea
              id="outline"
              value={outline}
              onChange={(e) => setOutline(e.target.value)}
              placeholder={"1. Introduction\n2. Problem Statement\n3. Our Solution\n4. Market Opportunity\n5. Team\n6. Call to Action"}
              className="min-h-[220px] font-mono text-sm"
              required
            />
            <p className="text-xs text-muted-foreground">
              One topic per line. Can be in Chinese or English. AI will generate MECE sub-points for each.
            </p>
          </div>
          <Button type="submit" variant="gradient" className="w-full" size="lg">
            <Sparkles className="w-4 h-4" />
            Generate Slide Breakdown
          </Button>
        </CardContent>
      </form>
    </Card>
  );
}
