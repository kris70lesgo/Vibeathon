import { runClustering } from "@/lib/pipeline/cluster";
import { FIXTURE_SOURCES } from "@/tests/fixtures/sources";
import { vi } from "vitest";

vi.mock("@/lib/pipeline/ai", () => ({
  embedText: vi.fn(async (text: string) => {
    if (text.includes("OpenAI")) return [1, 0, 0];
    return [0, 1, 0];
  })
}));

describe("runClustering", () => {
  it("groups semantically similar stories into a cluster", async () => {
    const { clusters, sources } = await runClustering(FIXTURE_SOURCES.slice(0, 3), () =>
      new Date("2026-04-02T08:00:00.000Z")
    );

    expect(clusters).toHaveLength(1);
    expect(clusters[0].sourceIds).toHaveLength(3);
    expect(sources.every((source) => source.clusterId)).toBe(true);
  });
});
