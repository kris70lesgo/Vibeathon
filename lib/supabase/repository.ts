import { createSupabaseServerClient } from "@/lib/supabase/client";
import {
  ClusterRecord,
  FactClaim,
  NewsRepository,
  SourceRecord,
  StoryRecord
} from "@/lib/types";

function ensureClient() {
  const client = createSupabaseServerClient();
  if (!client) {
    throw new Error(
      "Supabase is not configured with an API URL. Set SUPABASE_URL to https://<project-ref>.supabase.co and provide SUPABASE_SERVICE_ROLE_KEY."
    );
  }
  return client;
}

export class SupabaseNewsRepository implements NewsRepository {
  async saveSources(sources: SourceRecord[]) {
    const uniqueSources = uniqueBy(sources, (source) => source.id);
    if (uniqueSources.length === 0) return;
    const client = ensureClient();
    const rows = uniqueSources.map((source) => ({
      id: source.id,
      provider: source.provider,
      source_name: source.sourceName,
      domain: source.domain,
      url: source.url,
      title: source.title,
      published_at: source.publishedAt,
      raw_excerpt: source.rawExcerpt,
      raw_body: source.rawBody,
      canonical_url: source.canonicalUrl,
      image_url: source.imageUrl ?? null,
      favicon_url: source.faviconUrl ?? null,
      trust_score: source.trustScore,
      fetch_status: source.fetchStatus,
      parser_status: source.parserStatus,
      fetch_error: source.fetchError,
      language: source.language,
      topic_tags: source.topicTags,
      embedding: source.embedding ?? null,
      cluster_id: source.clusterId ?? null
    }));

    const { error } = await client.from("sources").upsert(rows);
    if (error && hasMissingMediaColumn(error.message)) {
      const fallbackRows = rows.map(({ image_url, favicon_url, ...rest }) => rest);
      const retry = await client.from("sources").upsert(fallbackRows);
      if (retry.error) throw retry.error;
      return;
    }

    if (error) throw error;
  }

  async listSources() {
    const client = ensureClient();
    const { data, error } = await client.from("sources").select("*");
    if (error) throw error;
    return (data ?? []).map(mapSourceRecord);
  }

  async updateSources(sources: SourceRecord[]) {
    return this.saveSources(sources);
  }

  async saveClusters(clusters: ClusterRecord[]) {
    const uniqueClusters = uniqueBy(clusters, (cluster) => cluster.id);
    if (uniqueClusters.length === 0) return;
    const client = ensureClient();
    const { error } = await client.from("clusters").upsert(
      uniqueClusters.map((cluster) => ({
        id: cluster.id,
        story_key: cluster.storyKey,
        status: cluster.status,
        topic_tags: cluster.topicTags,
        source_ids: cluster.sourceIds,
        embedding_version: cluster.embeddingVersion,
        cluster_confidence: cluster.clusterConfidence,
        created_at: cluster.createdAt,
        updated_at: cluster.updatedAt
      }))
    );
    if (error) throw error;
  }

  async listClusters() {
    const client = ensureClient();
    const { data, error } = await client.from("clusters").select("*");
    if (error) throw error;
    return (data ?? []).map((cluster) => ({
      id: cluster.id,
      storyKey: cluster.story_key,
      status: cluster.status,
      topicTags: cluster.topic_tags ?? [],
      sourceIds: cluster.source_ids ?? [],
      embeddingVersion: cluster.embedding_version,
      clusterConfidence: cluster.cluster_confidence,
      createdAt: cluster.created_at,
      updatedAt: cluster.updated_at
    }));
  }

  async saveFactClaims(claims: FactClaim[]) {
    const uniqueClaims = uniqueBy(claims, (claim) => claim.id);
    if (uniqueClaims.length === 0) return;
    const client = ensureClient();
    const { error } = await client.from("fact_claims").upsert(
      uniqueClaims.map((claim) => ({
        id: claim.id,
        cluster_id: claim.clusterId,
        source_id: claim.sourceId,
        claim_type: claim.claimType,
        claim_key: claim.claimKey,
        claim_value: claim.claimValue,
        normalized_value: claim.normalizedValue,
        extraction_confidence: claim.extractionConfidence
      }))
    );
    if (error) throw error;
  }

  async listFactClaimsByCluster(clusterId: string) {
    const client = ensureClient();
    const { data, error } = await client
      .from("fact_claims")
      .select("*")
      .eq("cluster_id", clusterId);
    if (error) throw error;
    return (data ?? []).map((claim) => ({
      id: claim.id,
      clusterId: claim.cluster_id,
      sourceId: claim.source_id,
      claimType: claim.claim_type,
      claimKey: claim.claim_key,
      claimValue: claim.claim_value,
      normalizedValue: claim.normalized_value,
      extractionConfidence: claim.extraction_confidence
    }));
  }

  async saveStory(story: StoryRecord) {
    const client = ensureClient();
    const { error } = await client.from("stories").upsert({
      id: story.id,
      slug: story.slug,
      headline: story.headline,
      deck: story.deck,
      body_markdown: story.bodyMarkdown,
      published_at: story.publishedAt,
      overall_confidence: story.overallConfidence,
      verification_summary: story.verificationSummary,
      key_facts: story.keyFacts,
      source_snapshot: story.sourceSnapshot,
      cluster_id: story.clusterId
    });
    if (error) throw error;
  }

  async listPublishedStories() {
    const client = ensureClient();
    const { data, error } = await client
      .from("stories")
      .select("*")
      .order("published_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map(mapStoryRecord);
  }

  async getStoryBySlug(slug: string) {
    const client = ensureClient();
    const { data, error } = await client
      .from("stories")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error) throw error;
    return data ? mapStoryRecord(data) : null;
  }

  async clear() {
    const client = ensureClient();
    await client.from("stories").delete().neq("id", "");
    await client.from("fact_claims").delete().neq("id", "");
    await client.from("clusters").delete().neq("id", "");
    await client.from("sources").delete().neq("id", "");
  }
}

function mapSourceRecord(source: Record<string, unknown>): SourceRecord {
  return {
    id: String(source.id),
    provider: source.provider as SourceRecord["provider"],
    sourceName: String(source.source_name),
    domain: String(source.domain),
    url: String(source.url),
    title: String(source.title),
    publishedAt: String(source.published_at),
    rawExcerpt: String(source.raw_excerpt ?? ""),
    rawBody: String(source.raw_body ?? ""),
    canonicalUrl: source.canonical_url ? String(source.canonical_url) : null,
    imageUrl: source.image_url ? String(source.image_url) : null,
    faviconUrl: source.favicon_url ? String(source.favicon_url) : null,
    trustScore: Number(source.trust_score ?? 0),
    fetchStatus: source.fetch_status as SourceRecord["fetchStatus"],
    parserStatus: source.parser_status as SourceRecord["parserStatus"],
    fetchError: source.fetch_error ? String(source.fetch_error) : null,
    language: String(source.language ?? "en"),
    topicTags: (source.topic_tags as string[]) ?? [],
    embedding: (source.embedding as number[] | null) ?? undefined,
    clusterId: source.cluster_id ? String(source.cluster_id) : undefined
  };
}

function mapStoryRecord(story: Record<string, unknown>): StoryRecord {
  return {
    id: String(story.id),
    slug: String(story.slug),
    headline: String(story.headline),
    deck: String(story.deck ?? ""),
    bodyMarkdown: String(story.body_markdown),
    publishedAt: String(story.published_at),
    overallConfidence: Number(story.overall_confidence ?? 0),
    verificationSummary: String(story.verification_summary ?? ""),
    keyFacts: (story.key_facts as StoryRecord["keyFacts"]) ?? {},
    sourceSnapshot: (story.source_snapshot as StoryRecord["sourceSnapshot"]) ?? [],
    clusterId: String(story.cluster_id)
  };
}

function uniqueBy<T>(items: T[], getKey: (item: T) => string) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = getKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function hasMissingMediaColumn(message: string) {
  return message.includes("image_url") || message.includes("favicon_url");
}
