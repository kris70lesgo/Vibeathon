export type Provider = "newsapi" | "gnews" | "gdelt" | "rss";

export type FetchStatus =
  | "pending"
  | "fetched"
  | "skipped"
  | "filtered"
  | "failed";

export type ClusterStatus = "pending" | "verified" | "published" | "rejected";

export type ClaimType =
  | "event"
  | "entity"
  | "amount"
  | "date"
  | "location"
  | "metric"
  | "quote";

export interface SourceRecord {
  id: string;
  provider: Provider;
  sourceName: string;
  domain: string;
  url: string;
  title: string;
  publishedAt: string;
  rawExcerpt: string;
  rawBody: string;
  canonicalUrl: string | null;
  imageUrl?: string | null;
  faviconUrl?: string | null;
  trustScore: number;
  fetchStatus: FetchStatus;
  parserStatus: "unparsed" | "parsed" | "rejected" | "failed";
  fetchError: string | null;
  language: string;
  topicTags: string[];
  embedding?: number[];
  clusterId?: string;
}

export interface ClusterRecord {
  id: string;
  storyKey: string;
  status: ClusterStatus;
  topicTags: string[];
  sourceIds: string[];
  embeddingVersion: string;
  clusterConfidence: number;
  createdAt: string;
  updatedAt: string;
}

export interface FactClaim {
  id: string;
  clusterId: string;
  sourceId: string;
  claimType: ClaimType;
  claimKey: string;
  claimValue: string;
  normalizedValue: string;
  extractionConfidence: number;
}

export interface StoryRecord {
  id: string;
  slug: string;
  headline: string;
  deck: string;
  bodyMarkdown: string;
  publishedAt: string;
  overallConfidence: number;
  verificationSummary: string;
  keyFacts: Record<string, string | string[]>;
  sourceSnapshot: SourceSnapshot[];
  clusterId: string;
}

export interface SourceSnapshot {
  id: string;
  sourceName: string;
  domain: string;
  url: string;
  title: string;
  publishedAt: string;
  trustScore: number;
  imageUrl?: string | null;
  faviconUrl?: string | null;
}

export interface ProviderArticle {
  provider: Provider;
  sourceName: string;
  domain: string;
  url: string;
  title: string;
  publishedAt: string;
  excerpt: string;
  language?: string;
  topicTags?: string[];
}

export interface ExtractedFacts {
  who: string[];
  what: string;
  when: string[];
  numbers: string[];
  locations: string[];
  context: string[];
}

export interface VerificationResult {
  publishable: boolean;
  overallConfidence: number;
  summary: string;
  consensusFacts: Record<string, string | string[]>;
  agreeingSourceIds: string[];
}

export interface GeneratedStory {
  headline: string;
  deck: string;
  bodyMarkdown: string;
}

export interface NewsRepository {
  saveSources(sources: SourceRecord[]): Promise<void>;
  listSources(): Promise<SourceRecord[]>;
  updateSources(sources: SourceRecord[]): Promise<void>;
  saveClusters(clusters: ClusterRecord[]): Promise<void>;
  listClusters(): Promise<ClusterRecord[]>;
  saveFactClaims(claims: FactClaim[]): Promise<void>;
  listFactClaimsByCluster(clusterId: string): Promise<FactClaim[]>;
  saveStory(story: StoryRecord): Promise<void>;
  listPublishedStories(): Promise<StoryRecord[]>;
  getStoryBySlug(slug: string): Promise<StoryRecord | null>;
  clear(): Promise<void>;
}

export interface PipelineContext {
  repository: NewsRepository;
  now: () => Date;
}
