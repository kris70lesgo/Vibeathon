import { PIPELINE_LIMITS, TRUSTED_DOMAINS, getEnv } from "@/lib/config";
import { fetchGdeltArticles } from "@/lib/providers/gdelt";
import { fetchGNewsArticles } from "@/lib/providers/gnews";
import { fetchNewsApiArticles } from "@/lib/providers/newsapi";
import { fetchRssArticles } from "@/lib/providers/rss";
import { ProviderArticle, SourceRecord } from "@/lib/types";
import { createId, dedupe } from "@/lib/utils";

export async function runIngest() {
  const env = getEnv();

  const settled = await Promise.allSettled([
    fetchNewsApiArticles(env.newsApiKey),
    fetchGNewsArticles(env.gnewsApiKey),
    fetchGdeltArticles(env.enableGdelt),
    fetchRssArticles(env.enableRss)
  ]);

  const articles = settled.flatMap((result) =>
    result.status === "fulfilled" ? result.value : []
  );

  return toSourceRecords(articles)
    .sort((a, b) => {
      const trustDelta = b.trustScore - a.trustScore;
      if (trustDelta !== 0) return trustDelta;
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    })
    .slice(0, PIPELINE_LIMITS.maxSourcesPerRun);
}

export function toSourceRecords(articles: ProviderArticle[]): SourceRecord[] {
  return dedupe(articles, (article) => article.url || `${article.title}-${article.publishedAt}`)
    .filter((article) => article.url && article.title)
    .map((article) => ({
      id: createId(article.provider, article.sourceName, article.title),
      provider: article.provider,
      sourceName: article.sourceName,
      domain: article.domain,
      url: article.url,
      title: article.title,
      publishedAt: article.publishedAt,
      rawExcerpt: article.excerpt,
      rawBody: "",
      canonicalUrl: null,
      trustScore: TRUSTED_DOMAINS[article.domain] ?? 0.45,
      fetchStatus: "pending",
      parserStatus: "unparsed",
      fetchError: null,
      language: article.language ?? "en",
      topicTags: article.topicTags ?? []
    }));
}
