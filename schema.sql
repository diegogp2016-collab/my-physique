begin;
create table public.physique (owner uuid primary key default auth.uid() references auth.users on delete cascade, rev uuid not null, payload jsonb not null);
alter table public.physique enable row level security;
revoke all on public.physique from anon, authenticated;
grant select,insert,update on public.physique to authenticated;
create policy personal on public.physique for all to authenticated using (owner=auth.uid()) with check (owner=auth.uid());
commit;