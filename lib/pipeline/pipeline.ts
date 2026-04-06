import { runClustering } from "@/lib/pipeline/cluster";
import { runExtraction } from "@/lib/pipeline/extract";
import { runBodyFetch } from "@/lib/pipeline/fetch-body";
import { runFiltering } from "@/lib/pipeline/filter";
import { runGeneration } from "@/lib/pipeline/generate";
import { runIngest } from "@/lib/pipeline/ingest";
import { runVerification } from "@/lib/pipeline/verify";
import { PipelineContext } from "@/lib/types";

export async function runPipeline(context: PipelineContext) {
  const prepared = await preparePipelineData(context);

  const publishedStories = [];

  for (const cluster of prepared.clusters) {
    const verification = runVerification(cluster, prepared.sources, prepared.claims);
    if (!verification.publishable) continue;

    const story = await runGeneration({
      cluster,
      sources: prepared.sources,
      verification,
      now: context.now
    });

    await context.repository.saveStory(story);
    publishedStories.push(story);
  }

  return {
    ingestedCount: prepared.ingested.length,
    fetchedCount: prepared.fetched.filter((source) => source.fetchStatus === "fetched").length,
    filteredCount: prepared.filtered.length,
    clusterCount: prepared.clusters.length,
    publishedCount: publishedStories.length,
    stories: publishedStories
  };
}

export async function runPipelineGenerateOne(context: PipelineContext) {
  const prepared = await preparePipelineData(context);
  const existingStories = await context.repository.listPublishedStories();
  const existingClusterIds = new Set(existingStories.map((story) => story.clusterId));
  const candidates: Array<{
    cluster: (typeof prepared.clusters)[number];
    verification: ReturnType<typeof runVerification>;
    priority: number;
  }> = [];

  for (const cluster of prepared.clusters) {
    if (existingClusterIds.has(cluster.id)) continue;

    const verification = runVerification(cluster, prepared.sources, prepared.claims);
    if (verification.publishable) {
      candidates.push({
        cluster,
        verification,
        priority: 200 + cluster.clusterConfidence
      });
    }
  }

  const winner = candidates.sort((a, b) => b.priority - a.priority)[0];

  if (!winner) {
    return {
      ingestedCount: prepared.ingested.length,
      fetchedCount: prepared.fetched.filter((source) => source.fetchStatus === "fetched").length,
      filteredCount: prepared.filtered.length,
      clusterCount: prepared.clusters.length,
      publishedCount: 0,
      stories: []
    };
  }

  const story = await runGeneration({
    cluster: winner.cluster,
    sources: prepared.sources,
    verification: winner.verification,
    now: context.now
  });

  await context.repository.saveStory(story);

  return {
    ingestedCount: prepared.ingested.length,
    fetchedCount: prepared.fetched.filter((source) => source.fetchStatus === "fetched").length,
    filteredCount: prepared.filtered.length,
    clusterCount: prepared.clusters.length,
    publishedCount: 1,
    stories: [story]
  };
}

async function preparePipelineData(context: PipelineContext) {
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

  return {
    ingested,
    fetched,
    filtered,
    sources: clusteringResult.sources,
    clusters: clusteringResult.clusters,
    claims
  };
}
