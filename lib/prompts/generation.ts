export function buildGenerationPrompt(input: {
  headlineHint: string;
  facts: Record<string, string | string[]>;
  summary: string;
  sources: string[];
}) {
  return [
    "You are writing for a serious AI and startup publication.",
    "Write a full reported story in a neutral, newsroom voice.",
    "Use only the verified facts provided below.",
    "Do not invent names, dates, amounts, context, or quotations.",
    "Return JSON with keys: headline, deck, bodyMarkdown.",
    "The body should be 700-1000 words, with a strong lead, one contextual paragraph, and clean section breaks only if truly needed.",
    "",
    `Headline hint: ${input.headlineHint}`,
    `Verification summary: ${input.summary}`,
    `Supporting sources: ${input.sources.join(", ")}`,
    `Facts: ${JSON.stringify(input.facts)}`
  ].join("\n");
}
