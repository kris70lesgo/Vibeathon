import { SourceRecord } from "@/lib/types";

export const FIXTURE_SOURCES: SourceRecord[] = [
  {
    id: "src-1",
    provider: "rss",
    sourceName: "Reuters",
    domain: "reuters.com",
    url: "https://www.reuters.com/world/openai-funding",
    title: "OpenAI raises $5 billion in new funding round",
    publishedAt: "2026-04-02T06:00:00.000Z",
    rawExcerpt: "OpenAI is said to have raised fresh capital.",
    rawBody:
      "OpenAI raises $5 billion in new funding round. Reuters reports that OpenAI secured $5 billion from investors on April 2, 2026. The funding supports infrastructure expansion and enterprise products in the United States.",
    canonicalUrl: "https://www.reuters.com/world/openai-funding",
    trustScore: 0.95,
    fetchStatus: "fetched",
    parserStatus: "parsed",
    fetchError: null,
    language: "en",
    topicTags: ["ai", "funding"],
    embedding: [1, 0, 0]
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
    rawBody:
      "OpenAI raises $5 billion as investors double down on AI. TechCrunch says the company closed a $5 billion round on April 2, 2026 and plans to invest in enterprise products.",
    canonicalUrl: "https://techcrunch.com/openai-funding",
    trustScore: 0.85,
    fetchStatus: "fetched",
    parserStatus: "parsed",
    fetchError: null,
    language: "en",
    topicTags: ["ai", "funding"],
    embedding: [0.98, 0.02, 0]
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
    rawBody:
      "VentureBeat: OpenAI completes $5 billion raise. The publication reports that OpenAI closed a $5 billion funding round on April 2, 2026 to expand enterprise and infrastructure operations.",
    canonicalUrl: "https://venturebeat.com/openai-funding",
    trustScore: 0.8,
    fetchStatus: "fetched",
    parserStatus: "parsed",
    fetchError: null,
    language: "en",
    topicTags: ["ai", "funding"],
    embedding: [0.97, 0.03, 0]
  },
  {
    id: "src-4",
    provider: "rss",
    sourceName: "Small Blog",
    domain: "smallblog.com",
    url: "https://smallblog.com/openai-rumor",
    title: "Rumor blog guesses a different funding number",
    publishedAt: "2026-04-02T05:30:00.000Z",
    rawExcerpt: "Rumor story.",
    rawBody:
      "A small blog says OpenAI raised $4 billion. It offers little sourcing and contradicts other coverage.",
    canonicalUrl: "https://smallblog.com/openai-rumor",
    trustScore: 0.2,
    fetchStatus: "fetched",
    parserStatus: "parsed",
    fetchError: null,
    language: "en",
    topicTags: ["ai", "funding"],
    embedding: [0, 1, 0]
  }
];
