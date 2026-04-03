import { EmptyNewsroom } from "@/components/empty-newsroom";
import { NewsroomStatusPanel } from "@/components/newsroom-status";
import { StoryCard } from "@/components/story-card";
import { getNewsroomStatus, getPublishedStories } from "@/lib/stories";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const stories = await getPublishedStories();
  const status = getNewsroomStatus();

  return (
    <div className="home-layout">
      <NewsroomStatusPanel status={status} storyCount={stories.length} />

      {stories.length === 0 ? (
        <EmptyNewsroom />
      ) : (
        <section className="story-list">
          <div className="story-list-header">
            <span>Headline</span>
            <span>Support</span>
          </div>
          {stories.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </section>
      )}
    </div>
  );
}
