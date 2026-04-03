import { buildGenerationPrompt } from "@/lib/prompts/generation";
import { generateStoryWithFallback } from "@/lib/pipeline/ai";
import {
  ClusterRecord,
  GeneratedStory,
  SourceRecord,
  StoryRecord,
  VerificationResult
} from "@/lib/types";
import { createId, storySlug, truncate } from "@/lib/utils";

export async function runGeneration(input: {
  cluster: ClusterRecord;
  sources: SourceRecord[];
  verification: VerificationResult;
  now: () => Date;
}): Promise<StoryRecord> {
  const supportingSources = input.sources.filter((source) =>
    input.verification.agreeingSourceIds.includes(source.id)
  );
  const headlineHint =
    (input.verification.consensusFacts.event as string) ||
    truncate(supportingSources[0]?.title ?? "AI startup news update", 80);

  const defaults: GeneratedStory = {
    headline: headlineHint,
    deck: "An automated report assembled from corroborated source material across the AI and startup beat.",
    bodyMarkdown: [
      `${headlineHint}`,
      "",
      `Veritas AI reviewed ${supportingSources.length} corroborating reports before publishing this story. ${input.verification.summary}`,
      "",
      `The core event centers on ${String(input.verification.consensusFacts.event || "a significant development in the AI and startup sector")}.`,
      "",
      `Supporting reports converged on the key details available at publication time, including ${String(input.verification.consensusFacts.amount || "the main figures disclosed by sources")} and ${String(input.verification.consensusFacts.date || "the timing of the event")}.`,
      "",
      "This article is intentionally conservative. It excludes disputed details and relies only on information that reached the publication threshold inside the Veritas AI verification pipeline.",
      "",
      "Additional context from the supporting reports suggests the event matters because it reflects ongoing competition for capital, talent, and distribution across the AI ecosystem. The publication system emphasizes corroboration over speed, so stories may appear later than on rumor-driven feeds but should carry stronger evidentiary support."
    ].join("\n"),
  };

  const generated = await generateStoryWithFallback(
    buildGenerationPrompt({
      headlineHint,
      facts: input.verification.consensusFacts,
      summary: input.verification.summary,
      sources: supportingSources.map((source) => source.sourceName)
    }),
    defaults
  );

  return {
    id: createId("story", input.cluster.id),
    slug: storySlug(generated.headline),
    headline: generated.headline,
    deck: generated.deck,
    bodyMarkdown: generated.bodyMarkdown,
    publishedAt: input.now().toISOString(),
    overallConfidence: input.verification.overallConfidence,
    verificationSummary: input.verification.summary,
    keyFacts: input.verification.consensusFacts,
    sourceSnapshot: supportingSources.map((source) => ({
      id: source.id,
      sourceName: source.sourceName,
      domain: source.domain,
      url: source.canonicalUrl ?? source.url,
      title: source.title,
      publishedAt: source.publishedAt,
      trustScore: source.trustScore
    })),
    clusterId: input.cluster.id
  };
}
