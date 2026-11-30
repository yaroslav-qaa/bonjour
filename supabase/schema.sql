-- Bonjour: cloud copy of each user's progress, so it follows them across devices.
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.

create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- New Supabase projects don't give the API roles access to new tables by default.
-- Signed-in users need these; the policies below still limit each one to their own row.
grant usage on schema public to authenticated;
grant select, insert, update on table public.progress to authenticated;
revoke all on table public.progress from anon;

-- Each signed-in user can read and write only their own row.
alter table public.progress enable row level security;

drop policy if exists "own progress select" on public.progress;
drop policy if exists "own progress insert" on public.progress;
drop policy if exists "own progress update" on public.progress;
create policy "own progress select" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "own progress insert" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own progress update" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- "Delete account" in the app: removes the user and, through the cascade, their progress.
-- App Store rules require apps with sign-up to offer this.
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
