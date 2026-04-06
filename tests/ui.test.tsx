import { render, screen } from "@testing-library/react";
import { EmptyNewsroom } from "@/components/empty-newsroom";
import { StoryCard } from "@/components/story-card";
import { StoryPage } from "@/components/story-page";
import { MOCK_STORIES } from "@/lib/mock-data";

describe("UI components", () => {
  it("renders the empty newsroom state", () => {
    render(<EmptyNewsroom />);
    expect(screen.getByText(/feed is empty right now/i)).toBeInTheDocument();
  });

  it("renders story metadata on cards and story pages", () => {
    render(<StoryCard story={MOCK_STORIES[0]} />);
    expect(screen.getByText(/confidence/i)).toBeInTheDocument();
    expect(screen.getAllByRole("img").length).toBeGreaterThan(0);

    render(<StoryPage story={MOCK_STORIES[0]} />);
    expect(screen.getByText(/Veritas AI report/i)).toBeInTheDocument();
    expect(screen.getByText(/Key facts/i)).toBeInTheDocument();
  });
});
