import { buildExtractionPrompt } from "@/lib/prompts/extraction";
import { extractFactsWithFallback } from "@/lib/pipeline/ai";
import { FactClaim, SourceRecord } from "@/lib/types";
import { createId, normalizeClaim } from "@/lib/utils";

export async function runExtraction(sources: SourceRecord[]) {
  const claims: FactClaim[] = [];

  for (const source of sources) {
    if (!source.clusterId) continue;

    const facts = await extractFactsWithFallback(
      buildExtractionPrompt(source),
      source.rawBody,
      source.title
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
          normalizedValue: normalizeClaim(item),
          extractionConfidence: 0.75
        });
      }
    }
  }

  return claims;
}
