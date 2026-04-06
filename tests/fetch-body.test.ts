import { extractArticleBody, extractPageMedia, runBodyFetch } from "@/lib/pipeline/fetch-body";
import { FIXTURE_SOURCES } from "@/tests/fixtures/sources";

describe("body fetch", () => {
  it("extracts body text from article markup", () => {
    const body = extractArticleBody(`
      <html>
        <body>
          <article>
            <p>OpenAI raised new money for infrastructure growth.</p>
            <p>The company said the round supports new products and enterprise sales.</p>
          </article>
        </body>
      </html>
    `);

    expect(body).toContain("OpenAI raised new money");
    expect(body).toContain("enterprise sales");
  });

  it("rejects non-allowlisted domains during body fetch", async () => {
    const [rejected] = await runBodyFetch([FIXTURE_SOURCES[4]]);
    expect(rejected.fetchStatus).toBe("skipped");
    expect(rejected.fetchError).toContain("allowlist");
  });

  it("extracts article image and favicon metadata", () => {
    const media = extractPageMedia(
      `
        <html>
          <head>
            <meta property="og:image" content="/preview.jpg" />
            <link rel="icon" href="/favicon.png" />
          </head>
        </html>
      `,
      "https://example.com/story"
    );

    expect(media.imageUrl).toBe("https://example.com/preview.jpg");
    expect(media.faviconUrl).toBe("https://example.com/favicon.png");
  });
});
