"use client";

import { useState } from "react";

interface PipelineRunResult {
  publishedCount: number;
  ingestedCount: number;
  fetchedCount: number;
  filteredCount: number;
  clusterCount: number;
  totalStories: number;
  newStoriesCount: number;
  refreshedStoriesCount: number;
}

export function AdminRunButton() {
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">("idle");
  const [message, setMessage] = useState("Trigger a fresh newsroom pass.");

  async function handleRun() {
    setStatus("running");
    setMessage("Running pipeline and generating fresh stories...");

    try {
      const response = await fetch("/api/admin/run-pipeline", {
        method: "POST"
      });
      const payload = (await response.json()) as
        | ({ ok: true; result: PipelineRunResult })
        | { ok: false; error: string };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.ok ? "Pipeline run failed." : payload.error);
      }

      setStatus("done");
      setMessage(buildSuccessMessage(payload.result));
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Pipeline run failed.");
    }
  }

  return (
    <div className="admin-run-panel">
      <button
        className="admin-run-button"
        disabled={status === "running"}
        onClick={handleRun}
        type="button"
      >
        {status === "running" ? "Generating..." : "Generate New Article"}
      </button>
      <p className={`admin-run-message admin-${status}`}>{message}</p>
    </div>
  );
}

function buildSuccessMessage(result: PipelineRunResult) {
  if (result.newStoriesCount > 0) {
    return `Added ${result.newStoriesCount} new stories and refreshed ${result.refreshedStoriesCount} existing ones. Total live stories: ${result.totalStories}.`;
  }

  return `No new story was added. Refreshed ${result.refreshedStoriesCount} existing live stories from ${result.ingestedCount} ingested sources. Total live stories: ${result.totalStories}.`;
}
