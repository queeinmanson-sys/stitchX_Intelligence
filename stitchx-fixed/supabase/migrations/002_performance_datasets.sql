-- StitchX: private performance datasets (rider group results, trainer test protocol).
-- Readable only by signed-in officials; nobody can write from the app. The data itself is loaded
-- separately from a private SQL file that is never committed to this repository.
-- Run once in the Supabase SQL Editor.

create table if not exists public.performance_datasets (
  id         text primary key,
  rows       jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.performance_datasets enable row level security;

drop policy if exists "officials read performance" on public.performance_datasets;
create policy "officials read performance" on public.performance_datasets
  for select to authenticated using (true);
-- No insert/update/delete policies: changes only through the SQL Editor.
