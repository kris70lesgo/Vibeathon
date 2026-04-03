import * as cheerio from "cheerio";
import { PIPELINE_LIMITS, SOURCE_ALLOWLIST, getEnv } from "@/lib/config";
import { SourceRecord } from "@/lib/types";
import { domainFromUrl } from "@/lib/utils";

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
      const exaContent = await fetchWithExa(source.url);
      const fallbackResponse = exaContent
        ? null
        : await fetch(source.url, {
            headers: {
              "User-Agent":
                "VeritasAI/1.0 (+https://veritas-ai.local; automated reporting pipeline)"
            },
            next: { revalidate: 0 }
          });

      if (!exaContent && (!fallbackResponse || !fallbackResponse.ok)) {
        output.push({
          ...source,
          fetchStatus: "failed",
          parserStatus: "failed",
          fetchError: `Body fetch failed with ${fallbackResponse?.status ?? "unknown status"}`
        });
        continue;
      }

      const html = exaContent ? null : await fallbackResponse!.text();
      const canonicalUrl = exaContent?.url ?? fallbackResponse!.url;
      const body = exaContent?.text ?? extractArticleBody(html ?? "");

      if (body.length < PIPELINE_LIMITS.minBodyLength) {
        output.push({
          ...source,
          canonicalUrl,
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
  return text.replace(/\s+/g, " ").trim();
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
      text: normalizeBody(result.text)
    };
  } catch {
    return null;
  }
}
