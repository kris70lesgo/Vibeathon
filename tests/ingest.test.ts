import { toSourceRecords } from "@/lib/pipeline/ingest";

describe("toSourceRecords", () => {
  it("normalizes provider articles and drops duplicate URLs", () => {
    const records = toSourceRecords([
      {
        provider: "rss",
        sourceName: "TechCrunch",
        domain: "techcrunch.com",
        url: "https://techcrunch.com/story",
        title: "AI startup raises capital",
        publishedAt: "2026-04-02T00:00:00.000Z",
        excerpt: "A startup funding story."
      },
      {
        provider: "rss",
        sourceName: "TechCrunch",
        domain: "techcrunch.com",
        url: "https://techcrunch.com/story",
        title: "AI startup raises capital",
        publishedAt: "2026-04-02T00:00:00.000Z",
        excerpt: "Duplicate item."
      }
    ]);

    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      provider: "rss",
      sourceName: "TechCrunch",
      fetchStatus: "pending",
      parserStatus: "unparsed"
    });
  });
});
