-- ══════════════════════════════════════════════════════════════
-- ARDOC – Gruppen & Teamarbeit + Benutzerrollen (idempotent)
-- Im SQL-Editor des Supabase-Projekts ausführen (SQL Editor -> New query).
-- Voraussetzung: supabase-migration.sql wurde bereits eingespielt (Tabelle finds).
-- ══════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ── Tabellen neu aufsetzen ───────────────────────────────────
drop table if exists public.group_members cascade;
drop table if exists public.groups cascade;

create table public.groups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  owner_id    uuid not null references auth.users(id) on delete cascade,
  invite_code text unique not null default substr(md5(random()::text), 1, 8),
  created_at  timestamptz default now()
);

create table public.group_members (
  id          bigserial primary key,
  group_id    uuid not null references public.groups(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  member_name text,
  role        text not null default 'viewer' check (role in ('admin','editor','viewer')),
  created_at  timestamptz default now(),
  unique (group_id, user_id)
);
create index idx_group_members_user  on public.group_members(user_id);
create index idx_group_members_group on public.group_members(group_id);

-- Funde optional einer Gruppe zuordnen (null = privat)
alter table public.finds add column if not exists group_id uuid
  references public.groups(id) on delete set null;
create index if not exists idx_finds_group on public.finds(group_id);

-- ── Hilfsfunktionen (SECURITY DEFINER -> keine RLS-Rekursion) ─
create or replace function public.is_group_member(gid uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists(select 1 from public.group_members
                where group_id = gid and user_id = auth.uid());
$$;

create or replace function public.my_group_role(gid uuid)
returns text language sql security definer stable set search_path = public as $$
  select role from public.group_members
  where group_id = gid and user_id = auth.uid();
$$;

-- Beitritt per Einladungscode (legt eigene Mitgliedschaft als 'viewer' an)
create or replace function public.join_group_by_code(code text, display_name text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare gid uuid;
begin
  select id into gid from public.groups where invite_code = code;
  if gid is null then raise exception 'Ungueltiger Einladungscode'; end if;
  insert into public.group_members (group_id, user_id, role, member_name)
    values (gid, auth.uid(), 'viewer', display_name)
    on conflict (group_id, user_id) do nothing;
  return gid;
end;
$$;

-- Beim Anlegen einer Gruppe: Owner automatisch als Admin eintragen
create or replace function public.add_owner_as_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.group_members (group_id, user_id, role)
    values (new.id, new.owner_id, 'admin')
    on conflict (group_id, user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists trg_group_owner_admin on public.groups;
create trigger trg_group_owner_admin
  after insert on public.groups
  for each row execute function public.add_owner_as_admin();

-- ── Row Level Security ───────────────────────────────────────
alter table public.groups        enable row level security;
alter table public.group_members enable row level security;

-- groups: Owner + Mitglieder sehen; nur Owner verwaltet
drop policy if exists "view groups"        on public.groups;
drop policy if exists "create groups"      on public.groups;
drop policy if exists "owner updates group" on public.groups;
drop policy if exists "owner deletes group" on public.groups;
create policy "view groups" on public.groups for select
  using (owner_id = auth.uid() or public.is_group_member(id));
create policy "create groups" on public.groups for insert
  with check (owner_id = auth.uid());
create policy "owner updates group" on public.groups for update
  using (owner_id = auth.uid());
create policy "owner deletes group" on public.groups for delete
  using (owner_id = auth.uid());

-- group_members: Mitglieder sehen Mitgliederliste; Selbst-Beitritt nur als 'viewer';
-- Admin/Owner aendern Rollen; selbst austreten erlaubt
drop policy if exists "view members"    on public.group_members;
drop policy if exists "self join"       on public.group_members;
drop policy if exists "manage members"  on public.group_members;
drop policy if exists "remove member"   on public.group_members;
create policy "view members" on public.group_members for select
  using (public.is_group_member(group_id));
create policy "self join" on public.group_members for insert
  with check (user_id = auth.uid() and role = 'viewer');
create policy "manage members" on public.group_members for update
  using (public.my_group_role(group_id) = 'admin'
         or exists (select 1 from public.groups g
                    where g.id = group_id and g.owner_id = auth.uid()));
create policy "remove member" on public.group_members for delete
  using (user_id = auth.uid()
         or public.my_group_role(group_id) = 'admin'
         or exists (select 1 from public.groups g
                    where g.id = group_id and g.owner_id = auth.uid()));

-- ── finds: Zugriff um Gruppen-Rollen erweitern ───────────────
-- Eigene Funde wie bisher; Gruppen-Funde je nach Rolle:
--   viewer = lesen, editor = lesen+bearbeiten, admin = +loeschen
drop policy if exists "Users can view own finds"   on public.finds;
drop policy if exists "Users can insert own finds" on public.finds;
drop policy if exists "Users can update own finds" on public.finds;
drop policy if exists "Users can delete own finds" on public.finds;
drop policy if exists "view finds"   on public.finds;
drop policy if exists "insert finds" on public.finds;
drop policy if exists "update finds" on public.finds;
drop policy if exists "delete finds" on public.finds;

create policy "view finds" on public.finds for select
  using (user_id = auth.uid()
         or (group_id is not null and public.is_group_member(group_id)));
create policy "insert finds" on public.finds for insert
  with check (user_id = auth.uid());
create policy "update finds" on public.finds for update
  using (user_id = auth.uid()
         or (group_id is not null and public.my_group_role(group_id) in ('admin','editor')));
create policy "delete finds" on public.finds for delete
  using (user_id = auth.uid()
         or (group_id is not null and public.my_group_role(group_id) = 'admin'));
