begin;

grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;

alter table public.profiles enable row level security;

commit;
