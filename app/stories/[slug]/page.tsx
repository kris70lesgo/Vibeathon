import { notFound } from "next/navigation";
import { StoryPage } from "@/components/story-page";
import { getStoryBySlug } from "@/lib/stories";

export const dynamic = "force-dynamic";

export default async function StoryRoute({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const story = await getStoryBySlug(slug);

  if (!story) {
    notFound();
  }

  return <StoryPage story={story} />;
}
