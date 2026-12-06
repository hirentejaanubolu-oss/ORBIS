-- Orbis Geopolitical Intelligence Platform
-- Free-tier PostgreSQL schema for Supabase
-- Stores cached public metadata, RSS headline records (no full article bodies), and AI briefing summaries.

create extension if not exists pgcrypto;

create table if not exists public.countries_cache (
  cca3 text primary key,
  cca2 text not null,
  ccn3 text,
  common_name text not null,
  official_name text not null,
  region text not null,
  subregion text,
  capital text,
  population bigint,
  area_km2 double precision,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_countries_cache_region on public.countries_cache (region);
create index if not exists idx_countries_cache_ccn3 on public.countries_cache (ccn3);

create table if not exists public.rss_headlines (
  id uuid primary key default gen_random_uuid(),
  guid_hash text not null unique,
  title text not null,
  source_name text not null,
  source_url text not null,
  region text,
  country_codes text[] default '{}',
  published_at timestamptz,
  ai_summary text,
  ai_model text,
  fetched_at timestamptz not null default now()
);

create index if not exists idx_rss_headlines_published on public.rss_headlines (published_at desc);
create index if not exists idx_rss_headlines_region on public.rss_headlines (region);

create table if not exists public.ai_briefings (
  id uuid primary key default gen_random_uuid(),
  country_cca3 text,
  prompt_hash text not null,
  prompt_text text not null,
  response_text text not null,
  sources jsonb not null default '[]'::jsonb,
  model text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_briefings_country on public.ai_briefings (country_cca3, created_at desc);

-- Enable Row Level Security (server routes use service role key; public read allowed for cached headlines/countries if desired)
alter table public.countries_cache enable row level security;
alter table public.rss_headlines enable row level security;
alter table public.ai_briefings enable row level security;

create policy "Public read countries cache"
  on public.countries_cache for select
  using (true);

create policy "Public read rss headlines"
  on public.rss_headlines for select
  using (true);
