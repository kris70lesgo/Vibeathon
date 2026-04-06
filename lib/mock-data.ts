import { StoryRecord } from "@/lib/types";

export const MOCK_STORIES: StoryRecord[] = [
  {
    id: "story-openai-enterprise-push",
    slug: "openai-deepens-enterprise-push-after-fresh-partner-signals",
    headline: "OpenAI Deepens Enterprise Push After Fresh Partner Signals",
    deck: "A sample fixture story for local UI development when live credentials are not yet configured.",
    bodyMarkdown: [
      "OpenAI is sharpening its enterprise strategy as partners and infrastructure allies signal a deeper push into applied AI products for large companies.",
      "",
      "This sample story exists to let the Veritas AI interface render realistically before live pipeline credentials are connected. In production, every published article is expected to clear the three-source verification threshold and include auditable source metadata.",
      "",
      "The final product is designed to favor corroboration over speed. That means the homepage may update more slowly than a rumor-driven feed, but each story should land with stronger sourcing and a clearer explanation of how the report was assembled."
    ].join("\n\n"),
    publishedAt: new Date("2026-04-02T08:00:00Z").toISOString(),
    overallConfidence: 0.82,
    verificationSummary:
      "Sample story published from mock data. Replace with live pipeline output after connecting providers.",
    keyFacts: {
      event: "OpenAI deepens enterprise push",
      date: "2026-04-02",
      sources: ["Reuters", "TechCrunch", "VentureBeat"]
    },
    sourceSnapshot: [
      {
        id: "reuters-1",
        sourceName: "Reuters",
        domain: "reuters.com",
        url: "https://www.reuters.com/",
        title: "OpenAI deepens enterprise push",
        publishedAt: new Date("2026-04-02T06:00:00Z").toISOString(),
        trustScore: 0.95,
        imageUrl: "https://www.reuters.com/favicon.ico",
        faviconUrl: "https://www.reuters.com/favicon.ico"
      },
      {
        id: "techcrunch-1",
        sourceName: "TechCrunch",
        domain: "techcrunch.com",
        url: "https://techcrunch.com/",
        title: "OpenAI courts enterprise buyers",
        publishedAt: new Date("2026-04-02T06:40:00Z").toISOString(),
        trustScore: 0.85,
        imageUrl: "https://techcrunch.com/wp-content/uploads/2015/02/cropped-cropped-favicon-gradient.png",
        faviconUrl: "https://techcrunch.com/wp-content/uploads/2015/02/cropped-cropped-favicon-gradient.png"
      },
      {
        id: "venturebeat-1",
        sourceName: "VentureBeat",
        domain: "venturebeat.com",
        url: "https://venturebeat.com/",
        title: "OpenAI partnership signals expand",
        publishedAt: new Date("2026-04-02T07:10:00Z").toISOString(),
        trustScore: 0.8,
        imageUrl: "https://venturebeat.com/wp-content/themes/vb-news/img/favicon.ico",
        faviconUrl: "https://venturebeat.com/wp-content/themes/vb-news/img/favicon.ico"
      }
    ],
    clusterId: "cluster-openai-enterprise"
  }
];
