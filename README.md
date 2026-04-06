# Veritas AI

Veritas AI is an AI-native news surface focused on AI and startup reporting. The product publishes after at least one trusted domain supports the core event, and the public UI exposes the supporting sources and confidence for every story.

## Stack

- `Next.js` app router for frontend and server-side orchestration
- `Supabase Postgres` for sources, clusters, claims, and published stories
- `Gemini API` for fact extraction, article generation, and embeddings
- `Exa` for article body retrieval from known URLs
- `GitHub Actions` for scheduled pipeline runs

## Local setup

1. Copy `.env.example` to `.env.local` or `.env`.
2. Fill in `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `EXA_API_KEY`, `FIRECRAWL_API_KEY`, `NEWSAPI_KEY`, and `GNEWS_API_KEY`.
3. Apply the database schema from [supabase/schema.sql](/Users/agastya/Documents/Vibeathon/supabase/schema.sql).
4. Install dependencies with `npm install`.
5. Start the app with `npm run dev`.
6. Trigger the pipeline manually with `npm run pipeline`.

## Pipeline stages

1. `runIngest()` collects normalized source candidates from NewsAPI, GNews, GDELT, and RSS.
2. `runBodyFetch()` retrieves full article bodies only from allowed domains, using direct HTML parsing first and `Firecrawl` / `Exa` as extraction fallbacks.
3. `runFiltering()` removes thin, duplicate, and off-topic inputs.
4. `runClustering()` embeds and groups related reports.
5. `runExtraction()` extracts source-level claims.
6. `runVerification()` publishes when at least one trusted source supports the event.
7. `runGeneration()` creates the article body and metadata for the public site.

## Deployment notes

- Deploy the app to Vercel for HTTPS hosting.
- Add the same secrets to GitHub Actions so scheduled runs can write into Supabase.
- If you want to preview the UI before credentials are ready, set `USE_MOCK_DATA=true`.
