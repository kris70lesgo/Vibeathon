import { StoryRecord } from "@/lib/types";
import { StoryComments } from "@/components/story-comments";

export function StoryPage({ story }: { story: StoryRecord }) {
  const leadImage = story.sourceSnapshot.find((source) => source.imageUrl)?.imageUrl;
  const paragraphs = story.bodyMarkdown
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
  const populatedFacts = Object.entries(story.keyFacts).filter(([, value]) =>
    Array.isArray(value) ? value.length > 0 : String(value).trim().length > 0
  );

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
        {leadImage ? (
          <div className="article-lead-image">
            <img alt={story.headline} src={leadImage} />
          </div>
        ) : null}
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
            {populatedFacts.map(([key, value]) => (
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
                <strong className="source-heading">
                  {source.faviconUrl ? (
                    <img alt="" aria-hidden="true" className="source-favicon" src={source.faviconUrl} />
                  ) : null}
                  <span>{source.sourceName}</span>
                </strong>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </aside>
      <section className="story-comments-shell" aria-label="Reader comments">
        <StoryComments slug={story.slug} />
      </section>
    </div>
  );
}
