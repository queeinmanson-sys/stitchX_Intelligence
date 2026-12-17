-- StitchX: parts list and race outcome on each inspection. Run once in the Supabase SQL Editor.
alter table public.inspections add column if not exists parts jsonb;
alter table public.inspections add column if not exists outcome jsonb;
