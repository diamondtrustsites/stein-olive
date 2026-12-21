-- Stein & Olive: Bildschirm-Steuerung (11 Bildschirme). Fügt nur Neues hinzu, ändert nichts am Shop.
-- Kann gefahrlos mehrfach ausgeführt werden.
create table if not exists public.tv_screens (
  id int primary key check (id between 1 and 50),
  name text not null default '' check (length(name) <= 60),
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 40),
  sec int not null default 10 check (sec between 3 and 600),
  fit text not null default 'contain' check (fit in ('contain','cover')),
  last_seen timestamptz,
  info text not null default ''
);
create table if not exists public.tv_media (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('image','video')),
  name text not null default '' check (length(name) <= 120),
  path text not null unique,
  url text not null,
  size bigint not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.tv_config (
  id int primary key default 1 check (id = 1),
  dark boolean not null default false,
  ident_until timestamptz
);
insert into public.tv_screens (id) select generate_series(1, 11) on conflict do nothing;
insert into public.tv_config (id) values (1) on conflict do nothing;

create or replace function public.tv_is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff s where s.user_id = auth.uid() and s.role::text = 'admin' and s.active);
$$;
revoke all on function public.tv_is_admin() from public, anon;
grant execute on function public.tv_is_admin() to authenticated;

alter table public.tv_screens enable row level security;
alter table public.tv_media enable row level security;
alter table public.tv_config enable row level security;
revoke all on public.tv_screens, public.tv_media, public.tv_config from anon;
grant select, update on public.tv_screens, public.tv_config to authenticated;
grant select, insert, delete on public.tv_media to authenticated;
drop policy if exists tv_admin on public.tv_screens;
create policy tv_admin on public.tv_screens for all to authenticated using ((select public.tv_is_admin())) with check ((select public.tv_is_admin()));
drop policy if exists tv_admin on public.tv_media;
create policy tv_admin on public.tv_media for all to authenticated using ((select public.tv_is_admin())) with check ((select public.tv_is_admin()));
drop policy if exists tv_admin on public.tv_config;
create policy tv_admin on public.tv_config for all to authenticated using ((select public.tv_is_admin())) with check ((select public.tv_is_admin()));

-- Das Einzige, was ein Fernseher (ohne Anmeldung) darf: seine Anzeige abfragen und "ich lebe" melden.
create or replace function public.tv_state(p_id int, p_info text default '') returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare r public.tv_screens; c public.tv_config; i text := left(coalesce(p_info, ''), 80);
begin
  select * into r from public.tv_screens where id = p_id;
  if not found then return null; end if;
  select * into c from public.tv_config where id = 1;
  if r.last_seen is null or r.last_seen < now() - interval '40 seconds' or r.info <> i then
    update public.tv_screens set last_seen = now(), info = i where id = p_id;
  end if;
  return jsonb_build_object('items', r.items, 'sec', r.sec, 'fit', r.fit,
    'dark', c.dark, 'ident', coalesce(c.ident_until > now(), false));
end $$;
revoke all on function public.tv_state(int, text) from public;
grant execute on function public.tv_state(int, text) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tv', 'tv', true, 47185920, array['image/jpeg','video/mp4'])
on conflict (id) do nothing;
drop policy if exists "tv admin select" on storage.objects;
create policy "tv admin select" on storage.objects for select to authenticated using (bucket_id = 'tv' and (select public.tv_is_admin()));
drop policy if exists "tv admin insert" on storage.objects;
create policy "tv admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'tv' and (select public.tv_is_admin()));
drop policy if exists "tv admin delete" on storage.objects;
create policy "tv admin delete" on storage.objects for delete to authenticated using (bucket_id = 'tv' and (select public.tv_is_admin()));

notify pgrst, 'reload schema';
select 'OK - ' || count(*) || ' Bildschirme bereit' as ergebnis from public.tv_screens;
