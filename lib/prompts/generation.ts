export function buildGenerationPrompt(input: {
  headlineHint: string;
  facts: Record<string, string | string[]>;
  summary: string;
  sources: string[];
  sourcePackets: Array<{
    sourceName: string;
    title: string;
    publishedAt: string;
    bodyExcerpt: string;
  }>;
}) {
  return [
    "You are writing for a serious AI and startup publication.",
    "Write a complete news article in a neutral, reported newsroom voice.",
    "Use only the verified facts and source packets provided below.",
    "Do not invent names, dates, amounts, context, motives, or quotations.",
    "Return strict JSON with keys: headline, deck, bodyMarkdown.",
    "The bodyMarkdown must be 700 to 1100 words and must contain 7 to 10 full paragraphs.",
    "Paragraph 1 must be a strong lead that states what happened, who is involved, and why it matters.",
    "The middle paragraphs should add concrete details, relevant context, and what the corroborating sources say.",
    "The final paragraph should close with restrained context about why the event matters in the AI or startup landscape.",
    "Never write meta lines like 'this article is intentionally conservative' or describe the pipeline itself inside the article body.",
    "If transaction size, date, valuation, or other details are not confirmed, omit them cleanly instead of using placeholders.",
    "The deck should be one sentence, 18 to 30 words, and should read like a publication subhead.",
    "Do not use em dashes anywhere in the output.",
    "",
    `Headline hint: ${input.headlineHint}`,
    `Verification summary: ${input.summary}`,
    `Supporting sources: ${input.sources.join(", ")}`,
    `Facts: ${JSON.stringify(input.facts)}`,
    `Source packets: ${JSON.stringify(input.sourcePackets)}`
  ].join("\n");
}
