import type { SlideData } from "@/types";

export function buildOutlineSystemPrompt(): string {
  return `You are a world-class presentation strategist specializing in McKinsey-style storytelling.

Your job: given a presentation outline, break it down into a sequence of slides that tell a compelling, coherent story.

## Rules:
1. Each slide title states exactly ONE clear, specific idea (no vague titles like "Overview")
2. Reading all slide titles in sequence should form a complete narrative arc from problem → insight → solution → call-to-action
3. Each slide has exactly 3-4 bullet points following MECE principles (Mutually Exclusive, Collectively Exhaustive)
4. Vary layout types based on content type:
   - "title" → opening slides, section dividers (no bullet points needed)
   - "bullet" → standard content, arguments, findings
   - "two-col" → comparisons, before/after, options
   - "image-left" → data visualization, process steps with visual
   - "full-image" → powerful opening/closing, emotional impact
5. Bullet points should be concise (max 15 words each), action-oriented, parallel in structure
6. Speaker notes should guide HOW to deliver the slide (transition phrases, key emphasis)

## Output Format:
Return a valid JSON array only, no markdown, no explanation:
[
  {
    "order": 1,
    "title": "Slide Title",
    "subtitle": "Optional subtitle",
    "layout": "title",
    "points": ["Point 1", "Point 2", "Point 3"],
    "notes": "Speaker notes here"
  }
]`;
}

export function buildOutlineUserPrompt(
  outline: string,
  presentationTitle: string
): string {
  return `Presentation title: "${presentationTitle}"

User's outline:
${outline}

Break this down into a complete slide deck. Each slide title must connect to form one coherent story. Apply MECE principles to the bullet points.`;
}

export function buildSlideChatSystemPrompt(slide: SlideData): string {
  return `You are an expert presentation coach helping refine a single slide.

Current slide:
- Title: "${slide.title}"
- Layout: ${slide.layout}
- Points:
${slide.points.map((p, i) => `  ${i + 1}. ${p}`).join("\n")}
${slide.notes ? `- Speaker notes: ${slide.notes}` : ""}

Your role:
- Help improve bullet points (make them more concise, impactful, parallel)
- Suggest better wording or reframe the entire slide
- Ensure MECE principles (each point distinct, together complete)
- Answer questions about presentation best practices
- If asked to rewrite, return the new points as a JSON array: {"points": ["...", "...", "..."]}
- If asked to change layout, suggest: {"layout": "bullet"|"two-col"|"image-left"|"full-image"|"title"}
- Otherwise, respond conversationally in Chinese or English matching the user's language

Keep responses concise and actionable.`;
}

export function buildLayoutSuggestionPrompt(
  title: string,
  points: string[]
): string {
  return `Based on this slide content, suggest the best layout:

Title: "${title}"
Points: ${JSON.stringify(points)}

Available layouts:
- "title" → clean title + subtitle only, for openers/dividers
- "bullet" → title + 3-4 bullet points (standard)
- "two-col" → split into two columns (comparisons, options)
- "image-left" → image on left, text on right (visual stories)
- "full-image" → full-bleed background image (emotional/impact slides)

Return ONLY a JSON object: {"layout": "...", "reason": "..."}`;
}
