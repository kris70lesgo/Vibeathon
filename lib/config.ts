import { Provider } from "@/lib/types";

export const TRUSTED_DOMAINS: Record<string, number> = {
  "reuters.com": 0.95,
  "techcrunch.com": 0.85,
  "venturebeat.com": 0.8,
  "wired.com": 0.8,
  "theverge.com": 0.78,
  "news.ycombinator.com": 0.72,
  "blog.google": 0.76,
  "openai.com": 0.76
};

export const SOURCE_ALLOWLIST = Object.keys(TRUSTED_DOMAINS);

export const RSS_FEEDS = [
  "https://techcrunch.com/category/artificial-intelligence/feed/",
  "https://venturebeat.com/ai/feed/",
  "https://www.wired.com/feed/tag/ai/latest/rss",
  "https://hnrss.org/frontpage"
];

export const DEFAULT_TOPICS = ["ai", "artificial intelligence", "startup", "funding"];

export const PIPELINE_LIMITS = {
  maxSourcesPerRun: 80,
  minBodyLength: 350,
  clusteringThreshold: 0.84,
  minimumPublishSources: 3
};

export const EMBEDDING_VERSION = "gemini-embedding-001";

export const PROVIDER_PRIORITIES: Provider[] = ["newsapi", "gnews", "gdelt", "rss"];

export function getEnv() {
  return {
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    geminiApiKey: process.env.GEMINI_API_KEY,
    geminiModel: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
    geminiBaseUrl:
      process.env.GEMINI_BASE_URL ??
      "https://generativelanguage.googleapis.com/v1beta",
    geminiEmbeddingModel:
      process.env.GEMINI_EMBEDDING_MODEL ?? "gemini-embedding-001",
    newsApiKey: process.env.NEWSAPI_KEY,
    gnewsApiKey: process.env.GNEWS_API_KEY,
    exaApiKey: process.env.EXA_API_KEY,
    exaBaseUrl: process.env.EXA_BASE_URL ?? "https://api.exa.ai",
    enableGdelt: process.env.ENABLE_GDELT !== "false",
    enableRss: process.env.ENABLE_RSS !== "false",
    useMockData: process.env.USE_MOCK_DATA === "true"
  };
}
