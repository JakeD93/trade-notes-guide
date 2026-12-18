-- Bailey Learning Desk: run once in the Supabase SQL Editor.
-- Each account can read and write only its own progress.
create table if not exists public.learning_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null check (lesson_id in (
    'foundations','strategies','trade-plan','risk','testing','journal','next-level',
    'algotrading','forex','stocks','commodities','indices','etfs','crypto'
  )),
  position integer not null default 0 check (position between 0 and 6),
  attempts integer not null default 0 check (attempts between 0 and 100000),
  first_try integer not null default 0 check (first_try between 0 and position),
  misses integer not null default 0 check (misses between 0 and 100000),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id),
  check (attempts >= position),
  check ((position = 6 and completed_at is not null) or (position < 6 and completed_at is null))
);
alter table public.learning_progress enable row level security;
revoke all on public.learning_progress from public, anon, authenticated;
grant select, insert, update on public.learning_progress to authenticated;
drop policy if exists progress_read_own on public.learning_progress;
drop policy if exists progress_insert_own on public.learning_progress;
drop policy if exists progress_update_own on public.learning_progress;
create policy progress_read_own on public.learning_progress for select to authenticated
  using ((select auth.uid()) = user_id);
create policy progress_insert_own on public.learning_progress for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy progress_update_own on public.learning_progress for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Merge without moving a lesson backwards if two devices sync at different times.
create or replace function public.merge_learning_progress(
  p_lesson_id text, p_position integer, p_attempts integer, p_first_try integer, p_misses integer
) returns void
language plpgsql security invoker set search_path = ''
as $$
declare owner_id uuid := auth.uid();
begin
  if owner_id is null then raise exception 'Authentication required'; end if;
  if p_position is null or p_position not between 0 and 6
    or p_attempts is null or p_attempts not between p_position and 100000
    or p_first_try is null or p_first_try not between 0 and p_position
    or p_misses is null or p_misses not between 0 and p_attempts
  then raise exception 'Invalid progress'; end if;
  insert into public.learning_progress as existing
    (user_id, lesson_id, position, attempts, first_try, misses, completed_at, updated_at)
  values (owner_id, p_lesson_id, p_position, p_attempts, p_first_try, p_misses,
    case when p_position = 6 then now() else null end, now())
  on conflict (user_id, lesson_id) do update set
    position = excluded.position, attempts = excluded.attempts, first_try = excluded.first_try,
    misses = excluded.misses, completed_at = excluded.completed_at, updated_at = now()
  where (excluded.position, excluded.attempts) > (existing.position, existing.attempts);
end;
$$;
revoke all on function public.merge_learning_progress(text,integer,integer,integer,integer) from public, anon;
grant execute on function public.merge_learning_progress(text,integer,integer,integer,integer) to authenticated;

