import slugify from "slugify";

const TITLE_STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "in",
  "into",
  "is",
  "its",
  "of",
  "on",
  "or",
  "reports",
  "says",
  "said",
  "the",
  "to",
  "with"
]);

export function createId(...parts: string[]) {
  return parts
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function storySlug(headline: string) {
  return slugify(headline, { lower: true, strict: true, trim: true });
}

export function truncate(text: string, length: number) {
  if (text.length <= length) return text;
  return `${text.slice(0, length - 1).trim()}…`;
}

export function sentenceSplit(text: string) {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

export function dedupe<T>(items: T[], getKey: (item: T) => string) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = getKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function cosineSimilarity(a: number[], b: number[]) {
  if (a.length !== b.length || a.length === 0) return 0;

  let dot = 0;
  let aNorm = 0;
  let bNorm = 0;

  for (let index = 0; index < a.length; index += 1) {
    dot += a[index] * b[index];
    aNorm += a[index] * a[index];
    bNorm += b[index] * b[index];
  }

  if (aNorm === 0 || bNorm === 0) return 0;
  return dot / (Math.sqrt(aNorm) * Math.sqrt(bNorm));
}

export function average(values: number[]) {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function normalizeClaim(value: string) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

export function domainFromUrl(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function isAiOrStartupStory(text: string) {
  const value = text.toLowerCase();
  return [
    "ai",
    "artificial intelligence",
    "startup",
    "funding",
    "model",
    "founder",
    "venture",
    "llm",
    "openai",
    "anthropic",
    "google"
  ].some((keyword) => value.includes(keyword));
}

export function titleKeywords(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !TITLE_STOPWORDS.has(token));
}

export function titleOverlapScore(a: string, b: string) {
  const aTokens = new Set(titleKeywords(a));
  const bTokens = new Set(titleKeywords(b));

  if (aTokens.size === 0 || bTokens.size === 0) return 0;

  let overlap = 0;
  for (const token of aTokens) {
    if (bTokens.has(token)) overlap += 1;
  }

  return overlap / Math.max(Math.min(aTokens.size, bTokens.size), 1);
}

export function hoursBetween(a: string, b: string) {
  const aTime = new Date(a).getTime();
  const bTime = new Date(b).getTime();
  return Math.abs(aTime - bTime) / (1000 * 60 * 60);
}

export function eventKey(value: string) {
  return titleKeywords(value)
    .filter((token) => !/^\d+$/.test(token))
    .slice(0, 8)
    .sort()
    .join(" ");
}
