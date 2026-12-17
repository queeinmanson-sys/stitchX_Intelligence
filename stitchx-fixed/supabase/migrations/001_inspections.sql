-- StitchX: saved bike inspections, one row per inspection, readable and writable only by the official who made it.
-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.

create table if not exists public.inspections (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  local_id       text not null,                -- id the browser gave the row, so a retry never saves it twice
  event_name     text,
  bike_tag       text,
  rider          text,
  bib            text,
  team           text,
  bike_brand     text,
  frame_model    text,
  frame_serial   text,
  transponder    text,
  overall_result text not null check (overall_result in ('PASS', 'WARNING', 'FAIL')),
  checks         jsonb not null default '[]'::jsonb,
  notes          text,
  drivetrain     jsonb,                        -- lubricant, chain hours, power, cadence, efficiency, watts lost
  created_at     timestamptz not null default now(),
  unique (user_id, local_id)
);

alter table public.inspections enable row level security;

drop policy if exists "own inspections: read" on public.inspections;
drop policy if exists "own inspections: insert" on public.inspections;
drop policy if exists "own inspections: update" on public.inspections;

create policy "own inspections: read"   on public.inspections for select using (auth.uid() = user_id);
create policy "own inspections: insert" on public.inspections for insert with check (auth.uid() = user_id);
create policy "own inspections: update" on public.inspections for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- No delete policy: officials cannot delete saved inspections from the app.

create index if not exists inspections_user_created on public.inspections (user_id, created_at desc);
