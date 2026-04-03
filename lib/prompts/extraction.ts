import { SourceRecord } from "@/lib/types";

export function buildExtractionPrompt(source: SourceRecord) {
  return [
    "You are an objective news desk researcher.",
    "Extract only facts that are explicitly supported by the article text.",
    "Return strict JSON with keys: who, what, when, numbers, locations, context.",
    "Each key must contain an array except `what`, which must be a short sentence.",
    "Do not infer or embellish.",
    "",
    `Headline: ${source.title}`,
    `Source: ${source.sourceName}`,
    `Published: ${source.publishedAt}`,
    "",
    source.rawBody
  ].join("\n");
}
