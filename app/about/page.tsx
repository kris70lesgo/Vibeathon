export default function AboutPage() {
  return (
    <div className="prose-page">
      <p className="section-label">Method</p>
      <h1>How Veritas AI decides a story is ready.</h1>
      <p>
        Veritas AI is built around one editorial rule: no story is published until at
        least three trusted sources align on the core event. That rule is enforced in
        the pipeline, not left as a soft guideline.
      </p>
      <p>
        Each pipeline run ingests source items, fetches article bodies from approved
        domains, filters out weak inputs, clusters related reports, extracts facts per
        source, and verifies agreement before generation. Stories below the threshold
        remain internal and do not appear on the public feed.
      </p>
      <p>
        The result is intentionally slower than rumor-first feeds. The aim is not to
        flood the homepage. The aim is to publish a smaller number of stories that a
        reader could reasonably take seriously.
      </p>
    </div>
  );
}
