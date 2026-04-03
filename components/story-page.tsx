import { StoryRecord } from "@/lib/types";

export function StoryPage({ story }: { story: StoryRecord }) {
  const paragraphs = story.bodyMarkdown
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="story-layout">
      <article className="story-article">
        <div className="article-topline">
          <span>Veritas AI report</span>
          <span>{new Date(story.publishedAt).toLocaleString()}</span>
          <span>{story.sourceSnapshot.length} sources</span>
          <span>{Math.round(story.overallConfidence * 100)}% confidence</span>
        </div>
        <h1>{story.headline}</h1>
        <p className="story-deck story-deck-large">{story.deck}</p>
        <p className="article-summary">{story.verificationSummary}</p>
        <div className="story-body">
          {paragraphs.map((paragraph, index) => (
            <p key={`${story.id}-${index}`}>{paragraph}</p>
          ))}
        </div>
      </article>
      <aside className="story-sidebar">
        <section className="rail-card">
          <p className="section-label">Key facts</p>
          <ul className="rail-list">
            {Object.entries(story.keyFacts).map(([key, value]) => (
              <li key={key}>
                <strong>{key}</strong>
                <span>{Array.isArray(value) ? value.join(", ") : String(value)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="rail-card">
          <p className="section-label">Source file</p>
          <ul className="rail-list">
            {story.sourceSnapshot.map((source) => (
              <li key={source.id}>
                <strong>{source.sourceName}</strong>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
}
