import { getEnv } from "@/lib/config";
import { InMemoryNewsRepository } from "@/lib/repository";
import { MOCK_STORIES } from "@/lib/mock-data";
import { isSupabaseApiUrl } from "@/lib/supabase/client";
import { SupabaseNewsRepository } from "@/lib/supabase/repository";
import { StoryRecord } from "@/lib/types";

export interface NewsroomStatus {
  mode: "live" | "mock" | "local";
  state: "ready" | "waiting" | "misconfigured";
  summary: string;
}

async function getRepositoryStories() {
  const env = getEnv();

  try {
    if (env.supabaseUrl && env.supabaseServiceRoleKey) {
      const repository = new SupabaseNewsRepository();
      return await repository.listPublishedStories();
    }

    if (env.useMockData) {
      return MOCK_STORIES;
    }

    const repository = new InMemoryNewsRepository();
    return await repository.listPublishedStories();
  } catch {
    return env.useMockData ? MOCK_STORIES : [];
  }
}

export async function getPublishedStories(): Promise<StoryRecord[]> {
  return getRepositoryStories();
}

export async function getStoryBySlug(slug: string): Promise<StoryRecord | null> {
  const stories = await getRepositoryStories();
  return stories.find((story) => story.slug === slug) ?? null;
}

export function getNewsroomStatus(): NewsroomStatus {
  const env = getEnv();

  if (env.supabaseUrl && !isSupabaseApiUrl(env.supabaseUrl)) {
    return {
      mode: "live",
      state: "misconfigured",
      summary:
        "Supabase is configured with a dashboard URL instead of the project API URL, so live stories cannot load yet."
    };
  }

  if (env.supabaseUrl && env.supabaseServiceRoleKey) {
    return {
      mode: "live",
      state: "ready",
      summary:
        "Live mode is enabled. Published stories load from Supabase and the pipeline can write directly to the database."
    };
  }

  if (env.useMockData) {
    return {
      mode: "mock",
      state: "ready",
      summary:
        "Mock mode is enabled. The UI is showing fixture stories until live credentials are fully connected."
    };
  }

  return {
    mode: "local",
    state: "waiting",
    summary:
      "No persistent backend is configured yet. The newsroom will stay empty until Supabase is connected or mock data is enabled."
  };
}
