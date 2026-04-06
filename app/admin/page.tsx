import { AdminRunButton } from "@/components/admin-run-button";
import { getNewsroomStatus, getPublishedStories } from "@/lib/stories";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const stories = await getPublishedStories();
  const status = getNewsroomStatus();

  return (
    <div className="admin-page">
      <section className="admin-hero">
        <div>
          <p className="section-label">Admin control room</p>
          <h1>Run the newsroom, watch the pipeline, and review what is live.</h1>
          <p className="admin-copy">
            This dashboard gives you a simple control surface for Veritas AI. Trigger a fresh
            ingestion and generation pass, review current publication status, and monitor the
            stories currently visible on the front page.
          </p>
        </div>
        <AdminRunButton />
      </section>

      <section className="admin-metrics">
        <div className="admin-card">
          <span className="metric-label">Mode</span>
          <strong>{status.mode}</strong>
        </div>
        <div className="admin-card">
          <span className="metric-label">State</span>
          <strong>{status.state}</strong>
        </div>
        <div className="admin-card admin-card-wide">
          <span className="metric-label">Published stories</span>
          <strong>{stories.length}</strong>
          <p>{status.summary}</p>
        </div>
      </section>

      <section className="admin-feed">
        <div className="admin-feed-header">
          <div>
            <p className="section-label">Current output</p>
            <h2>Live stories</h2>
          </div>
        </div>

        <div className="admin-story-grid">
          {stories.map((story) => (
            <article className="admin-story-card" key={story.id}>
              <div className="admin-story-meta">
                <span>{new Date(story.publishedAt).toLocaleString()}</span>
                <span>{story.sourceSnapshot.length} sources</span>
                <span>{Math.round(story.overallConfidence * 100)}% confidence</span>
              </div>
              <h3>{story.headline}</h3>
              <p>{story.deck}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
