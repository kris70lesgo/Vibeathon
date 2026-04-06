import { buildExtractionPrompt } from "@/lib/prompts/extraction";
import { PIPELINE_LIMITS } from "@/lib/config";
import { extractFactsWithFallback } from "@/lib/pipeline/ai";
import { FactClaim, SourceRecord } from "@/lib/types";
import { createId, eventKey, normalizeClaim } from "@/lib/utils";

export async function runExtraction(sources: SourceRecord[]) {
  const claims: FactClaim[] = [];
  const aiPriorityIds = new Set(
    [...sources]
      .filter((source) => Boolean(source.clusterId))
      .sort((a, b) => {
        const scoreA = a.trustScore * 1000 + a.rawBody.length;
        const scoreB = b.trustScore * 1000 + b.rawBody.length;
        return scoreB - scoreA;
      })
      .slice(0, PIPELINE_LIMITS.maxAiExtractionsPerRun)
      .map((source) => source.id)
  );

  for (const source of sources) {
    if (!source.clusterId) continue;

    const facts = await extractFactsWithFallback(
      buildExtractionPrompt(source),
      source.rawBody,
      source.title,
      source.publishedAt,
      aiPriorityIds.has(source.id)
    );

    const factEntries: Array<[string, string[] | string]> = [
      ["event", facts.what],
      ["entity", facts.who],
      ["date", facts.when],
      ["amount", facts.numbers],
      ["location", facts.locations],
      ["metric", facts.context]
    ];

    for (const [claimType, value] of factEntries) {
      const values = Array.isArray(value) ? value : [value];
      for (const item of values.filter(Boolean)) {
        claims.push({
          id: createId(source.id, claimType, item),
          clusterId: source.clusterId,
          sourceId: source.id,
          claimType: claimType as FactClaim["claimType"],
          claimKey: claimType,
          claimValue: item,
          normalizedValue:
            claimType === "event" ? eventKey(item) : normalizeClaim(item),
          extractionConfidence: 0.75
        });
      }
    }
  }

  return claims;
}
