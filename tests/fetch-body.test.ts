import { extractArticleBody, runBodyFetch } from "@/lib/pipeline/fetch-body";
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
    const [rejected] = await runBodyFetch([FIXTURE_SOURCES[3]]);
    expect(rejected.fetchStatus).toBe("skipped");
    expect(rejected.fetchError).toContain("allowlist");
  });
});
