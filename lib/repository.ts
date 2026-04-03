import {
  ClusterRecord,
  FactClaim,
  NewsRepository,
  SourceRecord,
  StoryRecord
} from "@/lib/types";

export class InMemoryNewsRepository implements NewsRepository {
  private sources = new Map<string, SourceRecord>();
  private clusters = new Map<string, ClusterRecord>();
  private claims = new Map<string, FactClaim>();
  private stories = new Map<string, StoryRecord>();

  async saveSources(sources: SourceRecord[]) {
    for (const source of sources) this.sources.set(source.id, source);
  }

  async listSources() {
    return [...this.sources.values()];
  }

  async updateSources(sources: SourceRecord[]) {
    for (const source of sources) this.sources.set(source.id, source);
  }

  async saveClusters(clusters: ClusterRecord[]) {
    for (const cluster of clusters) this.clusters.set(cluster.id, cluster);
  }

  async listClusters() {
    return [...this.clusters.values()];
  }

  async saveFactClaims(claims: FactClaim[]) {
    for (const claim of claims) this.claims.set(claim.id, claim);
  }

  async listFactClaimsByCluster(clusterId: string) {
    return [...this.claims.values()].filter((claim) => claim.clusterId === clusterId);
  }

  async saveStory(story: StoryRecord) {
    this.stories.set(story.id, story);
  }

  async listPublishedStories() {
    return [...this.stories.values()].sort((a, b) =>
      a.publishedAt < b.publishedAt ? 1 : -1
    );
  }

  async getStoryBySlug(slug: string) {
    return [...this.stories.values()].find((story) => story.slug === slug) ?? null;
  }

  async clear() {
    this.sources.clear();
    this.clusters.clear();
    this.claims.clear();
    this.stories.clear();
  }
}
