import * as cheerio from "cheerio";
import { PIPELINE_LIMITS, SOURCE_ALLOWLIST, getEnv } from "@/lib/config";
import { SourceRecord } from "@/lib/types";
import { domainFromUrl, sentenceSplit } from "@/lib/utils";

export async function runBodyFetch(sources: SourceRecord[]) {
  const output: SourceRecord[] = [];

  for (const source of sources) {
    if (!SOURCE_ALLOWLIST.includes(source.domain)) {
      output.push({
        ...source,
        fetchStatus: "skipped",
        parserStatus: "rejected",
        fetchError: "Domain is not on the body-fetch allowlist."
      });
      continue;
    }

    try {
      const directResponse = await fetch(source.url, {
        headers: {
          "User-Agent":
            "VeritasAI/1.0 (+https://veritas-ai.local; automated reporting pipeline)"
        },
        next: { revalidate: 0 }
      });

      if (!directResponse.ok) {
        output.push({
          ...source,
          fetchStatus: "failed",
          parserStatus: "failed",
          fetchError: `Body fetch failed with ${directResponse.status}`
        });
        continue;
      }

      const html = await directResponse.text();
      const directBody = extractArticleBody(html);
      const pageMedia = extractPageMedia(html, directResponse.url);
      const fallbackResults =
        directBody.length >= PIPELINE_LIMITS.minBodyLength
          ? []
          : await Promise.all([
              fetchWithFirecrawl(source.url),
              fetchWithExa(source.url)
            ]);
      const bestFallback = chooseBestFallback(fallbackResults);
      const canonicalUrl = bestFallback?.url ?? directResponse.url;
      const body = bestFallback?.text ?? directBody;
      const resolvedMedia = {
        imageUrl: bestFallback?.imageUrl ?? pageMedia.imageUrl ?? source.imageUrl ?? null,
        faviconUrl:
          bestFallback?.faviconUrl ??
          pageMedia.faviconUrl ??
          source.faviconUrl ??
          fallbackFavicon(canonicalUrl)
      };

      if (body.length < PIPELINE_LIMITS.minBodyLength) {
        output.push({
          ...source,
          canonicalUrl,
          imageUrl: resolvedMedia.imageUrl,
          faviconUrl: resolvedMedia.faviconUrl,
          rawBody: body,
          fetchStatus: "filtered",
          parserStatus: "rejected",
          fetchError: "Extracted article body is too short."
        });
        continue;
      }

      output.push({
        ...source,
          canonicalUrl,
          domain: domainFromUrl(canonicalUrl) || source.domain,
          imageUrl: resolvedMedia.imageUrl,
          faviconUrl: resolvedMedia.faviconUrl,
          rawBody: body,
          fetchStatus: "fetched",
        parserStatus: "parsed",
        fetchError: null
      });
    } catch (error) {
      output.push({
        ...source,
        fetchStatus: "failed",
        parserStatus: "failed",
        fetchError: error instanceof Error ? error.message : "Unknown body fetch error"
      });
    }
  }

  return output;
}

export function extractArticleBody(html: string) {
  const $ = cheerio.load(html);
  $("script, style, noscript").remove();

  const articleParagraphs = $("article p")
    .toArray()
    .map((element) => $(element).text().trim())
    .filter((text) => text.length > 40)
    .join(" ");
  if (articleParagraphs.length >= 100) return normalizeBody(articleParagraphs);

  const preferred = $("article").text().trim();
  if (preferred.length >= 100) return normalizeBody(preferred);

  const main = $("main").text().trim();
  if (main.length >= 100) return normalizeBody(main);

  const paragraphs = $("p")
    .toArray()
    .map((element) => $(element).text().trim())
    .filter((text) => text.length > 40)
    .join(" ");

  return normalizeBody(paragraphs);
}

function normalizeBody(text: string) {
  const cleaned = text
    .replace(/\s+/g, " ")
    .replace(/Skip to main content/gi, " ")
    .replace(/Save this story/gi, " ")
    .replace(/Advertisement/gi, " ")
    .replace(/—+\s*Read more.*$/gi, " ")
    .replace(/\|\s*(TechCrunch|WIRED).*$/gi, " ")
    .replace(/[–-]:[–-]:[–-]:[–-]/g, " ")
    .trim();

  const sentences = sentenceSplit(cleaned).filter((sentence) => isUsefulArticleSentence(sentence));
  return sentences.join(" ").trim();
}

async function fetchWithExa(url: string) {
  const env = getEnv();
  if (!env.exaApiKey) return null;

  try {
    const response = await fetch(`${env.exaBaseUrl}/contents`, {
      method: "POST",
      headers: {
        "x-api-key": env.exaApiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        urls: [url],
        text: {
          max_characters: 20000
        }
      })
    });

    if (!response.ok) return null;

    const payload = (await response.json()) as {
      results?: Array<{ url?: string; text?: string }>;
    };

    const result = payload.results?.[0];
    if (!result?.text) return null;

    return {
      url: result.url ?? url,
      text: normalizeBody(result.text),
      imageUrl: null
    };
  } catch {
    return null;
  }
}

async function fetchWithFirecrawl(url: string) {
  const env = getEnv();
  if (!env.firecrawlApiKey) return null;

  try {
    const response = await fetch(`${env.firecrawlBaseUrl}/scrape`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.firecrawlApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        url,
        formats: ["markdown", "html"],
        onlyMainContent: true
      })
    });

    if (!response.ok) return null;

    const payload = (await response.json()) as {
      success?: boolean;
      data?: {
        markdown?: string;
        html?: string;
        metadata?: {
          sourceURL?: string;
          url?: string;
          ogImage?: string;
          favicon?: string;
        };
      };
    };

    if (!payload.success || !payload.data) return null;

    const markdownText = payload.data.markdown ? normalizeBody(stripMarkdown(payload.data.markdown)) : "";
    const htmlText = payload.data.html ? extractArticleBody(payload.data.html) : "";
    const text = markdownText.length >= htmlText.length ? markdownText : htmlText;

    if (!text) return null;

    return {
      url: payload.data.metadata?.sourceURL ?? payload.data.metadata?.url ?? url,
      text,
      imageUrl: payload.data.metadata?.ogImage ?? null,
      faviconUrl: payload.data.metadata?.favicon ?? null
    };
  } catch {
    return null;
  }
}

export function extractPageMedia(html: string, baseUrl: string) {
  const $ = cheerio.load(html);

  const imageCandidates = [
    $('meta[property="og:image"]').attr("content"),
    $('meta[name="twitter:image"]').attr("content"),
    $('meta[property="og:image:url"]').attr("content"),
    $('article img').first().attr("src"),
    $('main img').first().attr("src")
  ];

  const faviconCandidates = [
    $('link[rel="icon"]').attr("href"),
    $('link[rel="shortcut icon"]').attr("href"),
    $('link[rel="apple-touch-icon"]').attr("href")
  ];

  return {
    imageUrl: resolveFirstAbsolute(imageCandidates, baseUrl),
    faviconUrl: resolveFirstAbsolute(faviconCandidates, baseUrl) ?? fallbackFavicon(baseUrl)
  };
}

function resolveFirstAbsolute(candidates: Array<string | undefined>, baseUrl: string) {
  for (const candidate of candidates) {
    if (!candidate) continue;

    try {
      return new URL(candidate, baseUrl).toString();
    } catch {
      continue;
    }
  }

  return null;
}

function fallbackFavicon(url: string) {
  try {
    const parsed = new URL(url);
    return `${parsed.protocol}//${parsed.hostname}/favicon.ico`;
  } catch {
    return null;
  }
}

function chooseBestFallback(
  results: Array<{
    url: string;
    text: string;
    imageUrl?: string | null;
    faviconUrl?: string | null;
  } | null>
) {
  return results
    .filter((result): result is NonNullable<(typeof results)[number]> => Boolean(result?.text))
    .sort((a, b) => b.text.length - a.text.length)[0] ?? null;
}

function stripMarkdown(text: string) {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\(([^)]+)\)/g, " ")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~>-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isUsefulArticleSentence(sentence: string) {
  const lowered = sentence.toLowerCase();

  if (lowered.length < 40) return false;
  if (
    lowered.includes("skip to main content") ||
    lowered.includes("save this story") ||
    lowered.includes("tickets are limited") ||
    lowered.includes("sign in") ||
    lowered.includes("subscribe")
  ) {
    return false;
  }

  return true;
}
