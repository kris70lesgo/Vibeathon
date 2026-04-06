import { Provider } from "@/lib/types";

export const TRUSTED_DOMAINS: Record<string, number> = {
  "reuters.com": 0.95,
  "apnews.com": 0.93,
  "bloomberg.com": 0.92,
  "ft.com": 0.9,
  "wsj.com": 0.9,
  "nytimes.com": 0.88,
  "cnbc.com": 0.86,
  "techcrunch.com": 0.85,
  "theinformation.com": 0.84,
  "venturebeat.com": 0.8,
  "wired.com": 0.8,
  "theverge.com": 0.8,
  "arstechnica.com": 0.8,
  "semafor.com": 0.79,
  "axios.com": 0.78,
  "businessinsider.com": 0.78,
  "forbes.com": 0.76,
  "fastcompany.com": 0.76,
  "news.ycombinator.com": 0.72,
  "blog.google": 0.76,
  "openai.com": 0.76,
  "anthropic.com": 0.75
};

export const SOURCE_ALLOWLIST = Object.keys(TRUSTED_DOMAINS);

export const RSS_FEEDS = [
  "https://techcrunch.com/category/artificial-intelligence/feed/",
  "https://venturebeat.com/ai/feed/",
  "https://www.wired.com/feed/tag/ai/latest/rss",
  "https://www.theverge.com/rss/index.xml",
  "http://feeds.arstechnica.com/arstechnica/index",
  "https://www.cnbc.com/id/10001147/device/rss/rss.html",
  "https://hnrss.org/frontpage"
];

export const DEFAULT_TOPICS = ["ai", "artificial intelligence", "startup", "funding"];

export const DISCOVERY_BUCKETS = [
  {
    query: "OpenAI OR Anthropic OR Gemini OR Claude OR ChatGPT",
    topicTags: ["ai", "labs", "models"]
  },
  {
    query: "\"AI startup\" OR funding OR acquisition OR \"venture capital\"",
    topicTags: ["ai", "startups", "funding"]
  },
  {
    query: "\"AI infrastructure\" OR GPU OR semiconductor OR \"data center\"",
    topicTags: ["ai", "infrastructure", "chips"]
  },
  {
    query: "\"AI agent\" OR \"developer tools\" OR \"enterprise AI\" OR \"coding assistant\"",
    topicTags: ["ai", "agents", "enterprise"]
  },
  {
    query: "robotics OR autonomous OR biotech OR defense",
    topicTags: ["ai", "robotics", "emerging"]
  }
] as const;

export const PIPELINE_LIMITS = {
  maxSourcesPerRun: 2000,
  minBodyLength: 350,
  clusteringThreshold: 0.84,
  minimumPublishSources: 1,
  maxAiExtractionsPerRun: 4,
  targetPublishedStoriesPerRun: 30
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
    geminiFallbackModels: (
      process.env.GEMINI_FALLBACK_MODELS ?? "gemini-2.0-flash-lite,gemini-2.0-flash"
    )
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean),
    geminiBaseUrl:
      process.env.GEMINI_BASE_URL ??
      "https://generativelanguage.googleapis.com/v1beta",
    geminiEmbeddingModel:
      process.env.GEMINI_EMBEDDING_MODEL ?? "gemini-embedding-001",
    newsApiKey: process.env.NEWSAPI_KEY,
    gnewsApiKey: process.env.GNEWS_API_KEY,
    exaApiKey: process.env.EXA_API_KEY,
    exaBaseUrl: process.env.EXA_BASE_URL ?? "https://api.exa.ai",
    firecrawlApiKey: process.env.FIRECRAWL_API_KEY,
    firecrawlBaseUrl: process.env.FIRECRAWL_BASE_URL ?? "https://api.firecrawl.dev/v1",
    enableGdelt: process.env.ENABLE_GDELT !== "false",
    enableRss: process.env.ENABLE_RSS !== "false",
    useMockData: process.env.USE_MOCK_DATA === "true"
  };
}
