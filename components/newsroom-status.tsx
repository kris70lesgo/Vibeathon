import { NewsroomStatus } from "@/lib/stories";

export function NewsroomStatusPanel({
  status,
  storyCount
}: {
  status: NewsroomStatus;
  storyCount: number;
}) {
  return (
    <section className="status-panel">
      <div className="status-panel-row">
        <p className="section-label">Newsroom monitor</p>
        <div className={`status-chip status-${status.state}`}>{status.state}</div>
      </div>
      <h2>Latest reports</h2>
      <p className="status-intro">
        The surface below updates from the live pipeline. Every story shown here has cleared the
        current publication threshold and been written from corroborated source material.
      </p>
      <div className="status-grid">
        <div className="status-metric">
          <span className="metric-label">Mode</span>
          <strong>{status.mode}</strong>
        </div>
        <div className="status-metric">
          <span className="metric-label">Published stories</span>
          <strong>{storyCount}</strong>
        </div>
        <div className="status-metric status-wide">
          <span className="metric-label">Status</span>
          <strong>{status.summary}</strong>
        </div>
      </div>
    </section>
  );
}
