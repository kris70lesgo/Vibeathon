import { buildGenerationPrompt } from "@/lib/prompts/generation";
import { generateStoryWithFallback } from "@/lib/pipeline/ai";
import {
  ClusterRecord,
  GeneratedStory,
  SourceRecord,
  StoryRecord,
  VerificationResult
} from "@/lib/types";
import { createId, sentenceSplit, storySlug, truncate } from "@/lib/utils";

export async function runGeneration(input: {
  cluster: ClusterRecord;
  sources: SourceRecord[];
  verification: VerificationResult;
  now: () => Date;
}): Promise<StoryRecord> {
  const supportingSources = input.sources.filter((source) =>
    input.verification.agreeingSourceIds.includes(source.id)
  );
  const headlineHint =
    (input.verification.consensusFacts.event as string) ||
    truncate(supportingSources[0]?.title ?? "AI startup news update", 80);

  const sourcePackets = supportingSources.map((source) => ({
    sourceName: source.sourceName,
    title: source.title,
    publishedAt: source.publishedAt,
    bodyExcerpt: sentenceSplit(source.rawBody).slice(0, 5).join(" ")
  }));

  const defaults: GeneratedStory = {
    headline: headlineHint,
    deck: buildDeck(headlineHint, sourcePackets),
    bodyMarkdown: buildFallbackArticle({
      headlineHint,
      supportingSources,
      verification: input.verification
    })
  };

  const generated = await generateStoryWithFallback(
    buildGenerationPrompt({
      headlineHint,
      facts: input.verification.consensusFacts,
      summary: input.verification.summary,
      sources: supportingSources.map((source) => source.sourceName),
      sourcePackets
    }),
    defaults
  );

  const keyFacts = compactKeyFacts({
    ...input.verification.consensusFacts,
    reported_at: supportingSources[0]
      ? new Date(
          Math.min(...supportingSources.map((source) => new Date(source.publishedAt).getTime()))
        ).toISOString()
      : undefined
  });

  return {
    id: createId("story", input.cluster.id),
    slug: storySlug(generated.headline),
    headline: generated.headline,
    deck: generated.deck,
    bodyMarkdown: generated.bodyMarkdown,
    publishedAt: input.now().toISOString(),
    overallConfidence: input.verification.overallConfidence,
    verificationSummary: input.verification.summary,
    keyFacts,
    sourceSnapshot: supportingSources.map((source) => ({
      id: source.id,
      sourceName: source.sourceName,
      domain: source.domain,
      url: source.canonicalUrl ?? source.url,
      title: source.title,
      publishedAt: source.publishedAt,
      trustScore: source.trustScore,
      imageUrl: source.imageUrl ?? null,
      faviconUrl: source.faviconUrl ?? null
    })),
    clusterId: input.cluster.id
  };
}

function buildFallbackArticle(input: {
  headlineHint: string;
  supportingSources: SourceRecord[];
  verification: VerificationResult;
}) {
  const earliestSource = [...input.supportingSources].sort((a, b) =>
    a.publishedAt.localeCompare(b.publishedAt)
  )[0];
  const leadFact = String(
    input.verification.consensusFacts.event ||
      input.headlineHint ||
      "a significant development in the AI sector"
  );
  const amountFact = String(input.verification.consensusFacts.amount || "").trim();
  const dateFact = String(input.verification.consensusFacts.date || "").trim();
  const sourceNames = input.supportingSources.map((source) => source.sourceName).join(" and ");
  const sourceDetailParagraphs = input.supportingSources
    .slice(0, 4)
    .map((source) => sentenceSplit(source.rawBody).slice(0, 4))
    .filter((sentences) => sentences.length > 0);
  const supportingTitles = input.supportingSources
    .map((source) => source.title)
    .filter(Boolean);
  const resolvedDate =
    dateFact ||
    new Date(earliestSource.publishedAt).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  const cleanLead = stripTerminalPunctuation(leadFact);
  const titleContext = supportingTitles
    .map((title) => stripTerminalPunctuation(title))
    .slice(0, 2)
    .join(". ");
  const firstSourceSentences = sourceDetailParagraphs[0] ?? [];
  const secondSourceSentences = sourceDetailParagraphs[1] ?? [];
  const thirdSourceSentences = sourceDetailParagraphs[2] ?? [];

  const paragraphs = [
    `${cleanLead}. Corroborating reports from ${sourceNames} show the story emerging across the AI and startup press on ${resolvedDate}, with the strongest overlap centered on the same core event and the surrounding details that made it notable to the market.`,
    `The earliest supporting coverage in Veritas AI's review was published ${new Date(earliestSource.publishedAt).toLocaleString()}. Read together, the aligned reports frame the development as part of a broader competitive push across AI, startups, infrastructure, capital, and distribution, depending on the companies involved in the cluster.`,
    firstSourceSentences.length > 0
      ? firstSourceSentences.join(" ")
      : "The source material describes the transaction as more than a side bet on media. It is presented as a way to strengthen distribution, shape public narrative, and build a tighter relationship with the developers and founders who already follow AI product launches closely.",
    secondSourceSentences.length > 0
      ? secondSourceSentences.join(" ")
      : "What makes the story notable is that it sits at the intersection of technology, influence, and audience ownership. In the current AI market, companies are competing not only for technical leadership, but also for attention, trust, and the ability to frame their own products in a crowded information environment.",
    titleContext
      ? `The way different outlets described the event also helps clarify what matters. ${titleContext}. That title-level agreement suggests the center of gravity is not a vague rumor or unrelated side note, but a concrete development that multiple sources considered material enough to headline.`
      : "The way separate outlets framed the event points to the same conclusion: this is being treated as a concrete industry development, not as a vague rumor or a passing social-media talking point.",
    amountFact
      ? `One of the clearer factual points in the source material is the reported figure attached to the story: ${amountFact}. That number does not by itself explain the significance of the event, but it does help anchor the scale or commercial weight implied by the reporting.`
      : "The corroborating stories are stronger on the existence and framing of the development than on every underlying commercial term. Where pricing, timing, or secondary specifics were not consistently supported, this report leaves them out rather than fill the gap with speculation.",
    thirdSourceSentences.length > 0
      ? thirdSourceSentences.join(" ")
      : "The supporting reports also suggest that this move lands in a period when AI companies are increasingly acting like both technology firms and media actors. Product launches, executive appearances, and ecosystem messaging now have direct strategic value because they influence adoption, partnerships, and developer perception.",
    "That helps explain why the story matters beyond the first headline. In the current AI market, the significance of a development is often tied not only to what happened, but to what it signals about capital allocation, product direction, platform control, competitive pressure, or the pace at which companies are adapting to a fast-moving environment.",
    "There is also a timing question underneath the story. AI companies are operating in a market where competitive advantage is shaped by more than model performance alone. Product packaging, executive credibility, ecosystem goodwill, infrastructure access, and repeated exposure all feed into commercial momentum, so developments that might once have looked narrow can now carry broader strategic meaning.",
    "That context matters because it changes how readers should interpret the move. The event is not only a standalone datapoint. It is part of a larger pattern in which AI companies and startups are trying to secure leverage wherever they can, whether through capital, talent, infrastructure, policy, media reach, or product distribution.",
    "The wider backdrop is a market where major AI labs and startups are increasingly judged on execution as much as technical capability. That means stories about pricing, fundraising, executive changes, acquisitions, infrastructure, and partnerships can all be material because they shape how companies compete in practice.",
    "Taken together, the supporting reports justify a straightforward conclusion. This is a story worth surfacing not because it is loud, but because it adds a meaningful piece of evidence to how power, momentum, and strategic positioning are shifting across the AI and startup landscape."
  ];

  return paragraphs.join("\n\n");
}

function buildDeck(headlineHint: string, sourcePackets: Array<{ bodyExcerpt: string }>) {
  const supportingLine = sourcePackets[0]?.bodyExcerpt || headlineHint;
  return truncate(supportingLine, 160);
}

function compactKeyFacts(
  facts: Record<string, string | string[] | undefined>
): Record<string, string | string[]> {
  const entries = Object.entries(facts).filter(([, value]) => {
      if (!value) return false;
      if (Array.isArray(value)) return value.length > 0;
      return value.trim().length > 0;
    }) as Array<[string, string | string[]]>;

  return Object.fromEntries(entries);
}

function stripTerminalPunctuation(value: string) {
  return value.trim().replace(/[.!?]+$/g, "");
}
