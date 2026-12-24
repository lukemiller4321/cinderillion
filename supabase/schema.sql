-- Cinderillion: shared answers for rarity scoring.
-- Run this once in your Supabase project: SQL Editor -> New query -> paste -> Run.

-- One row per correct answer: a player (device) answers each prompt at most once a day.
create table if not exists public.answers (
  id bigint generated always as identity primary key,
  played_on date not null,
  prompt_id text not null check (char_length(prompt_id) between 1 and 40),
  answer text not null check (char_length(answer) between 1 and 80),
  device_id text not null check (char_length(device_id) between 8 and 64),
  created_at timestamptz not null default now(),
  unique (played_on, prompt_id, device_id)
);

create index if not exists answers_day_idx on public.answers (played_on, prompt_id);

-- Row level security: visitors may add answers for about today, and nothing else.
-- They cannot read, change or delete rows, so device ids stay private.
alter table public.answers enable row level security;
revoke all on public.answers from anon, authenticated;
grant insert on public.answers to anon, authenticated;

drop policy if exists "players add answers" on public.answers;
create policy "players add answers" on public.answers
  for insert to anon, authenticated
  with check (played_on between current_date - 1 and current_date + 1);

-- Visitors read only the counts, never the rows.
create or replace function public.tally(day date)
returns table (prompt_id text, answer text, n bigint)
language sql
stable
security definer
set search_path = public
as $$
  select a.prompt_id, a.answer, count(*)::bigint
  from public.answers a
  where a.played_on = day
  group by a.prompt_id, a.answer;
$$;

revoke all on function public.tally(date) from public;
grant execute on function public.tally(date) to anon, authenticated;
