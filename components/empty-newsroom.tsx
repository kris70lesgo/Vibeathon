export function EmptyNewsroom() {
  return (
    <section className="empty-state">
      <p className="section-label">No published stories</p>
      <h2>The feed is empty right now.</h2>
      <p>
        Veritas AI only publishes after at least three trusted sources align on the
        core event. If nothing is listed here yet, the pipeline is either still
        processing, waiting on configuration, or holding stories below threshold.
      </p>
    </section>
  );
}
