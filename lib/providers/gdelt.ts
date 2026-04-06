import { DISCOVERY_BUCKETS } from "@/lib/config";
import { ProviderArticle } from "@/lib/types";
import { domainFromUrl } from "@/lib/utils";

export async function fetchGdeltArticles(enabled: boolean): Promise<ProviderArticle[]> {
  if (!enabled) return [];

  const settled = await Promise.allSettled(
    DISCOVERY_BUCKETS.map(async (bucket) => {
      const query = encodeURIComponent(bucket.query);
      const url =
        `https://api.gdeltproject.org/api/v2/doc/doc?query=${query}` +
        "&mode=ArtList&format=json&maxrecords=75&sort=datedesc";

      const response = await fetch(url, { next: { revalidate: 0 } });

      if (!response.ok) {
        throw new Error(`GDELT failed with ${response.status}`);
      }

      const payload = (await response.json()) as {
        articles?: Array<{
          title?: string;
          url?: string;
          seendate?: string;
          sourcecountry?: string;
          domain?: string;
          socialimage?: string;
        }>;
      };

      return (payload.articles ?? [])
        .filter((article) => article.url && article.title)
        .map((article) => ({
          provider: "gdelt" as const,
          sourceName:
            article.domain ?? article.sourcecountry ?? domainFromUrl(article.url ?? ""),
          domain: article.domain ?? domainFromUrl(article.url ?? ""),
          url: article.url ?? "",
          title: article.title ?? "",
          publishedAt: article.seendate
            ? new Date(article.seendate).toISOString()
            : new Date().toISOString(),
          excerpt: article.socialimage ? `Referenced image: ${article.socialimage}` : "",
          topicTags: [...bucket.topicTags]
        }));
    })
  );

  return settled.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
}
