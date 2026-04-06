"use client";

import { useEffect, useState } from "react";

type CommentEntry = {
  id: string;
  author_name: string;
  body: string;
  createdAt: string;
};

export function StoryComments({ slug }: { slug: string }) {
  const [comments, setComments] = useState<CommentEntry[]>([]);
  const [draft, setDraft] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadComments() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`/api/comments?slug=${encodeURIComponent(slug)}`, {
          method: "GET",
          cache: "no-store"
        });
        const payload = (await response.json()) as {
          comments?: Array<{ id: string; author_name: string; body: string; created_at: string }>;
          error?: string;
        };
        if (!response.ok) {
          throw new Error(payload.error || "Failed to load comments");
        }
        const mapped: CommentEntry[] = (payload.comments ?? []).map((entry) => ({
          id: entry.id,
          author_name: entry.author_name,
          body: entry.body,
          createdAt: entry.created_at
        }));
        setComments(mapped);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Failed to load comments");
      } finally {
        setLoading(false);
      }
    }

    loadComments();
  }, [slug]);

  const canPost = draft.trim().length > 0;

  async function handlePost() {
    const body = draft.trim();
    if (!body) return;

    try {
      setError(null);
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          slug,
          body,
          authorName: "A. Reader"
        })
      });
      const payload = (await response.json()) as {
        comment?: { id: string; author_name: string; body: string; created_at: string };
        error?: string;
      };
      if (!response.ok || !payload.comment) {
        throw new Error(payload.error || "Failed to post comment");
      }
      const newComment: CommentEntry = {
        id: payload.comment.id,
        author_name: payload.comment.author_name,
        body: payload.comment.body,
        createdAt: payload.comment.created_at
      };
      setComments((prev) => [newComment, ...prev]);
      setDraft("");
      setExpanded(false);
    } catch (postError) {
      setError(postError instanceof Error ? postError.message : "Failed to post comment");
    }
  }

  function handleCancel() {
    setDraft("");
    setExpanded(false);
  }

  return (
    <section className="story-comments" aria-label="Comments">
      <div className={`comment-composer ${expanded || canPost ? "comment-composer-expanded" : ""}`}>
        <textarea
          className="comment-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={() => setExpanded(true)}
          placeholder="What are your thoughts?"
          rows={expanded || canPost ? 6 : 1}
        />

        {expanded || canPost ? (
          <div className="comment-actions">
            <div className="comment-formatting" aria-hidden="true">
              <span>B</span>
              <span>I</span>
            </div>
            <div className="comment-buttons">
              <button className="comment-btn ghost" onClick={handleCancel} type="button">
                Cancel
              </button>
              <button className="comment-btn solid" onClick={handlePost} disabled={!canPost} type="button">
                Respond
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {error ? <p className="comment-error">{error}</p> : null}

      {loading ? <p className="comment-loading">Loading comments...</p> : null}

      {comments.length > 0 ? (
        <ul className="comment-list">
          {comments.map((entry) => (
            <li key={entry.id} className="comment-item">
              <div className="comment-meta-row">
                <div className="comment-avatar" aria-hidden="true" />
                <div className="comment-meta">
                  <strong>{entry.author_name}</strong>
                  <time>{new Date(entry.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</time>
                </div>
                <span className="comment-more" aria-hidden="true">
                  •••
                </span>
              </div>
              <p>{entry.body}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}