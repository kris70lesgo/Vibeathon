import { DISCOVERY_BUCKETS } from "@/lib/config";
import { ProviderArticle } from "@/lib/types";
import { domainFromUrl } from "@/lib/utils";

export async function fetchNewsApiArticles(apiKey?: string): Promise<ProviderArticle[]> {
  if (!apiKey) return [];

  const pages = [1, 2];
  const settled = await Promise.allSettled(
    DISCOVERY_BUCKETS.flatMap((bucket) =>
      pages.map(async (page) => {
        const query = encodeURIComponent(bucket.query);
        const url =
          `https://newsapi.org/v2/everything?q=${query}` +
          `&language=en&pageSize=100&page=${page}&sortBy=publishedAt`;

        const response = await fetch(url, {
          headers: { "X-Api-Key": apiKey },
          next: { revalidate: 0 }
        });

        if (!response.ok) {
          throw new Error(`NewsAPI failed with ${response.status}`);
        }

        const payload = (await response.json()) as {
          articles?: Array<{
            title?: string;
            url?: string;
            description?: string;
            publishedAt?: string;
            source?: { name?: string };
          }>;
        };

        return (payload.articles ?? [])
          .filter((article) => article.url && article.title)
          .map((article) => ({
            provider: "newsapi" as const,
            sourceName: article.source?.name ?? domainFromUrl(article.url ?? ""),
            domain: domainFromUrl(article.url ?? ""),
            url: article.url ?? "",
            title: article.title ?? "",
            publishedAt: article.publishedAt ?? new Date().toISOString(),
            excerpt: article.description ?? "",
            topicTags: [...bucket.topicTags]
          }));
      })
    )
  );

  return settled.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
}
