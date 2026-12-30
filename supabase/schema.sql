-- The Manila Files · Optional Cloud Save Schema (Supabase PostgreSQL)
-- Run in the Supabase SQL Editor before enabling VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.

create table if not exists public.case_saves (
  user_id uuid not null references auth.users (id) on delete cascade,
  case_id text not null default 'case-01-huling-biyahe',
  content_version text not null default 'case01-v1',
  revision integer not null default 1 check (revision > 0),
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, case_id)
);

alter table public.case_saves enable row level security;

create policy "Users can read their own case saves"
  on public.case_saves
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their own case saves"
  on public.case_saves
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own case saves"
  on public.case_saves
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own case saves"
  on public.case_saves
  for delete
  using (auth.uid() = user_id);
