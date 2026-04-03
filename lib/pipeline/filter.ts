import { PIPELINE_LIMITS } from "@/lib/config";
import { SourceRecord } from "@/lib/types";
import { isAiOrStartupStory } from "@/lib/utils";

export function runFiltering(sources: SourceRecord[]) {
  const seenTitles = new Set<string>();

  return sources.filter((source) => {
    if (source.fetchStatus !== "fetched") return false;
    if (source.rawBody.length < PIPELINE_LIMITS.minBodyLength) return false;
    if (!isAiOrStartupStory(`${source.title} ${source.rawExcerpt} ${source.rawBody}`)) {
      return false;
    }

    const normalizedTitle = source.title.toLowerCase().replace(/[^a-z0-9]+/g, " ");
    if (seenTitles.has(normalizedTitle)) return false;
    seenTitles.add(normalizedTitle);
    return true;
  });
}
