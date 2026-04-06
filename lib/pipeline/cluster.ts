import { EMBEDDING_VERSION, PIPELINE_LIMITS } from "@/lib/config";
import { embedText } from "@/lib/pipeline/ai";
import { ClusterRecord, SourceRecord } from "@/lib/types";
import {
  average,
  cosineSimilarity,
  createId,
  hoursBetween,
  titleOverlapScore
} from "@/lib/utils";

export async function runClustering(
  sources: SourceRecord[],
  now: () => Date
): Promise<{ sources: SourceRecord[]; clusters: ClusterRecord[] }> {
  const pending = [...sources];

  for (const source of pending) {
    source.embedding = await embedText(
      `${source.title}\n${source.rawExcerpt}\n${source.rawBody.slice(0, 1200)}`
    );
  }

  const clusters: ClusterRecord[] = [];
  const clusteredSources: SourceRecord[] = [];

  while (pending.length > 0) {
    const current = pending.shift()!;
    const group = [current];

    for (let index = pending.length - 1; index >= 0; index -= 1) {
      const candidate = pending[index];
      const similarity = cosineSimilarity(current.embedding ?? [], candidate.embedding ?? []);
      const overlap = titleOverlapScore(current.title, candidate.title);
      const publishGapHours = hoursBetween(current.publishedAt, candidate.publishedAt);

      if (
        similarity >= PIPELINE_LIMITS.clusteringThreshold &&
        overlap >= 0.34 &&
        publishGapHours <= 72
      ) {
        group.push(candidate);
        pending.splice(index, 1);
      }
    }

    const clusterId = createId("cluster", current.title.slice(0, 80), current.publishedAt);
    const nowIso = now().toISOString();
    const cluster: ClusterRecord = {
      id: clusterId,
      storyKey: createId(...group.map((item) => item.title).slice(0, 2)),
      status: "pending",
      topicTags: [...new Set(group.flatMap((item) => item.topicTags))],
      sourceIds: group.map((item) => item.id),
      embeddingVersion: EMBEDDING_VERSION,
      clusterConfidence: average(
        group.map((item) => item.trustScore).concat(group.length / 5)
      ),
      createdAt: nowIso,
      updatedAt: nowIso
    };

    clusters.push(cluster);
    clusteredSources.push(
      ...group.map((source) => ({
        ...source,
        clusterId
      }))
    );
  }

  return { sources: clusteredSources, clusters };
}
