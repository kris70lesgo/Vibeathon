import { EmptyNewsroom } from "@/components/empty-newsroom";
import { HeroSection } from "@/components/hero-section";
import { StoryCard } from "@/components/story-card";
import { getNewsroomStatus, getPublishedStories } from "@/lib/stories";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const stories = await getPublishedStories();
  const status = getNewsroomStatus();
  const primaryStory = stories[0];

  return (
    <div className="home-layout">
      <HeroSection primaryHref={primaryStory ? `/stories/${primaryStory.slug}` : "#newsroom"} />

      {stories.length === 0 ? (
        <EmptyNewsroom status={status} />
      ) : (
        <section className="story-list" id="newsroom">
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
