create table public.practice_notebooks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision integer not null default 1 check (revision > 0),
  snapshot jsonb not null check (jsonb_typeof(snapshot)='object' and octet_length(snapshot::text)<100000)
);
alter table public.practice_notebooks enable row level security;
revoke all on public.practice_notebooks from public, anon, authenticated;
grant select, insert, update (snapshot, revision) on public.practice_notebooks to authenticated;
create policy practice_read on public.practice_notebooks for select to authenticated using ((select auth.uid())=user_id);
create policy practice_create on public.practice_notebooks for insert to authenticated with check ((select auth.uid())=user_id);
create policy practice_save on public.practice_notebooks for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
