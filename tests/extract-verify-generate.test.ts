import { runExtraction } from "@/lib/pipeline/extract";
import { runGeneration } from "@/lib/pipeline/generate";
import { runVerification } from "@/lib/pipeline/verify";
import { ClusterRecord } from "@/lib/types";
import { FIXTURE_SOURCES } from "@/tests/fixtures/sources";
import { vi } from "vitest";

vi.mock("@/lib/pipeline/ai", async () => {
  const actual = await vi.importActual<typeof import("@/lib/pipeline/ai")>("@/lib/pipeline/ai");
  return {
    ...actual,
    completeJson: vi.fn(async () => null)
  };
});

describe("verification pipeline", () => {
  const cluster: ClusterRecord = {
    id: "cluster-openai-funding",
    storyKey: "openai-funding",
    status: "pending",
    topicTags: ["ai", "funding"],
    sourceIds: ["src-1", "src-2", "src-3", "src-4", "src-5"],
    embeddingVersion: "test",
    clusterConfidence: 0.82,
    createdAt: "2026-04-02T08:00:00.000Z",
    updatedAt: "2026-04-02T08:00:00.000Z"
  };

  const clusteredSources = FIXTURE_SOURCES.map((source) => ({
    ...source,
    clusterId: cluster.id
  }));

  it("publishes when at least one trusted source supports the event", async () => {
    const claims = await runExtraction(clusteredSources);
    const verification = runVerification(cluster, clusteredSources, claims);

    expect(verification.publishable).toBe(true);
    expect(verification.agreeingSourceIds.length).toBeGreaterThanOrEqual(1);

    const story = await runGeneration({
      cluster,
      sources: clusteredSources,
      verification,
      now: () => new Date("2026-04-02T09:00:00.000Z")
    });

    expect(story.headline).toContain("OpenAI");
    expect(story.sourceSnapshot.length).toBeGreaterThanOrEqual(1);
  });

  it("holds stories when no trusted domain supports the event", async () => {
    const unsupportedSources = [
      {
        ...clusteredSources[4],
        clusterId: cluster.id
      }
    ];
    const claims = await runExtraction(
      unsupportedSources.map((source) => ({
        ...source,
        clusterId: cluster.id
      }))
    );
    const verification = runVerification(
      { ...cluster, sourceIds: ["src-5"], clusterConfidence: 0.35 },
      unsupportedSources,
      claims
    );

    expect(verification.publishable).toBe(false);
  });

  it("holds stories when only a low-trust single domain supports the event", async () => {
    const lowTrustSources = [
      {
        ...clusteredSources[4],
        clusterId: cluster.id
      }
    ];
    const claims = await runExtraction(lowTrustSources);
    const verification = runVerification(
      { ...cluster, sourceIds: ["src-5"], clusterConfidence: 0.35 },
      lowTrustSources,
      claims
    );

    expect(verification.publishable).toBe(false);
  });
});
