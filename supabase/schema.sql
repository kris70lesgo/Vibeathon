  create extension if not exists "pgcrypto";

  create table if not exists sources (
    id text primary key,
    provider text not null,
    source_name text not null,
    domain text not null,
    url text not null,
    title text not null,
    published_at timestamptz not null,
    raw_excerpt text not null default '',
    raw_body text not null default '',
    canonical_url text,
    trust_score numeric not null default 0,
    fetch_status text not null,
    parser_status text not null,
    fetch_error text,
    language text not null default 'en',
    topic_tags jsonb not null default '[]'::jsonb,
    embedding jsonb,
    cluster_id text
  );

  create table if not exists clusters (
    id text primary key,
    story_key text not null,
    status text not null,
    topic_tags jsonb not null default '[]'::jsonb,
    source_ids jsonb not null default '[]'::jsonb,
    embedding_version text not null,
    cluster_confidence numeric not null default 0,
    created_at timestamptz not null,
    updated_at timestamptz not null
  );

  create table if not exists fact_claims (
    id text primary key,
    cluster_id text not null references clusters(id) on delete cascade,
    source_id text not null references sources(id) on delete cascade,
    claim_type text not null,
    claim_key text not null,
    claim_value text not null,
    normalized_value text not null,
    extraction_confidence numeric not null default 0
  );

  create table if not exists stories (
    id text primary key,
    slug text unique not null,
    headline text not null,
    deck text not null default '',
    body_markdown text not null,
    published_at timestamptz not null,
    overall_confidence numeric not null default 0,
    verification_summary text not null default '',
    key_facts jsonb not null default '{}'::jsonb,
    source_snapshot jsonb not null default '[]'::jsonb,
    cluster_id text not null references clusters(id) on delete cascade
  );

  create table if not exists comments (
    id uuid primary key default gen_random_uuid(),
    story_slug text not null references stories(slug) on delete cascade,
    author_name text not null default 'A. Reader',
    body text not null,
    created_at timestamptz not null default now()
  );

  create index if not exists idx_sources_published_at on sources (published_at desc);
  create index if not exists idx_stories_published_at on stories (published_at desc);
  create index if not exists idx_fact_claims_cluster_id on fact_claims (cluster_id);
  create index if not exists idx_comments_story_slug on comments (story_slug, created_at desc);
