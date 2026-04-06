import { runPipeline } from "@/lib/pipeline/pipeline";
import { InMemoryNewsRepository } from "@/lib/repository";
import { vi } from "vitest";

vi.mock("@/lib/pipeline/ingest", () => ({
  runIngest: vi.fn(async () => [
    {
      id: "src-1",
      provider: "rss",
      sourceName: "Reuters",
      domain: "reuters.com",
      url: "https://www.reuters.com/world/openai-funding",
      title: "OpenAI raises $5 billion in new funding round",
      publishedAt: "2026-04-02T06:00:00.000Z",
      rawExcerpt: "OpenAI is said to have raised fresh capital.",
      rawBody: "",
      canonicalUrl: null,
      trustScore: 0.95,
      fetchStatus: "pending",
      parserStatus: "unparsed",
      fetchError: null,
      language: "en",
      topicTags: ["ai", "funding"]
    },
    {
      id: "src-2",
      provider: "rss",
      sourceName: "TechCrunch",
      domain: "techcrunch.com",
      url: "https://techcrunch.com/openai-funding",
      title: "OpenAI raises $5 billion as investors double down on AI",
      publishedAt: "2026-04-02T06:20:00.000Z",
      rawExcerpt: "TechCrunch confirms the round.",
      rawBody: "",
      canonicalUrl: null,
      trustScore: 0.85,
      fetchStatus: "pending",
      parserStatus: "unparsed",
      fetchError: null,
      language: "en",
      topicTags: ["ai", "funding"]
    },
    {
      id: "src-3",
      provider: "rss",
      sourceName: "VentureBeat",
      domain: "venturebeat.com",
      url: "https://venturebeat.com/openai-funding",
      title: "VentureBeat: OpenAI completes $5 billion raise",
      publishedAt: "2026-04-02T07:00:00.000Z",
      rawExcerpt: "The round backs AI infrastructure.",
      rawBody: "",
      canonicalUrl: null,
      trustScore: 0.8,
      fetchStatus: "pending",
      parserStatus: "unparsed",
      fetchError: null,
      language: "en",
      topicTags: ["ai", "funding"]
    },
    {
      id: "src-4",
      provider: "rss",
      sourceName: "WIRED",
      domain: "wired.com",
      url: "https://wired.com/openai-funding",
      title: "WIRED confirms OpenAI closes $5 billion funding round",
      publishedAt: "2026-04-02T07:10:00.000Z",
      rawExcerpt: "WIRED confirms the same round.",
      rawBody: "",
      canonicalUrl: null,
      trustScore: 0.8,
      fetchStatus: "pending",
      parserStatus: "unparsed",
      fetchError: null,
      language: "en",
      topicTags: ["ai", "funding"]
    }
  ])
}));

vi.mock("@/lib/pipeline/ai", async () => {
  const actual = await vi.importActual<typeof import("@/lib/pipeline/ai")>("@/lib/pipeline/ai");
  return {
    ...actual,
    embedText: vi.fn(async () => [1, 0, 0]),
    completeJson: vi.fn(async () => null)
  };
});

describe("runPipeline", () => {
  it("produces one publishable story from corroborated inputs", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => ({
        ok: true,
        url,
        text: async () =>
          "<article><p>OpenAI raises $5 billion in new funding round on April 2, 2026. The company said the capital will support infrastructure expansion, enterprise sales, and new model deployment across its commercial product line.</p><p>Executives described the round as a way to accelerate product delivery for large businesses and to strengthen compute access in a highly competitive AI market. Multiple outlets confirmed the event and aligned on the core figures.</p><p>Supporters of the deal said the funding gives OpenAI more room to invest in reliability, deployment tooling, and the operating systems that connect frontier models to real customer work. The broader point of the announcement is that serious AI companies are still able to attract very large rounds when the market sees durable demand.</p></article>"
      }))
    );

    const repository = new InMemoryNewsRepository();
    const result = await runPipeline({
      repository,
      now: () => new Date("2026-04-02T09:00:00.000Z")
    });

    expect(result.publishedCount).toBe(1);
    expect((await repository.listPublishedStories())[0].headline).toContain("OpenAI");
  });
});
