import { DEFAULT_TOPICS } from "@/lib/config";
import { ProviderArticle } from "@/lib/types";
import { domainFromUrl } from "@/lib/utils";

export async function fetchGNewsArticles(apiKey?: string): Promise<ProviderArticle[]> {
  if (!apiKey) return [];

  const query = encodeURIComponent(DEFAULT_TOPICS.join(" OR "));
  const url = `https://gnews.io/api/v4/search?q=${query}&lang=en&max=20&apikey=${apiKey}`;
  const response = await fetch(url, { next: { revalidate: 0 } });

  if (!response.ok) {
    throw new Error(`GNews failed with ${response.status}`);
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
      provider: "gnews",
      sourceName: article.source?.name ?? domainFromUrl(article.url ?? ""),
      domain: domainFromUrl(article.url ?? ""),
      url: article.url ?? "",
      title: article.title ?? "",
      publishedAt: article.publishedAt ?? new Date().toISOString(),
      excerpt: article.description ?? ""
    }));
}
