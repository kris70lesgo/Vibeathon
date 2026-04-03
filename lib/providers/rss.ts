import Parser from "rss-parser";
import { RSS_FEEDS } from "@/lib/config";
import { ProviderArticle } from "@/lib/types";
import { domainFromUrl, truncate } from "@/lib/utils";

const parser = new Parser();

export async function fetchRssArticles(enabled: boolean): Promise<ProviderArticle[]> {
  if (!enabled) return [];

  const feeds = await Promise.allSettled(
    RSS_FEEDS.map(async (feedUrl) => {
      const feed = await parser.parseURL(feedUrl);
      return (feed.items ?? []).map((item) => ({
        provider: "rss" as const,
        sourceName: feed.title ?? domainFromUrl(feedUrl),
        domain: domainFromUrl(item.link ?? feedUrl),
        url: item.link ?? "",
        title: item.title ?? "",
        publishedAt: item.pubDate
          ? new Date(item.pubDate).toISOString()
          : new Date().toISOString(),
        excerpt: truncate(item.contentSnippet ?? item.content ?? "", 280)
      }));
    })
  );

  return feeds.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
}
