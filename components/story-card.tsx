import Link from "next/link";
import { StoryRecord } from "@/lib/types";

export function StoryCard({ story }: { story: StoryRecord }) {
  return (
    <article className="story-card">
      <div className="story-list-row">
        <div className="story-main">
          <div className="story-kicker">
            <span>{new Date(story.publishedAt).toLocaleString()}</span>
            <span>{story.sourceSnapshot.length} sources</span>
            <span>{Math.round(story.overallConfidence * 100)}% confidence</span>
          </div>
          <h2>
            <Link href={`/stories/${story.slug}`}>{story.headline}</Link>
          </h2>
          <p className="story-deck">{story.deck}</p>
          <p className="story-summary">{story.verificationSummary}</p>
        </div>
        <div className="story-side">
          <p className="section-label">Sources</p>
          <ul className="source-mini-list">
            {story.sourceSnapshot.slice(0, 3).map((source) => (
              <li key={source.id}>{source.sourceName}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
