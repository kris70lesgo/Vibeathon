import { runClustering } from "@/lib/pipeline/cluster";
import { runExtraction } from "@/lib/pipeline/extract";
import { runBodyFetch } from "@/lib/pipeline/fetch-body";
import { runFiltering } from "@/lib/pipeline/filter";
import { runGeneration } from "@/lib/pipeline/generate";
import { runIngest } from "@/lib/pipeline/ingest";
import { runVerification } from "@/lib/pipeline/verify";
import { PipelineContext } from "@/lib/types";

export async function runPipeline(context: PipelineContext) {
  const ingested = await runIngest();
  await context.repository.saveSources(ingested);

  const fetched = await runBodyFetch(ingested);
  await context.repository.updateSources(fetched);

  const filtered = runFiltering(fetched);
  await context.repository.updateSources(filtered);

  const clusteringResult = await runClustering(filtered, context.now);
  await context.repository.updateSources(clusteringResult.sources);
  await context.repository.saveClusters(clusteringResult.clusters);

  const claims = await runExtraction(clusteringResult.sources);
  await context.repository.saveFactClaims(claims);

  const publishedStories = [];

  for (const cluster of clusteringResult.clusters) {
    const verification = runVerification(cluster, clusteringResult.sources, claims);
    if (!verification.publishable) continue;

    const story = await runGeneration({
      cluster,
      sources: clusteringResult.sources,
      verification,
      now: context.now
    });

    await context.repository.saveStory(story);
    publishedStories.push(story);
  }

  return {
    ingestedCount: ingested.length,
    fetchedCount: fetched.filter((source) => source.fetchStatus === "fetched").length,
    filteredCount: filtered.length,
    clusterCount: clusteringResult.clusters.length,
    publishedCount: publishedStories.length,
    stories: publishedStories
  };
}
