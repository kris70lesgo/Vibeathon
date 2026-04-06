import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getEnv } from "@/lib/config";
import { runPipelineGenerateOne } from "@/lib/pipeline/pipeline";
import { InMemoryNewsRepository } from "@/lib/repository";
import { SupabaseNewsRepository } from "@/lib/supabase/repository";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const env = getEnv();
    const repository =
      env.supabaseUrl && env.supabaseServiceRoleKey
        ? new SupabaseNewsRepository()
        : new InMemoryNewsRepository();
    const beforeStories = await repository.listPublishedStories();
    const beforeIds = new Set(beforeStories.map((story) => story.id));

    const result = await runPipelineGenerateOne({
      repository,
      now: () => new Date()
    });
    const afterStories = await repository.listPublishedStories();
    const newStories = afterStories.filter((story) => !beforeIds.has(story.id));
    const refreshedStories = result.stories.filter((story) => beforeIds.has(story.id));

    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json({
      ok: true,
      result: {
        ...result,
        totalStories: afterStories.length,
        newStoriesCount: newStories.length,
        refreshedStoriesCount: refreshedStories.length
      }
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Pipeline run failed."
      },
      { status: 500 }
    );
  }
}
